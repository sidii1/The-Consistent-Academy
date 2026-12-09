import type { CSSProperties } from "react";
import { useActiveSection } from "@/components/mobile/useActiveSection";
import { cn } from "@/lib/utils";

export interface NavSection {
  id: string;
  label: string;
}

interface SectionNavProps {
  sections: NavSection[];
  accentColor: string;
  textColor: string;
  markerColor: string;
  /** Background of the hover label pill (the page surface colour). */
  surfaceColor?: string;
  /** Pixels reserved at the top (e.g. fixed navbar) when scrolling to a section. */
  offset?: number;
  /** Fade in once the page has scrolled past this fraction of the viewport height. */
  showAfter?: number;
}

/**
 * Fixed, minimal section index for wide screens (2xl+, where the 1400px container
 * leaves a ≥100px gutter). At rest it is a column of short ticks, ~20px wide, that
 * sits inside that gutter; the active tick is longer and in the accent colour.
 * Labels appear only while the index is hovered or focused (all of them), and the
 * active label also shows at rest on very wide screens (≥1800px) where it fits
 * in the gutter without touching the content.
 */
export const SectionNav = ({
  sections,
  accentColor,
  textColor,
  markerColor,
  surfaceColor = "#E0E5EC",
  offset = 0,
  showAfter = 0.5,
}: SectionNavProps) => {
  const { active, visible, go } = useActiveSection(sections, { offset, showAfter });

  return (
    <nav
      aria-label="Page sections"
      className={cn(
        "group/nav hidden 2xl:block fixed left-8 top-1/2 -translate-y-1/2 z-40 transition-opacity duration-500 motion-reduce:transition-none",
        visible ? "opacity-100" : "opacity-0 pointer-events-none",
      )}
      style={{ "--sn-accent": accentColor, "--sn-text": textColor, "--sn-marker": markerColor, "--sn-bg": surfaceColor } as CSSProperties}
    >
      <ul className="flex flex-col gap-1">
        {sections.map((s, i) => {
          const isActive = i === active;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={isActive ? "location" : undefined}
                className="group/item relative flex h-7 items-center rounded-full pr-2 focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-[3px] rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none",
                    isActive
                      ? "w-6 bg-[var(--sn-accent)]"
                      : "w-3 bg-[var(--sn-marker)] group-hover/item:w-5 group-focus-visible/item:w-5",
                  )}
                />
                <span
                  className={cn(
                    "pointer-events-none absolute left-9 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    "bg-[var(--sn-bg)] shadow-[0_4px_12px_rgba(20,16,40,0.18)] transition-[opacity,transform] duration-200 motion-reduce:transition-none",
                    isActive ? "text-[var(--sn-accent)]" : "text-[var(--sn-text)]",
                    // Hidden at rest; revealed while the index is hovered or a tick is focused.
                    "opacity-0 -translate-x-1 group-hover/nav:opacity-100 group-hover/nav:translate-x-0 group-focus-within/nav:opacity-100 group-focus-within/nav:translate-x-0",
                    // The active label may stay visible where the gutter is wide enough.
                    isActive && "min-[1800px]:opacity-100 min-[1800px]:translate-x-0",
                  )}
                >
                  {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default SectionNav;
