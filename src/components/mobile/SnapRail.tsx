import { Children, ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SnapRailProps {
  children: ReactNode;
  /** Names the region for screen readers, e.g. "Experts". */
  label: string;
  /** Width of each slide; the next one peeks in so the row reads as scrollable. */
  slideClassName?: string;
  className?: string;
}

/**
 * Swipeable row of cards with scroll-snap. Never moves on its own.
 * Prev/next buttons (44px), arrow keys and a visible "3 / 8" counter make it
 * usable without swiping.
 */
export const SnapRail = ({ children, label, slideClassName = "w-[82%]", className }: SnapRailProps) => {
  const slides = Children.toArray(children);
  const count = slides.length;
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const id = useId();

  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const items = Array.from(track.children) as HTMLElement[];
    const mid = track.scrollLeft + 16;
    let best = 0;
    items.forEach((el, i) => {
      if (Math.abs(el.offsetLeft - mid) < Math.abs(items[best].offsetLeft - mid)) best = i;
    });
    setIndex(best);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  const goTo = (i: number) => {
    const track = trackRef.current;
    const target = track?.children[Math.max(0, Math.min(count - 1, i))] as HTMLElement | undefined;
    if (!track || !target) return;
    const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    track.scrollTo({ left: target.offsetLeft - track.offsetLeft - 0, behavior: smooth });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(index - 1);
    }
  };

  const btn =
    // 36px disc, 44px hit area.
    "relative after:absolute after:-inset-1 flex h-9 w-9 items-center justify-center rounded-full neo-surface-sm text-neo-fg transition-[box-shadow,opacity] duration-150 active:neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus disabled:opacity-40";

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn("relative", className)} onKeyDown={onKeyDown}>
      <ul
        ref={trackRef}
        id={id}
        // Keyboard users can focus the track and scroll it with the arrow keys (also when the
        // slides themselves hold nothing focusable).
        tabIndex={0}
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-5 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-none focus-visible:shadow-neo-focus"
      >
        {slides.map((child, i) => (
          <li
            key={i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className={cn("shrink-0 snap-start", slideClassName)}
          >
            {child}
          </li>
        ))}
      </ul>
      {count > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button type="button" className={btn} onClick={() => goTo(index - 1)} disabled={index === 0} aria-controls={id} aria-label={`Previous: ${label}`}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="text-sm font-semibold tabular-nums text-neo-muted" aria-live="polite">
            {index + 1} / {count}
          </p>
          <button type="button" className={btn} onClick={() => goTo(index + 1)} disabled={index === count - 1} aria-controls={id} aria-label={`Next: ${label}`}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
};

export default SnapRail;
