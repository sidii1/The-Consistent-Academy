import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface ScorePoint {
  id: string;
  percentage: number;
  /** Shown in the tooltip, e.g. "26 Dec 2026, 4:10 pm". */
  when: string;
  /** Shown under the first and last point. */
  shortDate: string;
}

const HEIGHT = 168;
const PAD = { top: 24, right: 22, bottom: 24, left: 40 };
const TICKS = [0, 50, 100];

/**
 * Scores of one test, oldest first, evenly spaced by attempt. Point, tap or use the arrow keys to read a
 * score; every value is also in the attempts list below it.
 */
export const ScoreChart = ({ points, label }: { points: ScorePoint[]; label: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  // Drawn at its real width, so text and dots keep their size on every screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const last = points.length - 1;
  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const x = (i: number) => PAD.left + (last > 0 ? (i / last) * plotWidth : plotWidth / 2);
  const y = (percentage: number) => PAD.top + (1 - percentage / 100) * (HEIGHT - PAD.top - PAD.bottom);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.percentage)}`).join("");
  const shown = active !== null ? points[active] : undefined;

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const at = e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.left;
    const i = plotWidth > 0 ? Math.round((at / plotWidth) * last) : 0;
    setActive(Math.min(last, Math.max(0, i)));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const from = active ?? last;
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(Math.min(last, Math.max(0, to)));
  };

  return (
    <div
      ref={box}
      role="group"
      tabIndex={0}
      aria-label={`${label}, ${points.length} attempts, from ${points[0].percentage}% to ${points[last].percentage}%. Use the arrow keys to read each score.`}
      className="relative touch-pan-y select-none rounded-neo-btn focus-visible:shadow-neo-focus focus-visible:outline-none"
      style={{ height: HEIGHT }}
      onPointerDown={pick}
      onPointerMove={pick}
      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      onFocus={() => setActive((i) => i ?? last)}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} aria-hidden="true" className="block">
          {TICKS.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="stroke-neo-fg/15" />
              <text x={PAD.left - 8} y={y(t)} dy="0.35em" textAnchor="end" className="fill-neo-muted text-xs tabular-nums">
                {t}%
              </text>
            </g>
          ))}
          {([[0, "start"], [last, "end"]] as const).map(([i, anchor]) => (
            <text key={anchor} x={i === 0 ? PAD.left - 5 : x(i) + 5} y={HEIGHT - 5} textAnchor={anchor} className="fill-neo-muted text-xs">
              {points[i].shortDate}
            </text>
          ))}
          {active !== null && (
            <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="stroke-neo-fg/40" />
          )}
          <path d={path} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-primary-dark" />
          {points.map((p, i) => (
            <circle
              key={p.id}
              cx={x(i)}
              cy={y(p.percentage)}
              r={i === active ? 6 : 4.5}
              strokeWidth={2}
              className="fill-primary-dark stroke-neo-base"
            />
          ))}
          {active === null && (
            <text x={x(last)} y={y(points[last].percentage) - 11} textAnchor="middle" className="fill-neo-fg text-[0.8125rem] font-semibold">
              {points[last].percentage}%
            </text>
          )}
        </svg>
      )}

      <div aria-live="polite">
        {shown && active !== null && (
          <p
            className={cn(
              "pointer-events-none absolute top-0 whitespace-nowrap rounded-neo-inner bg-neo-base px-3 py-1.5 text-[0.8125rem] text-neo-muted shadow-neo-flat-sm",
              // Beside the crosshair, on the side with more room, so it never covers its own point.
              x(active) > width / 2 ? "-translate-x-full" : "",
            )}
            style={{ left: x(active) + (x(active) > width / 2 ? -12 : 12) }}
          >
            <span className="font-semibold text-neo-fg">{shown.percentage}%</span> on {shown.when}
          </p>
        )}
      </div>
    </div>
  );
};
