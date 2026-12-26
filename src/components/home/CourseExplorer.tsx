import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FlowingMenu, type FlowingMenuItem } from "@/components/home/FlowingMenu";
import { courses, kidsCourses } from "@/data/courses";
import { cn } from "@/lib/utils";

interface Row extends FlowingMenuItem {
  /** One line about the course, under the photo. */
  about: string;
}

const FEATURED: { slug: string; name?: string }[] = [
  { slug: "ielts-toefl-pte-celpip-preparation", name: "IELTS | TOEFL | PTE | CELPIP" },
  { slug: "corporate-survival-success-programme" },
  { slug: "interview-preparation-course" },
  { slug: "communication-skill-training" },
];

/** Previews are drawn ~560px wide; these replace catalogue photos too small to stay sharp at that size. */
const LARGE_PHOTO: Record<string, string> = {
  "corporate-survival-success-programme": "/courses/img5.webp",
  "communication-skill-training": "/courses/img14.webp",
};

const rows: Row[] = [
  ...FEATURED.flatMap(({ slug, name }): Row[] => {
    const c = courses.find((x) => x.slug === slug);
    return c ? [{ text: name ?? c.title, link: `/courses/${slug}`, image: LARGE_PHOTO[slug] ?? c.image, about: c.description }] : [];
  }),
  { text: "Courses for Kids", link: "/courses", image: "/courses/grammar.webp", about: kidsCourses.map((k) => k.title).join(", ") },
];

/**
 * md and up: the flowing course menu on the left, and a photo and summary of the row under the
 * pointer (or focus) on the right. The rows are plain links, so nothing depends on hover.
 */
export const CourseExplorer = () => {
  const [active, setActive] = useState(0);
  const current = rows[active];
  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
      <FlowingMenu items={rows} onActive={setActive} />

      <div className="hidden flex-col rounded-xl p-3 neo-surface lg:flex">
        <div className="relative min-h-[18rem] flex-1 overflow-hidden rounded-neo-inner">
          {rows.map((r, i) => (
            <img
              key={r.text}
              src={r.image}
              alt=""
              loading="lazy"
              decoding="async"
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none",
                i === active ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </div>
        <div className="flex items-end justify-between gap-6 px-3 pb-2 pt-4">
          <p className="line-clamp-2 min-h-12 text-base leading-normal text-neo-muted">{current.about}</p>
          <Link
            to={current.link}
            tabIndex={-1}
            aria-hidden="true"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-base font-semibold text-primary-dark"
          >
            View <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseExplorer;
