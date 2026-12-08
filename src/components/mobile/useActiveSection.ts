import { useCallback, useEffect, useState } from "react";

export interface PageSection {
  id: string;
  label: string;
}

/**
 * Scroll-spy shared by the desktop SectionNav and the mobile chip bar.
 * Returns the index of the section whose top has passed 35% of the viewport,
 * whether the page has scrolled past `showAfter` viewports, and a `go` helper
 * that scrolls to a section while leaving room for a fixed header (`offset`).
 */
export function useActiveSection(sections: PageSection[], { offset = 0, showAfter = 0.5 } = {}) {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      setVisible(window.scrollY > window.innerHeight * showAfter);
      let current = 0;
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = i;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections, showAfter]);

  const go = useCallback(
    (index: number) => {
      const el = document.getElementById(sections[index]?.id ?? "");
      const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (!el) return window.scrollTo({ top: 0, behavior: smooth });
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: smooth });
      // Move focus for keyboard and screen-reader users without a second scroll.
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    },
    [sections, offset],
  );

  return { active, visible, go };
}
