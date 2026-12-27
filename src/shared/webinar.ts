/**
 * Webinar data model and timing rules, used by the site and by api/ alike.
 * No browser APIs, no "@/" imports.
 */
import type { Product } from "./pricing.js";

export interface Speaker {
  name: string;
  designation: string;
  bio: string;
  photo: string;
}

export interface Webinar {
  id: string;
  title: string;
  description: string;
  topic: string;
  speaker: Speaker;
  /** Display text, derived from the schedule when a webinar is saved in the admin panel. */
  date: string;
  time: string;
  timezone: string;
  duration: string;
  platform: string;
  audience: string;
  prerequisites?: string;
  status: "upcoming" | "registration_open" | "completed";
  /** True for the built-in demo entries (shown until real webinars are published). */
  isSample?: boolean;
  /** Admin-managed webinars only: hidden from the public page until true. */
  published?: boolean;
  /** Lower numbers appear first within a tab. */
  order?: number;
  /** Fee in whole rupees. 0 or absent: free. */
  price?: number;

  /* Schedule. Absent on the built-in samples. */
  /** Day of the webinar in its own time zone (YYYY-MM-DD). */
  dateISO?: string;
  /** Wall-clock times in the webinar's time zone (HH:mm). */
  startTime?: string;
  endTime?: string;
  /** IANA zone, one of TIMEZONES. */
  tz?: string;
  /** Exact instants, derived from the fields above (ISO, UTC). */
  startsAt?: string;
  endsAt?: string;
  /** The page shows the meeting link, and the link email goes out, this many minutes before the start. */
  joinOpensMinutes?: number;
  /** The reminder email goes out this many minutes before the start. */
  reminderMinutes?: number;
}

/** What a registrant gets once the webinar is open. Never part of `Webinar`, which is public. */
export interface WebinarAccess {
  meetingUrl: string;
  /** Meeting ID, passcode or other joining notes. */
  joinNote: string;
}

/** A webinar as the admin panel edits it. */
export type AdminWebinar = Webinar & WebinarAccess & { registrations?: number };

export type WebinarPhase = "upcoming" | "live" | "completed";

export const TIMEZONES = [
  { id: "Asia/Kolkata", label: "IST", name: "India (IST)" },
  { id: "Asia/Dubai", label: "GST", name: "Dubai (GST)" },
  { id: "Asia/Singapore", label: "SGT", name: "Singapore (SGT)" },
  { id: "Australia/Sydney", label: "Sydney time", name: "Sydney" },
  { id: "Europe/London", label: "UK time", name: "United Kingdom" },
  { id: "America/New_York", label: "US Eastern", name: "US Eastern" },
  { id: "America/Los_Angeles", label: "US Pacific", name: "US Pacific" },
  { id: "UTC", label: "UTC", name: "UTC" },
] as const;

export const DEFAULT_JOIN_OPENS_MINUTES = 10;
export const DEFAULT_REMINDER_MINUTES = 24 * 60;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const MAX_LENGTH_MINUTES = 12 * 60;

/** How far `tz` is ahead of UTC at an instant, in ms. */
const zoneOffset = (utc: number, tz: string): number => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(utc);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) - utc;
};

/** The instant a wall clock in `tz` shows this date and time. */
const zonedToUtc = (dateISO: string, time: string, tz: string): number => {
  const wall = Date.parse(`${dateISO}T${time}:00Z`);
  const guess = wall - zoneOffset(wall, tz);
  return wall - zoneOffset(guess, tz); // second pass settles dates next to a clock change
};

const clock = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

const durationText = (minutes: number) => {
  if (minutes < 60 || (minutes % 60 && minutes < 120)) return `${minutes} minutes`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h} hour${h > 1 ? "s" : ""}${m ? ` ${m} minutes` : ""}`;
};

export type Schedule = Required<Pick<Webinar, "startsAt" | "endsAt" | "date" | "time" | "timezone" | "duration">>;

/** Exact instants and display text for a schedule, or why it is not valid. */
export const deriveSchedule = (
  w: Pick<Webinar, "dateISO" | "startTime" | "endTime" | "tz">,
): { ok: true; schedule: Schedule } | { ok: false; error: string } => {
  const zone = TIMEZONES.find((z) => z.id === w.tz);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(w.dateISO ?? "") || Number.isNaN(Date.parse(`${w.dateISO}T00:00:00Z`)))
    return { ok: false, error: "Choose the date." };
  const isTime = (t?: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t ?? "");
  if (!isTime(w.startTime) || !isTime(w.endTime)) return { ok: false, error: "Choose a start and an end time." };
  if (!zone) return { ok: false, error: "Choose a time zone." };

  const start = zonedToUtc(w.dateISO!, w.startTime!, zone.id);
  let end = zonedToUtc(w.dateISO!, w.endTime!, zone.id);
  if (end <= start) end += DAY; // runs past midnight
  const minutes = Math.round((end - start) / MINUTE);
  if (minutes > MAX_LENGTH_MINUTES) return { ok: false, error: "The end time must be after the start time." };

  return {
    ok: true,
    schedule: {
      startsAt: new Date(start).toISOString(),
      endsAt: new Date(end).toISOString(),
      date: new Date(`${w.dateISO}T00:00:00Z`).toLocaleDateString("en-IN", {
        timeZone: "UTC",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      time: `${clock(w.startTime!)} – ${clock(w.endTime!)}`,
      timezone: zone.label,
      duration: durationText(minutes),
    },
  };
};

/** When the meeting link is released (ms). NaN without an exact schedule. */
export const joinOpensAt = (w: Pick<Webinar, "startsAt" | "joinOpensMinutes">): number =>
  Date.parse(w.startsAt ?? "") - (w.joinOpensMinutes ?? DEFAULT_JOIN_OPENS_MINUTES) * MINUTE;

/** When the reminder email is due (ms). NaN without an exact schedule. */
export const reminderAt = (w: Pick<Webinar, "startsAt" | "reminderMinutes">): number =>
  Date.parse(w.startsAt ?? "") - (w.reminderMinutes ?? DEFAULT_REMINDER_MINUTES) * MINUTE;

/**
 * Where a webinar stands right now. Follows the clock, so registration never stays open for a
 * past event; an admin can also close one early by marking it completed.
 */
export const webinarPhase = (w: Webinar, now: number = Date.now()): WebinarPhase => {
  if (w.status === "completed") return "completed";
  if (w.startsAt && w.endsAt) {
    if (now >= Date.parse(w.endsAt)) return "completed";
    return now >= joinOpensAt(w) ? "live" : "upcoming";
  }
  // No exact times (samples): over once the day has passed.
  const day = Date.parse(w.dateISO ? `${w.dateISO}T00:00:00` : w.date);
  return Number.isFinite(day) && day + DAY <= now ? "completed" : "upcoming";
};

/** Largest fee an admin can set, to catch a slipped digit. */
export const MAX_WEBINAR_PRICE = 100_000;

export const isPaidWebinar = (w: Pick<Webinar, "price">): boolean => (w.price ?? 0) > 0;

const PRODUCT_PREFIX = "webinar:";

/** A paid webinar as something the payment checkout can sell. */
export const webinarProduct = (w: Webinar): Product => ({
  id: PRODUCT_PREFIX + w.id,
  kind: "webinar",
  name: w.title,
  tagline: `${w.date}, ${w.time} ${w.timezone}`,
  price: w.price ?? 0,
  discounts: [],
});

/** The webinar a checkout product id stands for, or null for any other product. */
export const webinarIdOfProduct = (productId: string): string | null =>
  productId.startsWith(PRODUCT_PREFIX) ? productId.slice(PRODUCT_PREFIX.length) || null : null;

export const isEmail = (s: string) => s.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
