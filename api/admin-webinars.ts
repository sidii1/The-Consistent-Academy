import type { VercelRequest, VercelResponse } from "@vercel/node";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "./_lib/adminAuth.js";
import { adminDb } from "./_lib/firebaseAdmin.js";
import { isConfigured, razorpayMode } from "./_lib/razorpay.js";
import { accessRef, registrations, syncWebinarEmails, webinarRef } from "./_lib/webinars.js";
import {
  DEFAULT_JOIN_OPENS_MINUTES,
  DEFAULT_REMINDER_MINUTES,
  MAX_WEBINAR_PRICE,
  deriveSchedule,
  type AdminWebinar,
  type Webinar,
  type WebinarAccess,
} from "../src/shared/webinar.js";

export const config = { maxDuration: 60 };

/** Time spent on emails per request; the panel asks again while any are left. */
const SYNC_MS = 25_000;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const whole = (v: unknown, fallback: number, max: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 && n <= max ? n : fallback;
};
const isHttps = (s: string) => {
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/** Checks a webinar from the form and splits it into its public and private parts. */
const parse = (w: Partial<AdminWebinar>): { data: Omit<Webinar, "id">; access: WebinarAccess } | { error: string } => {
  const title = text(w.title, 200);
  const description = text(w.description, 5000);
  const speaker = {
    name: text(w.speaker?.name, 120),
    designation: text(w.speaker?.designation, 200),
    bio: text(w.speaker?.bio, 3000),
    photo: text(w.speaker?.photo, 1000),
  };
  if (!title) return { error: "Enter a title." };
  if (!description) return { error: "Enter a description." };
  if (!speaker.name) return { error: "Enter the speaker's name." };
  if (speaker.photo && !isHttps(speaker.photo)) return { error: "The speaker photo must be an https link." };

  const times = { dateISO: text(w.dateISO, 10), startTime: text(w.startTime, 5), endTime: text(w.endTime, 5), tz: text(w.tz, 40) };
  const derived = deriveSchedule(times);
  if (derived.ok === false) return { error: derived.error };

  const price = Number(w.price ?? 0);
  if (!Number.isInteger(price) || price < 0 || price > MAX_WEBINAR_PRICE)
    return { error: `The fee must be a whole number of rupees, up to ₹${MAX_WEBINAR_PRICE.toLocaleString("en-IN")}.` };

  const meetingUrl = text(w.meetingUrl, 1000);
  if (meetingUrl && !isHttps(meetingUrl)) return { error: "The meeting link must start with https://" };

  return {
    data: {
      title,
      description,
      speaker,
      topic: text(w.topic, 200),
      platform: text(w.platform, 60),
      audience: text(w.audience, 300),
      prerequisites: text(w.prerequisites, 300),
      status: w.status === "completed" || w.status === "upcoming" ? w.status : "registration_open",
      published: w.published === true,
      isSample: w.isSample === true,
      order: whole(w.order, 100, 100_000),
      price,
      joinOpensMinutes: whole(w.joinOpensMinutes, DEFAULT_JOIN_OPENS_MINUTES, 24 * 60),
      reminderMinutes: whole(w.reminderMinutes, DEFAULT_REMINDER_MINUTES, 14 * 24 * 60),
      ...times,
      ...derived.schedule,
    },
    access: { meetingUrl, joinNote: text(w.joinNote, 1000) },
  };
};

const list = async (): Promise<AdminWebinar[]> => {
  const [webinars, links] = await Promise.all([
    adminDb().collection("webinars").get(),
    adminDb().collection("webinarPrivate").get(),
  ]);
  const access = new Map(links.docs.map((d) => [d.id, d.data() as WebinarAccess]));
  const items = await Promise.all(
    webinars.docs.map(async (d) => {
      const { updatedAt, ...w } = d.data();
      const count = await registrations().where("webinarId", "==", d.id).count().get();
      return { meetingUrl: "", joinNote: "", ...w, ...access.get(d.id), id: d.id, registrations: count.data().count } as AdminWebinar;
    }),
  );
  const start = (w: Webinar) => Date.parse(w.startsAt ?? w.dateISO ?? w.date) || 0;
  return items.sort((a, b) => start(b) - start(a));
};

/**
 * Webinar management for the admin panel. Header: Authorization: Bearer <Firebase ID token>.
 * GET lists every webinar with its meeting link and number of registrations, and says whether
 * online payments work ("live", "test" or "off").
 * POST { action }: "save" { webinar }, "publish" { id, published }, "sync" { id }, "delete" { id }.
 * Every change also updates the emails already scheduled for that webinar (`sync` in the reply).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  res.setHeader("Cache-Control", "no-store");
  if (!(await requireAdmin(req, res))) return;

  try {
    if (req.method === "GET") return res.status(200).json({ webinars: await list(), payments: isConfigured() ? razorpayMode() : "off" });

    const { action, webinar, published } = req.body || {};
    const updatedAt = FieldValue.serverTimestamp();
    const sync = (id: string) => syncWebinarEmails(id, Date.now() + SYNC_MS);

    if (action === "save") {
      const parsed = parse(webinar || {});
      if ("error" in parsed) return res.status(400).json({ error: parsed.error });
      let id = text(webinar.id, 100);
      if (id.includes("/")) return res.status(400).json({ error: "Unknown webinar." });
      if (!id) {
        id = slugify(parsed.data.title) || "webinar";
        if ((await webinarRef(id).get()).exists) id = `${id}-${Date.now().toString(36)}`;
      } else if (!(await webinarRef(id).get()).exists) {
        return res.status(404).json({ error: "This webinar no longer exists. Refresh the list." });
      }
      const batch = adminDb().batch();
      batch.set(webinarRef(id), { ...parsed.data, updatedAt });
      batch.set(accessRef(id), parsed.access);
      await batch.commit();
      return res.status(200).json({ id, sync: await sync(id) });
    }

    const id = text(req.body?.id, 100);
    if (!id || id.includes("/")) return res.status(400).json({ error: "Unknown webinar." });
    const exists = (await webinarRef(id).get()).exists;
    if (!exists) return res.status(404).json({ error: "This webinar no longer exists. Refresh the list." });

    if (action === "publish") {
      await webinarRef(id).update({ published: published === true, updatedAt });
      return res.status(200).json({ sync: await sync(id) });
    }
    if (action === "sync") return res.status(200).json({ sync: await sync(id) });
    if (action === "delete") {
      // Hide it first: that cancels the scheduled emails and stops new registrations.
      await webinarRef(id).update({ published: false, updatedAt });
      const result = await sync(id);
      if (result.remaining || result.failed) return res.status(200).json({ sync: result, deleted: false });
      const regs = await registrations().where("webinarId", "==", id).get();
      const writer = adminDb().bulkWriter();
      for (const d of regs.docs) void writer.delete(d.ref);
      await writer.close();
      await Promise.all([webinarRef(id).delete(), accessRef(id).delete()]);
      return res.status(200).json({ sync: result, deleted: true });
    }
    return res.status(400).json({ error: "Unknown action." });
  } catch (err) {
    console.error("admin-webinars error:", err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
