import { createHash } from "node:crypto";
import { Resend } from "resend";
import type { DocumentReference } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin.js";
import { linkEmail, reminderEmail, type EmailContent } from "./webinarEmails.js";
import { joinOpensAt, reminderAt, webinarPhase, type Webinar, type WebinarAccess } from "../../src/shared/webinar.js";

/*
 * Webinar storage and the emails around it.
 *
 * Each registration gets two timed emails: a reminder, and the meeting link when it is released.
 * Both are handed to Resend with a send time, so they arrive on the minute without a frequent cron.
 * The registration remembers what was handed over; `syncRegistration` compares that with what the
 * webinar now needs, and cancels or replaces whatever no longer matches (new time, new link,
 * webinar closed, hidden or deleted). It can run any number of times.
 */

export const webinarRef = (id: string) => adminDb().collection("webinars").doc(id);
/** Meeting links. Kept out of `webinars` because that collection is public. */
export const accessRef = (id: string) => adminDb().collection("webinarPrivate").doc(id);
export const registrations = () => adminDb().collection("webinarRegistrations");

const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);

/** One registration per webinar and email address. */
export const registrationRef = (webinarId: string, email: string) => registrations().doc(sha(`${webinarId}\n${email}`));

type TimedEmail = "reminder" | "link";

interface EmailState {
  /** Resend id; null when nothing is scheduled (never sent, or cancelled). */
  id: string | null;
  /** When it goes or went out (ms). */
  sendAt: number;
  /** Fingerprint of everything in the email. A pending email is replaced when it changes. */
  key: string;
  /** Fingerprint of what is worth writing about again after the email has gone out. */
  core: string;
  /** Counts attempts, so every new attempt has its own idempotency key. */
  rev: number;
}

export interface Registration {
  webinarId: string;
  webinarTitle: string;
  email: string;
  name: string | null;
  /** The payment behind it, for a paid webinar. */
  orderId?: string;
  emails?: Partial<Record<TimedEmail, EmailState>>;
}

export const loadWebinar = async (id: string): Promise<{ webinar: Webinar | null; access: WebinarAccess | null }> => {
  const [w, a] = await Promise.all([webinarRef(id).get(), accessRef(id).get()]);
  const access = a.data() as WebinarAccess | undefined;
  return {
    webinar: w.exists ? ({ ...w.data(), id } as Webinar) : null,
    access: access?.meetingUrl ? access : null,
  };
};

/* ───────────── Sending ───────────── */

class EmailError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
  }
}

type ResendReply = { data: unknown; error: { name: string; message: string; statusCode?: number | null } | null };

/** Runs a Resend call, waiting and retrying when it is only going too fast. */
const callResend = async <T extends ResendReply>(call: (r: Resend) => Promise<T>): Promise<NonNullable<T["data"]>> => {
  if (!process.env.RESEND_API_KEY) throw new EmailError("RESEND_API_KEY is not set", null);
  const resend = new Resend(process.env.RESEND_API_KEY);
  for (let attempt = 0; ; attempt++) {
    const { data, error } = await call(resend);
    if (!error) return data as NonNullable<T["data"]>;
    if (error.name === "rate_limit_exceeded" && attempt < 4) {
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      continue;
    }
    throw new EmailError(`${error.name}: ${error.message}`, error.statusCode ?? null);
  }
};

/** Sends now, or at `sendAt` (ms) when that lies ahead. Returns the Resend id. */
export const sendEmail = async (
  to: string,
  content: EmailContent,
  idempotencyKey: string,
  { sendAt, replyTo = "theconsistentacademy@gmail.com" }: { sendAt?: number; replyTo?: string } = {},
): Promise<string> => {
  const { id } = await callResend((r) =>
    r.emails.send(
      {
        // onboarding@resend.dev only reaches the Resend account owner: verify the domain and set EMAIL_FROM.
        from: process.env.EMAIL_FROM || "The Consistent Academy <onboarding@resend.dev>",
        to: [to],
        replyTo,
        subject: content.subject.replace(/\s+/g, " "),
        html: content.html,
        ...(sendAt && { scheduledAt: new Date(sendAt).toISOString() }),
      },
      { idempotencyKey },
    ),
  );
  return id;
};

/* ───────────── Timed emails ───────────── */

/** Resend takes emails up to 30 days ahead; the daily cron picks up anything further out. */
const HORIZON = 29 * 24 * 60 * 60_000;

interface Wanted {
  sendAt: number;
  key: string;
  core: string;
  content: EmailContent;
}

/** The email of this kind that should be scheduled or sent as things stand, if any. */
const wantedEmail = (kind: TimedEmail, w: Webinar | null, access: WebinarAccess | null, now: number): Wanted | null => {
  if (!w?.published || !w.startsAt || webinarPhase(w, now) === "completed") return null;
  if (kind === "link" && !access) return null;

  const sendAt = kind === "link" ? joinOpensAt(w) : reminderAt(w);
  if (sendAt > now + HORIZON) return null;
  // A reminder whose moment has passed is pointless; a link is still wanted until the end.
  if (kind === "reminder" && sendAt <= now) return null;

  const content = kind === "link" ? linkEmail(w, access!) : reminderEmail(w);
  return {
    sendAt,
    content,
    key: sha(JSON.stringify([sendAt, content])),
    core: kind === "link" ? sha(JSON.stringify([w.startsAt, access!.meetingUrl, access!.joinNote])) : w.startsAt,
  };
};

type Step = { cancel: boolean; send: Wanted | null };

const nextStep = (state: EmailState | undefined, wanted: Wanted | null, now: number): Step | null => {
  if (!state?.id) return wanted && { cancel: false, send: wanted };
  if (state.sendAt > now) return state.key === wanted?.key ? null : { cancel: true, send: wanted };
  return wanted && state.core !== wanted.core ? { cancel: false, send: wanted } : null;
};

const KINDS: TimedEmail[] = ["reminder", "link"];

const needsSync = (r: Registration, w: Webinar | null, access: WebinarAccess | null, now: number) =>
  KINDS.some((k) => nextStep(r.emails?.[k], wantedEmail(k, w, access, now), now));

/** Brings one registration's timed emails in line with the webinar. Throws if any could not be. */
export const syncRegistration = async (
  ref: DocumentReference,
  reg: Registration,
  webinar: Webinar | null,
  access: WebinarAccess | null,
): Promise<void> => {
  const results = await Promise.allSettled(
    KINDS.map(async (kind) => {
      const now = Date.now();
      const wanted = wantedEmail(kind, webinar, access, now);
      let state = reg.emails?.[kind];
      const save = async (next: EmailState) => {
        state = next;
        await ref.update({ [`emails.${kind}`]: next });
      };

      let step = nextStep(state, wanted, now);
      if (step?.cancel && state?.id) {
        const { id } = state;
        try {
          await callResend((r) => r.emails.cancel(id));
          await save({ ...state, id: null });
        } catch (e) {
          // 404/422: it has already gone out (or been cancelled). Anything else is worth a retry.
          if (!(e instanceof EmailError) || (e.status !== 404 && e.status !== 422)) throw e;
          await save({ ...state, sendAt: now });
        }
        step = nextStep(state, wanted, now);
      }
      if (!step?.send) return;

      const { sendAt, key, core, content } = step.send;
      const rev = (state?.rev ?? 0) + 1;
      const later = sendAt > now + 30_000;
      const id = await sendEmail(reg.email, content, `${ref.id}:${kind}:${rev}`, later ? { sendAt } : {});
      await save({ id, sendAt: later ? sendAt : now, key, core, rev });
    }),
  );
  const failed = results.find((r) => r.status === "rejected") as PromiseRejectedResult | undefined;
  if (failed) throw failed.reason;
};

/** Syncs every registration of a webinar until done or out of time. */
export const syncWebinarEmails = async (webinarId: string, deadline: number): Promise<{ remaining: number; failed: number }> => {
  const [{ webinar, access }, snap] = await Promise.all([
    loadWebinar(webinarId),
    registrations().where("webinarId", "==", webinarId).get(),
  ]);
  const now = Date.now();
  const queue = snap.docs.filter((d) => needsSync(d.data() as Registration, webinar, access, now));
  let failed = 0;
  const worker = async () => {
    while (queue.length && Date.now() < deadline) {
      const d = queue.shift()!;
      try {
        await syncRegistration(d.ref, d.data() as Registration, webinar, access);
      } catch (e) {
        failed++;
        console.error(`Webinar ${webinarId}: emails for registration ${d.id} not updated:`, e);
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  return { remaining: queue.length, failed };
};
