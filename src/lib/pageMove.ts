/**
 * Moving between pages without a hard cut. The new page sweeps over the old one with a soft edge
 * while the header stays put (styles: "Page moves" in index.css). Uses the View Transitions API;
 * browsers without it get a short fade, and reduced motion a plain swap.
 */
import { PREFERS_REDUCED_MOTION } from "@/lib/device";

/** Left-to-right order of the main pages in the navbar; the sweep comes from the side you move to. */
const ORDER = ["/", "/courses", "/blog", "/careers", "/lbfp", "/webinars", "/game", "/tests", "/contact"];

/** When entrances on the new page may start: once the sweep has uncovered most of it. */
const SETTLE_MS = 260;
let settledAt = 0;

/** Seconds until the running page move has uncovered the page; 0 when none is running. */
export const pageMoveDelay = () => Math.max(0, settledAt - performance.now()) / 1000;

const place = (path: string) => ORDER.indexOf("/" + path.split("/")[1]);

/** The club has its own look and no header, so nothing is shared with the page being left. */
const kindOfMove = (from: string, to: string) => {
  if (from === "/club" || to === "/club") return "club";
  const [a, b] = [place(from), place(to)];
  if (a === b) return to.length >= from.length ? "next" : "prev"; // a course or post inside its list
  return b === -1 || b > a ? "next" : "prev";
};

/** The move that is running, if any. */
let current: ReturnType<Document["startViewTransition"]> | undefined;

/** `swap` must render the new page synchronously. */
export const movePage = (from: string, to: string, swap: () => void) => {
  const settle = () => {
    settledAt = performance.now() + SETTLE_MS;
    swap();
  };
  if (PREFERS_REDUCED_MOTION || document.hidden) return swap();
  if (!document.startViewTransition) {
    settle();
    document.getElementById("root")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    return;
  }
  const { dataset } = document.documentElement;
  dataset.pageMove = kindOfMove(from, to);
  const move = document.startViewTransition(settle);
  // A second click replaces the running move; that is not an error.
  move.ready.catch(() => {});
  move.finished.finally(() => {
    if (current === move) delete dataset.pageMove;
  });
  current = move;
};
