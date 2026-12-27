import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuth } from "firebase-admin/auth";
import { lookUpCompany } from "./_lib/companies.js";
import { checkCode, CodeError, codesEnabled, forgetCode, sendCode } from "./_lib/emailCodes.js";
import { adminDb } from "./_lib/firebaseAdmin.js";

const isEmail = (s: string) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const codeOf = (err: unknown) => (err as { code?: string } | null)?.code ?? "";
const TAKEN = "This email already has an account. Log in instead.";

/**
 * Everything the sign-up forms need, in one function (Vercel's free plan allows 12):
 * - `GET ?company=<typed so far>`: company names, see lookUpCompany().
 * - `POST {action: "code", email}`: emails a sign-up code. `{needed: false}` means: sign up without one.
 * - `POST {action: "create", email, password, code}`: checks the code and creates the account, with its email verified.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === "GET") {
      const found = await lookUpCompany(String(req.query.company ?? "").slice(0, 120));
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=15");
      return res.status(200).json(found);
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

    res.setHeader("Cache-Control", "no-store");
    const { action, password, code } = req.body ?? {};
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    if (!isEmail(email)) throw new CodeError("That email address doesn't look right.");
    adminDb(); // initialises the Admin app

    if (action === "code") {
      if (!codesEnabled()) return res.status(200).json({ needed: false });
      const taken = await getAuth().getUserByEmail(email).then(() => true, (err) => {
        if (codeOf(err) === "auth/user-not-found") return false;
        throw err;
      });
      if (taken) throw new CodeError(TAKEN, 409);
      const ip = String(req.headers["x-real-ip"] ?? req.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
      return res.status(200).json({ needed: await sendCode(email, ip) });
    }

    if (action === "create") {
      if (typeof password !== "string" || password.length < 6 || password.length > 4096) throw new CodeError("Choose a password with at least 6 characters.");
      await checkCode(email, String(code ?? "").replace(/\s/g, ""));
      try {
        await getAuth().createUser({ email, password, emailVerified: true });
      } catch (err) {
        if (codeOf(err) === "auth/email-already-exists") throw new CodeError(TAKEN, 409);
        throw err;
      }
      await forgetCode(email).catch((err) => console.error("Used code not removed:", err));
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "Unknown action." });
  } catch (err) {
    if (err instanceof CodeError) return res.status(err.status).json({ error: err.message });
    console.error("account error:", codeOf(err) || err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
