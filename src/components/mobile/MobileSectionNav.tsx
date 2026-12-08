import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useActiveSection, type PageSection } from "./useActiveSection";

interface MobileSectionNavProps {
  sections: PageSection[];
  /** Accessible name, e.g. "Sections on this page". */
  label?: string;
  /** Room left for the fixed navbar when jumping. */
  offset?: number;
  className?: string;
}

/**
 * Sticky "jump to" chip bar for phones (hidden from md up, where the page has
 * room for its own section index). Appears once the hero has scrolled away.
 */
export const MobileSectionNav = ({
  sections,
  label = "Sections on this page",
  offset = 168,
  className,
}: MobileSectionNavProps) => {
  const { active, visible, go } = useActiveSection(sections, { offset, showAfter: 0.8 });
  const listRef = useRef<HTMLUListElement>(null);

  // Keep the active chip in view as the reader scrolls.
  useEffect(() => {
    const chip = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    const list = listRef.current;
    if (!chip || !list) return;
    const left = chip.offsetLeft - (list.clientWidth - chip.clientWidth) / 2;
    list.scrollTo({ left, behavior: "auto" });
  }, [active]);

  return (
    <nav
      aria-label={label}
      className={cn(
        "md:hidden fixed inset-x-0 top-24 z-30 px-4 transition-[opacity,transform] duration-200 ease-out",
        visible ? "opacity-100 translate-y-0" : "pointer-events-none -translate-y-2 opacity-0",
        className,
      )}
      aria-hidden={!visible}
    >
      <ul
        ref={listRef}
        className="flex gap-2 overflow-x-auto rounded-neo-btn neo-surface-sm bg-neo-base/95 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x"
      >
        {sections.map((s, i) => (
          <li key={s.id} className="snap-start shrink-0">
            <button
              type="button"
              data-index={i}
              tabIndex={visible ? 0 : -1}
              aria-current={i === active ? "true" : undefined}
              onClick={() => go(i)}
              className={cn(
                "min-h-11 whitespace-nowrap rounded-neo-inner px-4 text-sm font-semibold transition-colors duration-150",
                "focus-visible:outline-none focus-visible:shadow-neo-focus",
                i === active ? "neo-inset-sm text-neo-accent-deep" : "text-neo-muted hover:text-neo-fg",
              )}
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default MobileSectionNav;
