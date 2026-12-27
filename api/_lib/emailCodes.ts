import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import type { DocumentReference } from "firebase-admin/firestore";
import { EmailError, sendEmail, type EmailContent } from "./email.js";
import { adminDb } from "./firebaseAdmin.js";

/*
 * Six-digit codes that prove someone can read the email address they sign up with.
 * Stored in `emailCodes` (admin-only through the catch-all Firestore rule): one document per address,
 * and one per network, which only counts requests.
 */

const VALID_MS = 10 * 60_000;
const HOUR = 60 * 60_000;
/** Wait between two codes. The forms count it down (`RESEND_SECONDS` in useEmailSignUp.ts). */
const PAUSE_MS = 45_000;
const MAX_TRIES = 5;
const CODES_PER_HOUR = 5;
/** High, because a whole office or college signs up from one address. */
const CODES_PER_HOUR_NETWORK = 200;

/** Something to tell the visitor. */
export class CodeError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const refOf = (id: string) => adminDb().collection("emailCodes").doc(sha(id).slice(0, 40));
const hashOf = (email: string, code: string) => sha(`${email}\n${code}`);

/** Codes are asked for once emails can reach everyone: EMAIL_FROM is set after the domain is verified. */
export const codesEnabled = () => !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM && !process.env.EMAIL_FROM.includes("resend.dev");

const codeEmail = (code: string): EmailContent => ({
  subject: `${code} is your code for The Consistent Academy`,
  html: `
<div style="background:#E0E5EC;padding:28px 12px;font-family:Fredoka,'Segoe UI',Arial,sans-serif;color:#3D4852;font-size:16px;line-height:1.55">
  <div style="max-width:440px;margin:0 auto;background:#EBEFF4;border-radius:24px;padding:28px;box-shadow:9px 9px 16px rgba(163,177,198,.6),-9px -9px 16px rgba(255,255,255,.5)">
    <h1 style="margin:0 0 4px;font-size:22px;line-height:1.3;color:#2A2559">Your sign-up code</h1>
    <p style="margin:0">Enter it on the page where you are creating your account.</p>
    <p style="margin:20px 0;padding:14px;border-radius:16px;background:#E0E5EC;text-align:center;font-size:32px;font-weight:700;letter-spacing:8px;color:#5914D2">${code}</p>
    <p style="margin:0;font-size:14px;color:#5C6370">It works for 10 minutes. Didn't ask for it? You can ignore this email.</p>
    <p style="margin:20px 0 0;font-size:14px;color:#5C6370">The Consistent Academy</p>
  </div>
</div>`,
});

/** Counts one more request in the current hour; false when there were too many. */
const countRequest = (ref: DocumentReference, limit: number) =>
  adminDb().runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data();
    const now = Date.now();
    const same = d && now - d.hourFrom < HOUR;
    if (same && d.sent >= limit) return false;
    tx.set(ref, { hourFrom: same ? d.hourFrom : now, sent: same ? d.sent + 1 : 1 }, { merge: true });
    return true;
  });

/** Emails a new code. False when the email could not be sent for a reason that is ours: then nobody should be stopped by it. */
export const sendCode = async (email: string, ip: string): Promise<boolean> => {
  const ref = refOf(email);
  const last = (await ref.get()).data();
  const wait = last?.sentAt ? last.sentAt + PAUSE_MS - Date.now() : 0;
  if (wait > 0) throw new CodeError(`Please wait ${Math.ceil(wait / 1000)} seconds before asking for another code.`, 429);
  if (!(await countRequest(refOf(`ip ${ip}`), CODES_PER_HOUR_NETWORK)) || !(await countRequest(ref, CODES_PER_HOUR)))
    throw new CodeError("Too many codes were requested. Please try again in an hour, or continue with Google.", 429);

  const code = String(randomInt(1_000_000)).padStart(6, "0");
  try {
    await sendEmail(email, codeEmail(code));
  } catch (err) {
    if (err instanceof EmailError && err.status === 422) throw new CodeError("We couldn't send an email to that address. Please check it.");
    console.error("Sign-up code not sent; letting the visitor sign up without one:", err);
    return false;
  }
  await ref.set({ code: hashOf(email, code), sentAt: Date.now(), expiresAt: Date.now() + VALID_MS, tries: 0 }, { merge: true });
  return true;
};

/** Throws unless `code` is the latest one sent to `email`. Every try counts, so codes cannot be guessed. */
export const checkCode = async (email: string, code: string): Promise<void> => {
  const ref = refOf(email);
  const problem = await adminDb().runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data();
    if (!d?.code || Date.now() > d.expiresAt) return "That code has expired. Please ask for a new one.";
    if (d.tries >= MAX_TRIES) return "Too many wrong tries. Please ask for a new code.";
    tx.update(ref, { tries: d.tries + 1 });
    return timingSafeEqual(Buffer.from(d.code), Buffer.from(hashOf(email, code))) ? null : "That code isn't right. Check the newest email from us.";
  });
  if (problem) throw new CodeError(problem);
};

export const forgetCode = (email: string) => refOf(email).delete();
