/**
 * Device / motion capability helpers, evaluated once at module load (this is a client-only SPA),
 * so they are cheap to read inside render. The entrance motion itself is in clayMotion.ts.
 */
const matches = (query: string): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(query).matches;

/** Primary input is touch (no hover capability or a coarse pointer). */
export const IS_TOUCH = matches("(hover: none), (pointer: coarse)");

/** Phone-sized viewport (below Tailwind's `md` breakpoint). */
export const IS_SMALL_SCREEN = matches("(max-width: 767px)");

/** User asked the OS to reduce motion. */
export const PREFERS_REDUCED_MOTION = matches("(prefers-reduced-motion: reduce)");

/**
 * When true, decorative entrance animations are simplified to a short
 * opacity fade (or skipped entirely) to keep mobile scrolling smooth.
 */
export const LITE_MOTION = IS_TOUCH || IS_SMALL_SCREEN || PREFERS_REDUCED_MOTION;
