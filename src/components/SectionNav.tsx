import { useActiveSection } from "@/components/mobile/useActiveSection";
import LineSidebar from "@/components/ui/LineSidebar";

export interface NavSection {
  id: string;
  label: string;
}

interface SectionNavProps {
  sections: NavSection[];
  accentColor: string;
  textColor: string;
  markerColor: string;
  /** Pixels reserved at the top (e.g. fixed navbar) when scrolling to a section. */
  offset?: number;
  /** Fade in once the page has scrolled past this fraction of the viewport height. */
  showAfter?: number;
}

/** Fixed, LineSidebar-based section index. Wide screens only (2xl+). */
export const SectionNav = ({
  sections,
  accentColor,
  textColor,
  markerColor,
  offset = 0,
  showAfter = 0.5,
}: SectionNavProps) => {
  const { active, visible, go } = useActiveSection(sections, { offset, showAfter });

  return (
    <div
      className={`hidden 2xl:block fixed left-6 top-1/2 -translate-y-1/2 z-40 transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <LineSidebar
        items={sections.map((s) => s.label)}
        accentColor={accentColor}
        textColor={textColor}
        markerColor={markerColor}
        proximityRadius={40}
        maxShift={12}
        falloff="linear"
        markerLength={18}
        tickScale={0.5}
        itemGap={22}
        fontSize={0.9}
        smoothing={100}
        activeIndex={active}
        onItemClick={go}
      />
    </div>
  );
};

export default SectionNav;
