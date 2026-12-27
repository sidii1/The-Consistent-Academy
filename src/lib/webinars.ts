import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { SAMPLE_WEBINARS } from "@/data/sampleWebinars";
import type { AdminWebinar, Webinar, WebinarAccess, WebinarPhase } from "@/shared/webinar";

/* ───────────── Public page ───────────── */

/** Published webinars, or the built-in samples when none are published (or the request fails). */
export async function loadPublicWebinars(): Promise<Webinar[]> {
  try {
    const res = await fetch("/api/webinars");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { webinars } = (await res.json()) as { webinars: Webinar[] };
    return webinars.length ? webinars : SAMPLE_WEBINARS;
  } catch (err) {
    console.warn("Could not load webinars; showing built-in list.", err);
    return SAMPLE_WEBINARS;
  }
}

export type RegistrationResult =
  | { ok: true; phase: "upcoming" }
  /** `access` is null while the host has not added a meeting link yet. */
  | { ok: true; phase: "live"; access: WebinarAccess | null }
  /** `phase` is where the server says the webinar stands, when that is why it refused. */
  | { ok: false; error: string; phase?: WebinarPhase };

/** Registers an email (free webinars; a paid one is registered by its payment). Once the webinar is open this needs a name too, and returns the meeting link. */
export async function registerForWebinar(input: { webinarId: string; email: string; name?: string }): Promise<RegistrationResult> {
  try {
    const res = await fetch("/api/webinar-registration", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || "Something went wrong. Please try again.", phase: data.phase };
    return { ok: true, ...data };
  } catch (err) {
    console.error("Webinar registration error:", err);
    return { ok: false, error: "Could not reach the server. Check your connection and try again." };
  }
}

/* ───────────── Admin panel (api/admin-webinars.ts) ───────────── */

/** Progress of bringing already scheduled emails in line with a change. */
export interface EmailSync {
  /** Registrations still to go through; call `finishEmailSync` until it is 0. */
  remaining: number;
  /** Registrations whose emails could not be updated in this pass. */
  failed: number;
}

async function adminRequest<T>(body?: object): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Please sign in again.");
  const res = await fetch("/api/admin-webinars", {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
  return data as T;
}

/** Whether visitors can really pay: Razorpay has live keys, test keys or none. */
export type PaymentsState = "live" | "test" | "off";

/** Every webinar with its meeting link and number of registrations. */
export const listAllWebinars = () => adminRequest<{ webinars: AdminWebinar[]; payments: PaymentsState }>();

/** Creates (`id` empty) or updates a webinar. */
export const saveWebinar = (webinar: AdminWebinar) => adminRequest<{ id: string; sync: EmailSync }>({ action: "save", webinar });

export const setWebinarPublished = (id: string, published: boolean) =>
  adminRequest<{ sync: EmailSync }>({ action: "publish", id, published });

const syncOnce = (id: string) => adminRequest<{ sync: EmailSync }>({ action: "sync", id });
const deleteOnce = (id: string) => adminRequest<{ sync: EmailSync; deleted: boolean }>({ action: "delete", id });

/** Works through the registrations one request at a time. Resolves to how many failed. */
export async function finishEmailSync(id: string, sync: EmailSync): Promise<number> {
  while (sync.remaining > 0 && sync.failed === 0) sync = (await syncOnce(id)).sync;
  return sync.failed;
}

/** Cancels the scheduled emails, then removes the webinar and its registrations. */
export async function deleteWebinar(id: string): Promise<void> {
  for (;;) {
    const { deleted, sync } = await deleteOnce(id);
    if (deleted) return;
    if (sync.failed) throw new Error("Some scheduled emails could not be cancelled, so the webinar is hidden but not deleted. Try again in a minute.");
  }
}

/** Writes the built-in samples as editable, published documents. Skips ids that already exist. */
export async function importSampleWebinars(existingIds: Set<string>): Promise<number> {
  let n = 0;
  for (const [i, { id, ...w }] of SAMPLE_WEBINARS.entries()) {
    if (existingIds.has(id)) continue;
    await setDoc(doc(db, "webinars", id), { ...w, isSample: true, published: true, order: i, updatedAt: serverTimestamp() });
    n++;
  }
  return n;
}
