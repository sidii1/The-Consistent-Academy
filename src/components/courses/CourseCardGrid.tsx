import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, BookOpen, ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { LITE_MOTION } from "@/lib/device";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { PaymentModal } from "@/components/payments/PaymentModal";
import type { Course } from "@/types/course";
import { getProduct, formatINR } from "../../../shared/pricing";

interface CourseCardGridProps {
  courses: Course[];
  /** How many cards are visible before "View all" is pressed. */
  initialVisible?: number;
}

/** Price shown to the user always comes from shared/pricing.ts (what is actually charged). */
const priceOf = (course: Course) => {
  const product = course.productId ? getProduct(course.productId) : undefined;
  return product ? formatINR(product.price) : `₹ ${course.price}`;
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

/** Desktop grid of professional course cards. "Details" opens the course page in a new tab. */
export function CourseCardGrid({ courses, initialVisible = 6 }: CourseCardGridProps) {
  const [showAll, setShowAll] = useState(false);
  const [payId, setPayId] = useState<string | null>(null);

  const hasMore = courses.length > initialVisible;
  const visibleCourses = showAll ? courses : courses.slice(0, initialVisible);
  const payCourse = payId ? courses.find((c) => c.productId === payId) : undefined;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
        {visibleCourses.map((course, index) => (
          <motion.div
            key={course.title}
            variants={itemVariants}
            // Each card animates itself so cards that mount later, via "View all", reveal too.
            initial={LITE_MOTION ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4, delay: (index % 6) * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <article className="rounded-neo-card p-4 h-full flex flex-col neo-surface">
              {/* Image, recessed into the surface. Card 32px − p-4 16px → frame 16px. */}
              <div className="neo-frame neo-inset [--frame-r:16px] [--frame-pad:6px]">
                <img
                  src={course.image}
                  alt={course.title}
                  loading="lazy"
                  decoding="async"
                  className="block h-44 w-full object-cover"
                />
              </div>

              {/* Content */}
              <div className="pt-4 px-1 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <span className="neo-inset-sm rounded-full inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-primary-dark">
                    <Clock size={12} aria-hidden="true" />
                    {course.hours}
                  </span>
                  <span className="neo-inset-sm rounded-full inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-primary-dark">
                    <BookOpen size={12} aria-hidden="true" />
                    {course.modules} Modules
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-neo-fg leading-snug line-clamp-2">{course.title}</h3>
                  <span className="text-sm font-bold text-primary-dark whitespace-nowrap mt-0.5">
                    {priceOf(course)}
                  </span>
                </div>

                <p className="text-sm text-neo-muted line-clamp-2 mb-4">{course.description}</p>

                {/* Actions */}
                <div className="mt-auto flex items-center gap-3">
                  {course.slug && (
                    <a
                      href={`/courses/${course.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "group neo-surface-sm rounded-neo-btn flex-1 min-h-11 inline-flex items-center justify-center gap-1.5",
                        "text-sm font-semibold text-neo-fg transition-[box-shadow,transform] duration-200",
                        "hover:-translate-y-px active:shadow-neo-inset-sm active:translate-y-0.5",
                        "focus-visible:outline-none focus-visible:shadow-neo-focus",
                      )}
                    >
                      Details
                      <span className="sr-only"> about {course.title} (opens in a new tab)</span>
                      <ArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
                      />
                    </a>
                  )}
                  {course.productId && (
                    <NeumorphicButton
                      size="sm"
                      className="rounded-neo-btn flex-1 min-h-11 px-4"
                      onClick={() => setPayId(course.productId ?? null)}
                    >
                      Enroll Now
                    </NeumorphicButton>
                  )}
                </div>
              </div>
            </article>
          </motion.div>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-10">
          <NeumorphicButton variant="secondary" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show less" : `View all ${courses.length} courses`}
            <motion.span animate={{ rotate: showAll ? 180 : 0 }} transition={{ duration: 0.25 }} className="flex">
              <ChevronDown size={16} aria-hidden="true" />
            </motion.span>
          </NeumorphicButton>
        </div>
      )}

      <PaymentModal
        open={payId !== null}
        onOpenChange={(o) => !o && setPayId(null)}
        productId={payId ?? ""}
        image={payCourse?.image}
        duration={payCourse?.hours}
        highlights={payCourse?.highlights}
      />
    </>
  );
}

export default CourseCardGrid;
