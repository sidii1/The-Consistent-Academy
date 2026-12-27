/** Firestore timestamps, Dates and date strings as ms; 0 when there is none. */
export const toMs = (v: unknown): number => {
  if (!v) return 0;
  if (v instanceof Date) return v.getTime();
  if (typeof v === "object" && "seconds" in v) return Number(v.seconds) * 1000;
  if (typeof v === "string" || typeof v === "number") return new Date(v).getTime() || 0;
  return 0;
};

export const dateText = (v: unknown): string => {
  const ms = toMs(v);
  return ms ? new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No date";
};

export const dateTimeText = (v: unknown): string => {
  const ms = toMs(v);
  return ms ? new Date(ms).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "No date";
};

export const errorText = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);

/** Only web links open from the panel: a stored `javascript:` link must never be clickable. */
export const webUrl = (v: unknown): string | null => {
  try {
    const u = new URL(String(v).trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
};
