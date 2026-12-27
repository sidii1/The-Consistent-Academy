import type { VercelRequest, VercelResponse } from "@vercel/node";
import { adminDb } from "./_lib/firebaseAdmin.js";
import { webinarPhase, type Webinar } from "../src/shared/webinar.js";

const startOf = (w: Webinar) => Date.parse(w.startsAt ?? w.dateISO ?? w.date) || 0;

/** GET /api/webinars: published webinars for the public page. Meeting links are never included. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method Not Allowed" });
  try {
    const snap = await adminDb().collection("webinars").where("published", "==", true).get();
    const now = Date.now();
    const isLive = (w: Webinar) => Number(webinarPhase(w, now) === "live");
    const webinars = snap.docs
      .map((d) => {
        const { updatedAt, ...w } = d.data();
        return { ...w, id: d.id } as Webinar;
      })
      .sort((a, b) => isLive(b) - isLive(a) || (a.order ?? 1000) - (b.order ?? 1000) || startOf(a) - startOf(b));
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=20");
    return res.status(200).json({ webinars });
  } catch (err) {
    console.error("webinars error:", err);
    return res.status(500).json({ error: "Could not load webinars." });
  }
}
