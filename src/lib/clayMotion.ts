/**
 * The site's entrance motion.
 *
 * - Flit: cards and other pieces glide in from beyond the sides of the screen and settle in their
 *   places, each along its own path.
 * - Ink: a heading's accent word starts as a mark pressed into the clay, then fills with colour.
 *
 * Both run once, when they scroll in, and are skipped for people who asked for reduced motion.
 */
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { PREFERS_REDUCED_MOTION } from "@/lib/device";
import { pageMoveDelay } from "@/lib/pageMove";

/** What flies: anything marked data-flit, and raised or pressed surfaces. A class such as
    `md:neo-surface` counts only where it applies, so these are also checked for a shadow. */
const PIECES =
  "[class*='neo-surface'], [class*='neo-inset'], [class*='shadow-neo-'], .cc-card, .cc-well, [style*='box-shadow'], [data-flit]";
/** Small controls stay where people expect them. Card-sized buttons fly like any other card. */
const CONTROLS = "button, input, select, textarea, label, [role='tab']";
const CARD_HEIGHT = 64;
/** A piece inside another travels with it, unless it asks for its own flight. */
const NESTED = "[data-flit='nested']";
const STILL = "[data-flit='still']";

/** Pieces already handled by a nested root (children's effects run before their parents'). */
const claimed = new WeakSet<Element>();

/** Position on the way in. `p` 0 to 1 is time; `left` is the share of the sideways distance to go. */
interface Pose {
  left: number;
  /** px */
  y: number;
  /** degrees, for a piece coming from the right (mirrored from the left) */
  tilt: number;
}
const easeOut = (p: number, power: number) => 1 - (1 - p) ** power;

/** The flight paths. All arrive slowing down and level out before they stop: no bounce. */
const PATHS: ((p: number) => Pose)[] = [
  // Swoops down from above.
  (p) => ({ left: 1 - easeOut(p, 3.2), y: -190 * (1 - easeOut(p, 2.2)), tilt: 11 * (1 - easeOut(p, 2.4)) }),
  // Flutters, like a sheet of paper.
  (p) => ({ left: 1 - easeOut(p, 3), y: Math.sin(p * 9) * 46 * (1 - p) ** 1.6, tilt: Math.sin(p * 9 + 1) * 9 * (1 - p) ** 1.5 }),
  // Climbs from below.
  (p) => ({ left: 1 - easeOut(p, 3.4), y: 170 * (1 - easeOut(p, 2)), tilt: -12 * (1 - easeOut(p, 2.6)) }),
  // Dips under its place and comes up into it.
  (p) => ({ left: 1 - easeOut(p, 2.8), y: Math.sin(Math.PI * p) * 74 * (1 - p) - 70 * (1 - p) ** 3, tilt: 7 * Math.cos(Math.PI * p) * (1 - p) }),
  // Long, low glide.
  (p) => ({ left: 1 - easeOut(p, 4), y: 36 * (1 - easeOut(p, 1.6)), tilt: -4 * (1 - easeOut(p, 2)) }),
];

const FRAMES = 36;

/** Fly `el` in. Runs on the compositor (Web Animations), so it stays smooth while the page works. */
const fly = (el: HTMLElement, side: 1 | -1, path: number, delay: number) => {
  const box = el.getBoundingClientRect();
  const wide = window.innerWidth;
  const coin =
    box.height < CARD_HEIGHT && box.width < box.height * 2 && parseFloat(getComputedStyle(el).borderTopLeftRadius) >= box.height / 2 - 1;
  // Far enough that it starts wholly off the screen, tilt included.
  const distance = (side < 0 ? box.right : wide - box.left) + 60 + Math.min(80, box.height * 0.1);
  // Big panels sway less than small cards, or they would look heavy.
  const sway = Math.min(1, 380 / Math.max(box.width, box.height));
  const pose = PATHS[path % PATHS.length];
  const frames = Array.from({ length: FRAMES + 1 }, (_, i) => {
    const p = i / FRAMES;
    const { left, y, tilt } = pose(p);
    // Small round pieces roll in like coins; everything else tilts.
    const turn = coin ? side * 360 * left : side * tilt * sway;
    return { translate: `${(side * distance * left).toFixed(1)}px ${(y * Math.max(0.35, sway)).toFixed(1)}px`, rotate: `${turn.toFixed(2)}deg` };
  });
  return el.animate(frames, { duration: 1250 + (path % 3) * 140, delay: delay * 1000, fill: "backwards" });
};

/**
 * Makes the pieces inside the returned ref (and the element itself) flit in as they scroll into
 * view. Until then they are transparent, but still there for screen readers, search and the
 * keyboard. Pieces added later simply appear. While `enabled` is false they all wait.
 */
export function useFlitIn<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);
  /** Waiting piece -> how many moving pieces are around it. */
  const waiting = useRef<Map<HTMLElement, number>>(new Map());

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || PREFERS_REDUCED_MOTION) return;
    const map = waiting.current;
    // Document order, so an outer piece is always in the map before the ones inside it.
    for (const el of [root, ...root.querySelectorAll<HTMLElement>(PIECES)]) {
      if (!el.matches(PIECES) || claimed.has(el) || el.closest(STILL)) continue;
      if (el.closest(CONTROLS) && el.offsetHeight < CARD_HEIGHT) continue;
      let depth = 0;
      for (let p = el.parentElement; p; p = p.parentElement) if (map.has(p) || claimed.has(p)) depth++;
      if (depth > 0 && !el.matches(NESTED)) continue;
      if (!el.matches("[data-flit]") && getComputedStyle(el).boxShadow === "none") continue;
      // Further along a swipe row: it is swiped in by hand.
      if (el.getBoundingClientRect().left >= window.innerWidth) continue;
      map.set(el, depth);
    }
    map.forEach((_, el) => {
      claimed.add(el);
      el.style.opacity = "0";
    });
    return () => {
      map.forEach((_, el) => {
        claimed.delete(el);
        el.style.removeProperty("opacity");
      });
      map.clear();
    };
  }, []);

  useLayoutEffect(() => {
    const root = ref.current;
    const map = waiting.current;
    if (!root || !enabled || map.size === 0) return;
    const flights = new Set<Animation>();
    let seat = 0;

    const show = (el: HTMLElement) => {
      observer.unobserve(el);
      el.style.removeProperty("opacity");
    };
    const observer = new IntersectionObserver(
      (entries) => {
        const centre = window.innerWidth / 2;
        const arrivals = entries
          .filter((e) => e.isIntersecting)
          .map(({ target, boundingClientRect: b }) => {
            const el = target as HTMLElement;
            const offset = b.left + b.width / 2 - centre;
            const depth = map.get(el) ?? 0;
            const path = seat++;
            // From the nearer side. Pieces in the middle take turns.
            const side: 1 | -1 = Math.abs(offset) < window.innerWidth * 0.08 ? (path % 2 ? 1 : -1) : offset < 0 ? -1 : 1;
            return { el, depth, path, side, travel: side < 0 ? b.right : window.innerWidth - b.left };
          })
          // The one going furthest leaves first, so nobody flies through a seated neighbour.
          .sort((a, b) => a.depth - b.depth || b.travel - a.travel);
        arrivals.forEach(({ el, depth, path, side }, i) => {
          const flight = fly(el, side, path, pageMoveDelay() + (depth ? depth * 0.18 : Math.min(i, 8) * 0.1));
          flights.add(flight);
          flight.onfinish = () => flights.delete(flight);
          show(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    map.forEach((_, el) => observer.observe(el));

    // Tabbing into a piece that has not arrived yet shows it at once.
    const onFocus = (e: FocusEvent) =>
      map.forEach((_, el) => {
        if (el.style.opacity === "0" && el.contains(e.target as Node)) show(el);
      });
    root.addEventListener("focusin", onFocus);
    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", onFocus);
      flights.forEach((f) => f.cancel());
    };
  }, [enabled]);

  return ref;
}

/** Put the pressed, unfilled look on the words. Call before paint. */
export const pressInk = (words: HTMLElement[]) => words.forEach((w) => w.classList.add("ink"));

const dryInk = (words: HTMLElement[]) => {
  for (const w of words) {
    w.classList.remove("ink");
    w.style.removeProperty("--ink");
  }
};

/** Fill pressed words with their colour, left to right. Returns a function that stops it. */
export const pourInk = (words: HTMLElement[], { delay = 0, duration = 0.8, stagger = 0.25 } = {}) => {
  const tween = gsap.fromTo(
    words,
    { "--ink": "0%" },
    { "--ink": "112%", duration, delay: delay + pageMoveDelay(), stagger, ease: "power2.inOut", onComplete: () => dryInk(words) },
  );
  return () => {
    tween.kill();
    words.forEach((w) => w.style.removeProperty("--ink"));
  };
};

/** Inks the `.text-gradient` words inside the returned ref when they scroll in. */
export function useInk<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    const words = root ? [...root.querySelectorAll<HTMLElement>(".text-gradient")] : [];
    if (!root || PREFERS_REDUCED_MOTION || !words.length) return;
    pressInk(words);
    let stop: (() => void) | undefined;
    // As soon as any of it shows: a heading peeking over the fold must be readable.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      stop = pourInk(words, { delay: 0.25 });
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
      stop?.();
      dryInk(words);
    };
  }, []);
  return ref;
}

/**
 * Hero photo: its soft edge travels across the clay until the whole picture shows. The masks are
 * `.photo-spread-x` (from the right) and `.photo-spread-y` (from the top); `--veil` is how far
 * the edge still has to go. Returns an effect clean-up.
 */
export const spreadPhoto = (el: HTMLElement | null, start: boolean) => {
  if (!el || PREFERS_REDUCED_MOTION) return;
  if (!start) {
    el.style.setProperty("--veil", "1");
    return;
  }
  const tween = gsap.fromTo(el, { "--veil": 1 }, { "--veil": 0, duration: 1.5, delay: pageMoveDelay(), ease: "power2.inOut" });
  return () => {
    tween.kill();
    el.style.removeProperty("--veil");
  };
};
