import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { PREFERS_REDUCED_MOTION } from "@/lib/device";
import { pourInk, pressInk } from "@/lib/clayMotion";

const LINES = [
  { text: "The", color: "#3D4852" },
  { text: "Consistent", color: "#9738F9" },
  { text: "Academy", color: "#3D4852" },
];

interface WordmarkProps {
  start: boolean;
  /** Font size of each of the three lines. */
  sizes: [string, string, string];
  /** Class of the middle line (its spacing differs between phone and desktop). */
  middleClass: string;
}

/**
 * The academy's name in Erica One. The letters are pressed into the clay from the first frame
 * and fill with colour, line by line, once `start` is true. Decorative: the page's h1 is separate.
 */
export const Wordmark = ({ start, sizes, middleClass }: WordmarkProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const words = () => [...(ref.current?.querySelectorAll<HTMLElement>("[data-word]") ?? [])];

  useLayoutEffect(() => {
    if (!PREFERS_REDUCED_MOTION) pressInk(words());
  }, []);

  useLayoutEffect(() => {
    if (!start || PREFERS_REDUCED_MOTION) return;
    return pourInk(words(), { delay: 0.1, duration: 0.95, stagger: 0.28 });
  }, [start]);

  return (
    <div ref={ref} aria-hidden="true" style={{ fontFamily: '"Erica One", cursive' }} className="flex flex-col items-start leading-none tracking-tight">
      {LINES.map(({ text, color }, i) => (
        <span key={text} data-word className={cn("block w-fit", i === 1 && middleClass)} style={{ fontSize: sizes[i], color, "--ink-color": color } as CSSProperties}>
          {text}
        </span>
      ))}
    </div>
  );
};
