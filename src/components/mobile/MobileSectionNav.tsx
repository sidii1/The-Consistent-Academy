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
 * "Jump to" links for phones (hidden from md up, where the page has room for its
 * own section index). Once the hero has scrolled away they take the logo's place
 * inside the 56px navbar, left of the menu button, so there is only ever one bar.
 */
export const MobileSectionNav = ({
  sections,
  label = "Sections on this page",
  offset = 72,
  className,
}: MobileSectionNavProps) => {
  const { active, visible, go } = useActiveSection(sections, { offset, showAfter: 0.3 });
  const listRef = useRef<HTMLUListElement>(null);

  // The navbar hides its logo while the links are showing.
  useEffect(() => {
    document.body.dataset.sectionNav = String(visible);
    return () => {
      delete document.body.dataset.sectionNav;
    };
  }, [visible]);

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
        "md:hidden fixed left-0 right-16 top-0 z-50 h-14 transition-opacity duration-200 ease-out [body[data-menu-open=true]_&]:hidden",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
        className,
      )}
      aria-hidden={!visible}
    >
      <ul
        ref={listRef}
        className="relative flex h-full items-center overflow-x-auto px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-24px),transparent)]"
      >
        {sections.map((s, i) => (
          <li key={s.id} className="shrink-0">
            <button
              type="button"
              data-index={i}
              tabIndex={visible ? 0 : -1}
              aria-current={i === active ? "true" : undefined}
              onClick={() => go(i)}
              className={cn(
                "group flex min-h-11 items-center whitespace-nowrap px-1 text-sm font-semibold transition-colors duration-150",
                "focus-visible:outline-none",
                i === active ? "text-neo-accent-deep" : "text-neo-muted hover:text-neo-fg",
              )}
            >
              <span
                className={cn(
                  "rounded-full px-3 py-1.5 group-focus-visible:shadow-neo-focus",
                  i === active && "neo-inset-sm",
                )}
              >
                {s.label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default MobileSectionNav;
