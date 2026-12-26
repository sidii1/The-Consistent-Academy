import { useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { BottomSheet } from "@/components/mobile";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { PaymentModal } from "@/components/payments/PaymentModal";
import { courses, kidsCourses } from "@/data/courses";
import { KIDS_COURSE_PRICE, KIDS_COURSE_PRICE_OVERRIDES, formatINR, getProduct } from "@/shared/pricing";

export type CourseAudience = "professional" | "kids";

/** One shape for professional and kids courses, so the list can show both. */
interface FinderCourse {
  slug: string;
  title: string;
  description: string;
  duration: string;
  modules?: number;
  price?: number;
  /** PaymentModal product id (pricing.ts); same id the cards enrol with. */
  productId?: string;
  image: string;
  highlights?: string[];
  /** Compact outline for the sheet: module titles (+ hours) or kids' topics. */
  outline: { title: string; detail?: string }[];
  outlineLabel: string;
}

const PROFESSIONAL: FinderCourse[] = courses
  .filter((c) => c.slug)
  .map((c) => ({
    slug: c.slug!,
    title: c.title,
    description: c.description,
    duration: c.hours,
    modules: c.modules,
    price: c.productId ? getProduct(c.productId)?.price : undefined,
    productId: c.productId,
    image: c.image,
    highlights: c.highlights,
    outline: c.moduleDetails.map((m) => ({ title: m.title, detail: m.duration })),
    outlineLabel: "Course modules",
  }));

const KIDS: FinderCourse[] = kidsCourses.map((k) => ({
  slug: k.slug,
  title: k.title,
  description: k.description,
  duration: k.duration,
  price: KIDS_COURSE_PRICE_OVERRIDES[k.id] ?? KIDS_COURSE_PRICE,
  productId: k.id,
  image: k.image,
  highlights: k.features,
  // Rich features read "Heading: detail"; the heading alone keeps the list short.
  outline: k.features.map((f) => ({ title: f.includes(": ") ? f.split(": ")[0] : f })),
  outlineLabel: "What you'll learn",
}));

/** "20 Hours · 4 modules", each fact in its own text role. */
const CourseMeta = ({ course: { duration, modules } }: { course: FinderCourse }) => (
  <>
    <span className="font-medium text-tone-when">{duration}</span>
    {modules ? (
      <>
        {" · "}
        <span className="font-medium text-tone-learn">{modules} modules</span>
      </>
    ) : null}
  </>
);

interface CourseFinderProps {
  audience: CourseAudience;
  className?: string;
}

/**
 * Phone course list: compact rows with a thumbnail; each row opens a bottom
 * sheet with the outline and the same enrol action the desktop cards use.
 */
export const CourseFinder = ({ audience, className }: CourseFinderProps) => {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [payCourse, setPayCourse] = useState<FinderCourse | null>(null);

  const results = audience === "kids" ? KIDS : PROFESSIONAL;

  const enroll = (c: FinderCourse) => {
    setOpenSlug(null);
    setPayCourse(c);
  };

  return (
    <div className={className}>
      <ul className="space-y-2.5" aria-label={audience === "kids" ? "Kids courses" : "Professional courses"}>
        {results.map((c) => {
          return (
            <li key={c.slug}>
              <BottomSheet
                open={openSlug === c.slug}
                onOpenChange={(o) => setOpenSlug(o ? c.slug : null)}
                trigger={
                  <button
                    type="button"
                    data-course-row={c.slug}
                    className={cn(
                      "flex min-h-16 w-full items-center gap-3 rounded-neo-btn neo-surface-sm py-2.5 pl-2.5 pr-4 text-left",
                      "transition-shadow duration-150 active:shadow-neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus",
                    )}
                  >
                    {c.image && (
                      <img
                        src={c.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        // Concentric with the row: rounded-neo-btn (16px) minus its 10px padding.
                        className="h-14 w-14 shrink-0 rounded-[6px] object-cover"
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold leading-snug text-tone-ink">{c.title}</span>
                      <span className="mt-1 flex flex-wrap gap-x-2 text-sm text-neo-muted">
                        <span><CourseMeta course={c} /></span>
                        {c.price !== undefined && (
                          <span className="font-semibold text-tone-price">{formatINR(c.price)}</span>
                        )}
                      </span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-neo-muted" aria-hidden="true" />
                  </button>
                }
                title={c.title}
                subtitle={<CourseMeta course={c} />}
                footer={
                  <>
                    {c.productId && (
                      <NeumorphicButton className="w-full rounded-neo-btn" onClick={() => enroll(c)}>
                        Enroll Now{c.price !== undefined ? ` · ${formatINR(c.price)}` : ""}
                        <ArrowRight size={18} aria-hidden="true" />
                      </NeumorphicButton>
                    )}
                    <NeumorphicButton variant="secondary" to={`/courses/${c.slug}`} className="w-full">
                      Full course page
                    </NeumorphicButton>
                  </>
                }
              >
                {c.image && (
                  // Uncropped: natural aspect ratio, capped in height so the outline stays in view.
                  <img
                    src={c.image}
                    alt=""
                    decoding="async"
                    className="mx-auto mb-4 block h-auto max-h-36 w-auto max-w-full rounded-neo-inner"
                  />
                )}
                <p className="leading-relaxed text-neo-fg">{c.description}</p>
                {c.outline.length > 0 && (
                  <>
                    <h3 className="mt-5 mb-2 text-sm font-semibold text-tone-ink">{c.outlineLabel}</h3>
                    <ol className="space-y-2">
                      {c.outline.map((m) => (
                        <li
                          key={m.title}
                          className="flex items-baseline justify-between gap-3 rounded-neo-inner neo-inset-sm px-3 py-2 text-sm"
                        >
                          <span className="text-neo-fg">{m.title}</span>
                          {m.detail && <span className="shrink-0 text-xs font-medium text-tone-when">{m.detail}</span>}
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </BottomSheet>
            </li>
          );
        })}
      </ul>

      <PaymentModal
        open={payCourse !== null}
        onOpenChange={(o) => !o && setPayCourse(null)}
        productId={payCourse?.productId ?? ""}
        image={payCourse?.image}
        duration={payCourse?.duration}
        highlights={payCourse?.highlights}
      />
    </div>
  );
};

export default CourseFinder;
