import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { PREFERS_REDUCED_MOTION } from "@/lib/device";

export interface FlowingMenuItem {
  text: string;
  link: string;
  image: string;
}

type Edge = "top" | "bottom";

const SPEED = 18; // seconds for one title + photo to pass

/** One row: a violet band flows in from the edge the mouse crossed, and leaves the same way. */
const FlowingRow = ({ text, link, image, onActive }: FlowingMenuItem & { onActive: () => void }) => {
  const band = useRef<HTMLSpanElement>(null);
  const strip = useRef<HTMLSpanElement>(null);
  const loop = useRef<gsap.core.Tween | null>(null);
  const [copies, setCopies] = useState(4);

  useEffect(() => {
    const el = strip.current;
    const part = el?.firstElementChild as HTMLElement | null;
    if (!el || !part) return;
    const build = () => {
      const width = part.offsetWidth;
      if (!width) return;
      setCopies(Math.max(3, Math.ceil(el.parentElement!.offsetWidth / width) + 2));
      loop.current?.kill();
      loop.current = PREFERS_REDUCED_MOTION
        ? null
        : gsap.fromTo(el, { x: 0 }, { x: -width, duration: SPEED, ease: "none", repeat: -1, paused: true });
    };
    // Fires once on observe, then whenever the font or the layout changes the width.
    const observer = new ResizeObserver(build);
    observer.observe(part);
    return () => {
      observer.disconnect();
      loop.current?.kill();
    };
  }, []);

  const flow = (show: boolean, edge: Edge) => {
    const away = edge === "top" ? -101 : 101;
    const both = [band.current, strip.current];
    gsap.killTweensOf(both, "yPercent");
    const duration = PREFERS_REDUCED_MOTION ? 0 : 0.6;
    if (show) {
      onActive();
      loop.current?.play();
      gsap.set(band.current, { yPercent: away, visibility: "visible" });
      gsap.set(strip.current, { yPercent: -away });
      gsap.to(both, { yPercent: 0, duration, ease: "expo" });
    } else {
      gsap.to(band.current, { yPercent: away, duration, ease: "expo", onComplete: () => void loop.current?.pause() });
      gsap.to(strip.current, { yPercent: -away, duration, ease: "expo" });
    }
  };

  const edgeOf = (e: MouseEvent<HTMLElement>): Edge => {
    const box = e.currentTarget.getBoundingClientRect();
    return e.clientY - box.top < box.height / 2 ? "top" : "bottom";
  };

  return (
    <li className="relative flex-1 overflow-hidden border-t border-black/5 first:border-t-0">
      <Link
        to={link}
        onMouseEnter={(e) => flow(true, edgeOf(e))}
        onMouseLeave={(e) => flow(false, edgeOf(e))}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && flow(true, "top")}
        onBlur={() => flow(false, "bottom")}
        className="flex h-full min-h-[4.5rem] items-center justify-center px-6 text-center text-lg font-semibold uppercase leading-tight text-[#250060]/90 outline-none xl:text-xl"
      >
        {text}
      </Link>
      <span ref={band} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 overflow-hidden bg-[#5c25b3] text-white">
        <span ref={strip} className="flex h-full w-fit">
          {Array.from({ length: copies }, (_, i) => (
            <span key={i} className="flex shrink-0 items-center">
              <span className="whitespace-nowrap px-4 text-lg uppercase leading-none xl:text-xl">{text}</span>
              <span className="mx-5 h-14 w-40 rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${image})` }} />
            </span>
          ))}
        </span>
      </span>
    </li>
  );
};

/** The landing page's course list (md and up). `onActive` reports the row under the mouse or focus. */
export const FlowingMenu = ({ items, onActive }: { items: FlowingMenuItem[]; onActive: (index: number) => void }) => (
  <ul className="flex flex-col overflow-hidden rounded-xl neo-surface">
    {items.map((item, i) => (
      <FlowingRow key={item.text} {...item} onActive={() => onActive(i)} />
    ))}
  </ul>
);
