import type { VercelRequest, VercelResponse } from "@vercel/node";
import { ACADEMY_EMAIL, sendEmail } from "./_lib/email.js";
import { esc } from "./_lib/html.js";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  try {
    const { name, email, phone, course, message } = req.body;

    const content = {
      subject: `New Contact Form Submission – ${name}`,
      html: `
        <h3>New Contact Request</h3>
        <p><strong>Name:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(email)}</p>
        <p><strong>Phone:</strong> ${esc(phone || "N/A")}</p>
        <p><strong>Course:</strong> ${esc(course || "N/A")}</p>
        <hr />
        <p>${esc(message)}</p>
      `,
    };
    // The page has stored the message as well, so a refused email is logged, not shown to the visitor.
    await sendEmail(ACADEMY_EMAIL, content, { replyTo: email }).catch((e) => console.error("Contact email failed:", e));

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to send email" });
  }
}
