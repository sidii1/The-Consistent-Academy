import { ClayMain } from "@/components/ui/clay-main";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { AnimatedHeading } from "@/components/ui/animated-text";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseCard } from "@/components/courses/CourseCard";
import { CourseCardGrid } from "@/components/courses/CourseCardGrid";
import { CourseFinder } from "@/components/courses/CourseFinder";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";
import { PaymentModal } from "@/components/payments/PaymentModal";
import { KIDS_COURSE_PRICE, KIDS_COURSE_PRICE_OVERRIDES, formatINR } from "@/shared/pricing";

import { courses, kidsCourses } from "@/data/courses";
import { GENERAL_FAQS } from "@/data/faqs";
import { FAQ } from "@/components/FAQ";
import { courseListJsonLd } from "@/seo/site";


const Courses = () => {
  const [payCourse, setPayCourse] = useState<string | null>(null);
  const [audience, setAudience] = useState<"professional" | "kids">("professional");
  const schema = courseListJsonLd();

  return (
    <div className="min-h-screen bg-neo-base overflow-x-hidden">
      <SEO 
        {...routeSeo("/courses")}
        schema={schema}
      />
      <Navbar />
      <ClayMain>

      {/* md+: title and audience switch share one row (this wrapper is the 1280px container). */}
      <div className="md:mx-auto md:flex md:max-w-[1280px] md:items-end md:justify-between md:gap-8 md:px-4 md:pt-28">
        {/* Hero Section */}
        <section className="relative max-md:pt-[4.5rem] overflow-hidden md:min-w-0">

          <div className="container mx-auto px-4 max-md:px-5 md:max-w-none md:px-0 relative z-10">
            <div className="text-left">
              <AnimatedHeading as="h1" className="mb-2 max-md:mb-1.5">
                <span className="text-foreground">Programs for </span>
                <span className="text-gradient">Every Goal</span>
              </AnimatedHeading>
              <p
                className="text-base md:max-w-[34rem] md:text-pretty max-md:text-[0.95rem] max-md:leading-normal text-muted-foreground"
              >
                Choose from our carefully designed courses, each tailored to help you achieve specific English milestones.
              </p>
            </div>
          </div>
        </section>

        {/* Audience toggle */}
        <section className="max-md:pt-3 md:shrink-0">
          <div className="container mx-auto px-4 max-md:px-5 md:max-w-none md:px-0 flex items-center justify-center gap-3 sm:gap-5 md:gap-3">
            <button
              type="button"
              onClick={() => setAudience("professional")}
              className={cn(
                "min-h-11 px-1 md:px-0 text-[0.95rem] md:text-lg font-bold transition-colors duration-300",
                audience === "professional" ? "text-primary-dark" : "text-neo-muted hover:text-neo-fg",
              )}
            >
              Professional<span className="max-lg:hidden"> Courses</span>
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={audience === "kids"}
              aria-label="Switch between professional and kids courses"
              onClick={() => setAudience((a) => (a === "kids" ? "professional" : "kids"))}
              className="skeu-switch md:![--width:7.5rem]"
            >
              <span className="skeu-indicator left" />
              <span className="skeu-indicator right" />
              <span className="skeu-button" />
            </button>
            <button
              type="button"
              onClick={() => setAudience("kids")}
              className={cn(
                "min-h-11 px-1 md:px-0 text-[0.95rem] md:text-lg font-bold transition-colors duration-300",
                audience === "kids" ? "text-primary-dark" : "text-neo-muted hover:text-neo-fg",
              )}
            >
              Kids<span className="max-lg:hidden"> Courses</span>
            </button>
          </div>
        </section>
      </div>

      {/* Phones: compact rows (thumbnail + details in a bottom sheet) instead of the card stack. */}
      <section className="md:hidden pt-3">
        <div className="container mx-auto px-5">
          <CourseFinder audience={audience} />
        </div>
      </section>

      <div className="hidden md:block">
      
        {audience === "professional" ? (
          <div key="professional">
            <SectionWrapper className="md:pb-6 md:pt-7">
              <CourseCardGrid courses={courses} />
            </SectionWrapper>
          </div>
        ) : (
          <div key="kids">
            <SectionWrapper className="md:pb-6 md:pt-7">
              <div className="grid gap-x-5 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
                {kidsCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    title={course.title}
                    description={course.description}
                    image={course.image}
                    price={formatINR(KIDS_COURSE_PRICE_OVERRIDES[course.id] ?? KIDS_COURSE_PRICE)}
                    duration={course.duration}
                    online
                    slug={course.slug}
                    // Features read "Heading: detail"; the headings alone say what is covered.
                    topics={course.features.map((f) => f.split(": ")[0])}
                    onEnroll={() => setPayCourse(course.id)}
                  />
                ))}
              </div>
            </SectionWrapper>
          </div>
        )}
      
      </div>
</ClayMain>

      <FAQ items={GENERAL_FAQS} />

      {/* CTA Section */}
      <SectionWrapper className="max-md:bg-secondary/30 max-md:py-7 md:pt-0">
        <div className="container mx-auto md:max-w-none md:px-0">
          {/* md+: one slim banner, text left and button right. */}
          <div className="text-left md:flex md:items-center md:justify-between md:gap-10 md:rounded-xl md:px-8 md:py-6 md:neo-surface">
            <div>
              <AnimatedHeading className="max-md:text-xl md:text-2xl lg:text-[1.75rem]">
                <span className="text-foreground">Not Sure Which </span>
                <span className="text-gradient">Course to Choose?</span>
              </AnimatedHeading>
              <p className="text-muted-foreground text-base mt-1.5 md:max-w-[38rem] max-md:mb-4 max-md:text-[0.95rem] max-md:leading-normal">
                Book a free consultation with our course advisors who can help you identify 
                the best program based on your goals and current English proficiency.
              </p>
            </div>
            <div
              className="md:shrink-0"
            >
              <NeumorphicButton to="/contact" variant="primary" size="lg" className="md:px-8 md:text-base">
                Book Free Consultation
                <ArrowRight size={18} aria-hidden="true" />
              </NeumorphicButton>
            </div>
          </div>
        </div>
      </SectionWrapper>

      <Footer />

      <PaymentModal
        open={payCourse !== null}
        onOpenChange={(o) => !o && setPayCourse(null)}
        productId={payCourse ?? "kid-mun"}
        image={kidsCourses.find((c) => c.id === payCourse)?.image}
        duration={kidsCourses.find((c) => c.id === payCourse)?.duration}
        highlights={kidsCourses.find((c) => c.id === payCourse)?.features}
      />
    </div>
  );
};

export default Courses;
