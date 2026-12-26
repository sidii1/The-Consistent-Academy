import { cn } from "@/lib/utils";
import type { LeadershipStyle } from "@/lib/tests/leadershipTestData";

const mainPhoto = (style: LeadershipStyle) => (style === "laissezFaire" ? "laissez" : style);

/** Where to hold a photo when its edges are cropped; the rest stay centred. */
const FOCUS: Record<string, string> = {
  laissez: "10% 50%",
  "laissezFaire-3": "75% 50%",
  servant: "10% 50%",
  transactional: "80% 50%",
  transformational: "70% 50%",
  visionary: "60% 50%",
};

/** Drawings on white that lose a head or their lettering when cropped: shown whole on a white tile. */
const WHOLE = new Set(["autocratic", "bureaucratic"]);

/**
 * The three photos of a leadership style. "feature" is one large photo beside two stacked ones,
 * "row" is three equal ones. Set the height with `className`.
 */
export const StylePhotos = ({
  style,
  layout,
  className,
}: {
  style: LeadershipStyle;
  layout: "feature" | "row";
  className?: string;
}) => (
  <div className={cn("grid gap-2.5", layout === "feature" ? "grid-cols-[2fr_1fr] grid-rows-2" : "grid-cols-3", className)}>
    {[mainPhoto(style), `${style}-2`, `${style}-3`].map((name, i) => (
      <img
        key={name}
        src={`/leadership/${name}.webp`}
        alt=""
        style={{ objectPosition: FOCUS[name] }}
        className={cn("h-full min-h-0 w-full rounded-neo-btn", WHOLE.has(name) ? "bg-white object-contain" : "object-cover", layout === "feature" && i === 0 && "row-span-2")}
      />
    ))}
  </div>
);
