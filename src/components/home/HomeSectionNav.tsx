import SectionNav from "@/components/SectionNav";
import { MobileSectionNav } from "@/components/mobile";

export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "courses", label: "Courses" },
  { id: "founder", label: "Founder" },
  { id: "books", label: "Books" },
  { id: "visionaries", label: "Visionaries" },
  { id: "experts", label: "Experts" },
  { id: "gallery", label: "Gallery" },
  { id: "testimonials", label: "Testimonials" },
];

/** Phones: same list as the desktop rail, minus "Home" (the navbar logo does that). */
const MOBILE_SECTIONS = SECTIONS.filter((s) => s.id !== "home");

export const HomeSectionNav = () => (
  <SectionNav sections={SECTIONS} offset={40} accentColor="#9C37FC" textColor="#6B7280" markerColor="#A3B1C6" />
);

export const HomeMobileSectionNav = () => (
  <MobileSectionNav sections={MOBILE_SECTIONS} />
);

export default HomeSectionNav;
