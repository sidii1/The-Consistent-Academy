import type { VercelRequest, VercelResponse } from "@vercel/node";
import { FieldValue } from "firebase-admin/firestore";
import { ACADEMY_EMAIL, sendEmail } from "./_lib/email.js";
import { adminDb } from "./_lib/firebaseAdmin.js";
import { esc } from "./_lib/html.js";
import { isEmail } from "../src/shared/webinar.js";

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * POST /api/lbfp-enquiry
 * Stores the enquiry in `lbfpEnquiries` (admin-only in the Firestore rules, so the browser cannot
 * write it), then emails the academy and the applicant. Succeeds once the enquiry is stored.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const b = req.body || {};
    const enquiry = {
      name: clean(b.name),
      email: clean(b.email),
      phone: clean(b.phone, 40),
      city: clean(b.city),
      background: clean(b.background, 1000),
      offering: clean(b.offering),
      mode: clean(b.mode, 40),
      preferredDate: clean(b.date, 100),
      message: clean(b.message, 5000),
    };
    const { name, email, phone, city, background, offering, mode, preferredDate, message } = enquiry;
    if (!name || !email || !phone || !city || !offering) return res.status(400).json({ error: "Please fill in all required fields." });
    if (!isEmail(email)) return res.status(400).json({ error: "Please enter a valid email." });

    const ref = await adminDb()
      .collection("lbfpEnquiries")
      .add({ ...enquiry, emailStatus: "pending", createdAt: FieldValue.serverTimestamp() });

    const [academy, applicant] = await Promise.allSettled([
      sendEmail(
        ACADEMY_EMAIL,
        {
          subject: `New LBFP Interest Submission: ${offering} – ${name}`,
          html: `
        <h2>New Leadership Bento Forward Program Interest Submission</h2>
        <p><strong>Programme Offering:</strong> ${esc(offering)}</p>
        <p><strong>Mode:</strong> ${esc(mode || "Not specified")}</p>
        <p><strong>Preferred Dates:</strong> ${esc(preferredDate || "Not specified")}</p>
        <hr />
        <p><strong>Full Name:</strong> ${esc(name)}</p>
        <p><strong>Email Address:</strong> ${esc(email)}</p>
        <p><strong>Contact Number:</strong> ${esc(phone)}</p>
        <p><strong>City / Location:</strong> ${esc(city)}</p>
        <p><strong>Professional / Educational Background:</strong> ${esc(background || "Not specified")}</p>
        <p><strong>Message / Goals:</strong> ${esc(message || "None provided")}</p>
        <hr />
        <p style="font-size: 12px; color: #666;">This inquiry has also been stored in Firestore under collection 'lbfpEnquiries'.</p>
      `,
        },
        { replyTo: email },
      ),
      sendEmail(email, {
        subject: "Thank you for your interest in the Leadership Bento Forward Program!",
        html: `
          <h3>Hello ${esc(name)},</h3>
          <p>Thank you for registering your interest in the <strong>Leadership Bento Forward Program (${esc(offering)})</strong> with The Consistent Academy.</p>
          <p>Our program coordinator will review your background and reach out to you shortly with detailed schedules, cohort availability, and orientation details.</p>
          <p>Warm regards,<br /><strong>The Consistent Academy Team</strong><br />Pune, Maharashtra</p>
        `,
      }),
    ]);
    if (academy.status === "rejected") console.error("LBFP academy email failed:", academy.reason);
    if (applicant.status === "rejected") console.error("LBFP applicant email failed:", applicant.reason);
    await ref
      .update({ emailStatus: applicant.status === "fulfilled" ? "sent" : "failed" })
      .catch((e) => console.error("LBFP email status not stored:", e));

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("LBFP Enquiry API Error:", err);
    return res.status(500).json({ error: "Something went wrong. Please try again or email us directly." });
  }
}
