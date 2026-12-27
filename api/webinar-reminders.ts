import type { VercelRequest, VercelResponse } from "@vercel/node";
import { timingSafeEqual } from "node:crypto";
import { adminDb } from "./_lib/firebaseAdmin.js";
import { syncWebinarEmails } from "./_lib/webinars.js";
import { webinarPhase, type Webinar } from "../src/shared/webinar.js";

export const config = { maxDuration: 60 };

/**
 * Daily Vercel cron (vercel.json). Hands Resend the emails of webinars that have come within its
 * 30-day scheduling window, and retries any that failed earlier. Delivery times do not depend on
 * when this runs.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const given = Buffer.from(String(req.headers.authorization || ""));
  const expected = Buffer.from(`Bearer ${process.env.CRON_SECRET}`);
  if (!process.env.CRON_SECRET || given.length !== expected.length || !timingSafeEqual(given, expected))
    return res.status(401).json({ error: "Unauthorized" });

  try {
    const deadline = Date.now() + 45_000;
    const snap = await adminDb().collection("webinars").where("published", "==", true).get();
    const due = snap.docs
      .map((d) => ({ ...d.data(), id: d.id }) as Webinar)
      .filter((w) => w.startsAt && webinarPhase(w) !== "completed")
      .sort((a, b) => Date.parse(a.startsAt!) - Date.parse(b.startsAt!)); // soonest first, in case time runs out

    let remaining = 0;
    let failed = 0;
    for (const w of due) {
      const r = await syncWebinarEmails(w.id, deadline);
      remaining += r.remaining;
      failed += r.failed;
    }
    if (remaining || failed) console.warn(`webinar-reminders: ${remaining} registrations left, ${failed} failed`);
    return res.status(200).json({ webinars: due.length, remaining, failed });
  } catch (err) {
    console.error("webinar-reminders error:", err);
    return res.status(500).json({ error: "Reminder run failed." });
  }
}
