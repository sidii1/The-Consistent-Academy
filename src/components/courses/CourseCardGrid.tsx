import { useState } from "react";
import { CourseCard } from "@/components/courses/CourseCard";
import { PaymentModal } from "@/components/payments/PaymentModal";
import type { Course } from "@/types/course";
import { getProduct, formatINR } from "@/shared/pricing";

/** Price shown to the user always comes from src/shared/pricing.ts (what is actually charged). */
const priceOf = (course: Course) => {
  const product = course.productId ? getProduct(course.productId) : undefined;
  return product ? formatINR(product.price) : `₹ ${course.price}`;
};

/** Desktop grid of professional course cards: every course at once, four across on wide screens. */
export function CourseCardGrid({ courses }: { courses: Course[] }) {
  const [payId, setPayId] = useState<string | null>(null);
  const payCourse = payId ? courses.find((c) => c.productId === payId) : undefined;

  return (
    <>
      <div className="grid gap-x-5 gap-y-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {courses.map((course) => (
          <CourseCard
            key={course.title}
            title={course.title}
            description={course.description}
            image={course.image}
            price={priceOf(course)}
            duration={course.hours}
            modules={course.modules}
            slug={course.slug}
            onEnroll={course.productId ? () => setPayId(course.productId ?? null) : undefined}
          />
        ))}
      </div>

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
