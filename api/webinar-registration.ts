import type { VercelRequest, VercelResponse } from "@vercel/node";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./_lib/firebaseAdmin.js";
import { academyEmail, confirmationEmail } from "./_lib/webinarEmails.js";
import { ACADEMY_EMAIL, sendEmail } from "./_lib/email.js";
import { loadWebinar, registrationRef, syncRegistration, type Registration } from "./_lib/webinars.js";
import { isEmail, isPaidWebinar, webinarPhase } from "../src/shared/webinar.js";

export const config = { maxDuration: 30 };

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * POST /api/webinar-registration  { webinarId, email, name? }
 *
 * Before the webinar opens: stores the email, confirms it and schedules the reminder and link emails.
 * While it is open: also needs a name, and answers with the meeting link. This is the only public
 * route that ever returns the link.
 *
 * Paid webinars: registrations are created by the payment (`markPaid`), never here, so this only
 * lets in an email that already has one. Everyone else gets a 402 with `needsPayment`.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const webinarId = clean(req.body?.webinarId, 100);
    const email = clean(req.body?.email, 200).toLowerCase();
    const name = clean(req.body?.name, 120);
    if (!webinarId || webinarId.includes("/")) return res.status(400).json({ error: "Unknown webinar." });
    if (!isEmail(email)) return res.status(400).json({ error: "Please enter a valid email." });

    const { webinar, access } = await loadWebinar(webinarId);
    if (!webinar?.published) return res.status(404).json({ error: "This webinar is no longer available." });
    const phase = webinarPhase(webinar);
    if (phase === "completed") return res.status(409).json({ error: "This webinar has ended.", phase });
    if (phase === "live" && name.length < 2) return res.status(400).json({ error: "Please enter your name.", phase });

    const ref = registrationRef(webinarId, email);
    const { reg, isNew } = await adminDb().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const joined = phase === "live" ? { name, joinedAt: FieldValue.serverTimestamp() } : {};
      if (snap.exists) {
        if (phase === "live") tx.update(ref, joined);
        return { reg: snap.data() as Registration, isNew: false };
      }
      if (isPaidWebinar(webinar)) return { reg: null, isNew: false };
      const created: Registration = { webinarId, webinarTitle: webinar.title, email, name: phase === "live" ? name : null };
      tx.set(ref, { ...created, ...joined, createdAt: FieldValue.serverTimestamp() });
      return { reg: created, isNew: true };
    });

    if (!reg) {
      const error =
        phase === "live" ? "We couldn't find a payment for this email. Use the email you paid with, or register below." : "This is a paid webinar. Please pay to register.";
      return res.status(402).json({ error, phase, needsPayment: true });
    }

    // The registration is stored, so a failed email never fails the request. Sent once per
    // registration: signing up again with the same address does not email it again.
    const emails = await Promise.allSettled([
      isNew && phase === "upcoming" && sendEmail(email, confirmationEmail(webinar), { idempotencyKey: `${ref.id}:confirmation` }),
      isNew && sendEmail(ACADEMY_EMAIL, academyEmail(webinar, reg), { idempotencyKey: `${ref.id}:academy`, replyTo: email }),
      syncRegistration(ref, reg, webinar, access),
    ]);
    for (const e of emails) if (e.status === "rejected") console.error(`Webinar ${webinarId}: email failed:`, e.reason);

    res.setHeader("Cache-Control", "no-store");
    return res
      .status(200)
      .json(phase === "live" ? { phase, access: access && { meetingUrl: access.meetingUrl, joinNote: access.joinNote } } : { phase });
  } catch (err) {
    console.error("webinar-registration error:", err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
