import type { Webinar, WebinarAccess } from "../../src/shared/webinar.js";
import { SITE_URL } from "../../src/seo/org.js";
import { esc } from "./html.js";

export interface EmailContent {
  subject: string;
  html: string;
}

const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${esc(href)}" style="display:inline-block;padding:12px 28px;border-radius:999px;background:#42106F;color:#ffffff;font-weight:600;text-decoration:none">${esc(label)}</a></p>`;

const facts = (w: Webinar) =>
  [
    ["Date", w.date],
    ["Time", w.startsAt ? `${w.time} (${w.timezone})` : ""],
    ["Platform", w.platform],
    ["Speaker", w.speaker.name],
  ]
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 20px 6px 0;color:#5C6370">${k}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`,
    )
    .join("");

/** Clay-coloured shell. Inline styles only, and no box-shadow reliance: many mail clients drop it. */
const layout = (w: Webinar, heading: string, body: string) => `
<div style="background:#E0E5EC;padding:28px 12px;font-family:Fredoka,'Segoe UI',Arial,sans-serif;color:#3D4852;font-size:16px;line-height:1.55">
  <div style="max-width:520px;margin:0 auto;background:#EBEFF4;border-radius:24px;padding:28px;box-shadow:9px 9px 16px rgba(163,177,198,.6),-9px -9px 16px rgba(255,255,255,.5)">
    <h1 style="margin:0 0 4px;font-size:22px;line-height:1.3;color:#2A2559">${esc(heading)}</h1>
    <p style="margin:0 0 16px;font-size:18px;font-weight:600;color:#5914D2">${esc(w.title)}</p>
    <table role="presentation" style="border-collapse:collapse;font-size:15px">${facts(w)}</table>
    ${body}
    <p style="margin:24px 0 0;font-size:14px;color:#5C6370">The Consistent Academy<br />Reply to this email if you have a question.</p>
  </div>
</div>`;

/** Opens the webinar's card on the site. */
const pageUrl = (w: Webinar) => `${SITE_URL}/webinars?webinar=${encodeURIComponent(w.id)}`;

export const confirmationEmail = (w: Webinar): EmailContent => ({
  subject: `You're registered: ${w.title}`,
  html: layout(
    w,
    "You're registered",
    `<p>We'll send you a reminder before the webinar, and the meeting link when it is about to start.</p>${button(pageUrl(w), "View webinar")}`,
  ),
});

export const reminderEmail = (w: Webinar): EmailContent => ({
  subject: `Reminder: ${w.title}, ${w.date}`,
  html: layout(
    w,
    "Your webinar is coming up",
    `<p>We'll email you the meeting link when it is about to start.</p>${button(pageUrl(w), "View webinar")}`,
  ),
});

export const linkEmail = (w: Webinar, access: WebinarAccess): EmailContent => ({
  subject: `Your link to join: ${w.title}`,
  html: layout(
    w,
    "Here is your meeting link",
    `${button(access.meetingUrl, "Join the webinar")}
    <p style="font-size:14px;word-break:break-all">Or open this link: <a href="${esc(access.meetingUrl)}" style="color:#5914D2">${esc(access.meetingUrl)}</a></p>
    ${access.joinNote ? `<p style="white-space:pre-line">${esc(access.joinNote)}</p>` : ""}`,
  ),
});

export const academyEmail = (w: Webinar, r: { email: string; name: string | null }): EmailContent => ({
  subject: `New webinar registration: ${w.title}`,
  html: `<p>${r.name ? `<strong>${esc(r.name)}</strong> (${esc(r.email)})` : `<strong>${esc(r.email)}</strong>`} registered for <strong>${esc(w.title)}</strong>, ${esc(w.date)}.</p>`,
});
