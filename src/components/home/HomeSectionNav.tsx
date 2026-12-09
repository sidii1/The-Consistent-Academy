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
  <SectionNav sections={SECTIONS} accentColor="#9C37FC" textColor="#6B7280" markerColor="#A3B1C6" />
);

/** Phones: sits under the fixed navbar card (its bottom edge is ~88px from the top). */
export const HomeMobileSectionNav = () => (
  <MobileSectionNav sections={MOBILE_SECTIONS} className="top-24" offset={168} />
);

export default HomeSectionNav;
