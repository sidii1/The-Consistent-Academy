import { motion, AnimatePresence } from "framer-motion";
import { reveal } from "@/lib/device";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight, Clock, Wifi } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { AnimatedHeading, AnimatedText } from "@/components/ui/animated-text";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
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
      <main>

      {/* Hero Section */}
      <section className="relative pt-28 max-md:pt-[4.5rem] overflow-hidden">

        <div className="container mx-auto px-4 max-md:px-5 relative z-10">
          <div className="max-w-5xl mx-auto text-center max-md:text-left">
            <motion.h1
              className="text-4xl md:text-6xl font-bold mb-6 max-md:mb-1.5 max-md:text-[1.625rem] max-md:leading-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <span className="text-foreground">Programs for </span>
              <span className="text-gradient">Every Goal</span>
            </motion.h1>
            <motion.p
              className="text-xl max-md:text-[0.95rem] max-md:leading-normal text-muted-foreground"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Choose from our carefully designed courses, each tailored to help you achieve specific English milestones.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Audience toggle */}
      <section className="pb-2 pt-7 max-md:pb-0 max-md:pt-3">
        <div className="container mx-auto px-4 max-md:px-5 flex items-center justify-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => setAudience("professional")}
            className={cn(
              "min-h-11 px-1 md:px-0 text-[0.95rem] md:text-xl font-bold transition-colors duration-300",
              audience === "professional" ? "text-primary-dark" : "text-neo-muted hover:text-neo-fg",
            )}
          >
            Professional<span className="max-md:hidden"> Courses</span>
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={audience === "kids"}
            aria-label="Switch between professional and kids courses"
            onClick={() => setAudience((a) => (a === "kids" ? "professional" : "kids"))}
            className="skeu-switch"
          >
            <span className="skeu-indicator left" />
            <span className="skeu-indicator right" />
            <span className="skeu-button" />
          </button>
          <button
            type="button"
            onClick={() => setAudience("kids")}
            className={cn(
              "min-h-11 px-1 md:px-0 text-[0.95rem] md:text-xl font-bold transition-colors duration-300",
              audience === "kids" ? "text-primary-dark" : "text-neo-muted hover:text-neo-fg",
            )}
          >
            Kids<span className="max-md:hidden"> Courses</span>
          </button>
        </div>
      </section>

      {/* Phones: compact rows (thumbnail + details in a bottom sheet) instead of the card stack. */}
      <section className="md:hidden pt-3">
        <div className="container mx-auto px-5">
          <CourseFinder audience={audience} />
        </div>
      </section>

      <div className="hidden md:block">
      <AnimatePresence mode="wait">
        {audience === "professional" ? (
          <motion.div
            key="professional"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <SectionWrapper className="!py-6">
              <div className="container mx-auto">
                <CourseCardGrid courses={courses} />
              </div>
            </SectionWrapper>
          </motion.div>
        ) : (
          <motion.div
            key="kids"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <SectionWrapper className="!py-6">
              <div className="container mx-auto">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {kidsCourses.map((course, index) => {
        const coursePrice = KIDS_COURSE_PRICE_OVERRIDES[course.id] ?? KIDS_COURSE_PRICE;
        return (
          <NeumorphicCard
            key={index}
            delay={0.05 * index}
            className="p-4 max-sm:p-4 flex flex-col"
          >
            {/* Image, recessed. Card 32px − p-4 16px → frame 16px, so the corners stay concentric. */}
            {course.image && (
              <div className="neo-frame neo-inset [--frame-r:16px] [--frame-pad:6px] mb-4 shrink-0">
                <img
                  src={course.image}
                  alt={course.title}
                  loading="lazy"
                  decoding="async"
                  className="block w-full h-40 object-cover"
                />
              </div>
            )}

            <div className="px-2 flex-1 flex flex-col">

            {/* Title + price */}
            <div className="flex items-start justify-between gap-3 mb-2 shrink-0">
              <h3 className="text-lg font-semibold text-foreground leading-snug">
                {course.title}
              </h3>
              <span className="text-primary font-semibold text-sm whitespace-nowrap mt-0.5">
                {formatINR(coursePrice)}
              </span>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground mb-3 shrink-0">
              {course.description}
            </p>

            {/* Meta pills */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-3 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} />
                {course.duration}
              </span>
              <span className="inline-flex items-center gap-1.5 neo-inset rounded-full px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
                <Wifi size={12} />
                Online
              </span>
            </div>

            {/* Actions: Details opens the course page in a new tab; Enroll stays on this page. */}
            <div className="mt-auto pt-1 flex flex-col gap-3">
              <a
                href={`/courses/${course.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group neo-surface-sm rounded-neo-btn min-h-11 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-neo-fg transition-[box-shadow,transform] duration-200 hover:-translate-y-px active:shadow-neo-inset-sm active:translate-y-0.5 focus-visible:outline-none focus-visible:shadow-neo-focus"
              >
                Details
                <span className="sr-only"> about {course.title} (opens in a new tab)</span>
                <ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
              </a>
              <NeumorphicButton variant="secondary" className="w-full px-4 whitespace-nowrap" onClick={() => setPayCourse(course.id)}>
                Enroll Now · {formatINR(coursePrice)}
                <ArrowRight size={16} aria-hidden="true" />
              </NeumorphicButton>
            </div>
            </div>
          </NeumorphicCard>
        );
      })}
    </div>
              </div>
            </SectionWrapper>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
</main>

      <FAQ items={GENERAL_FAQS} />

      {/* CTA Section */}
      <SectionWrapper className="bg-secondary/30 max-md:py-7">
        <div className="container mx-auto">
          <div className="max-w-3xl mx-auto text-center max-md:text-left">
            <AnimatedHeading className="max-md:text-xl">
              <span className="text-foreground">Not Sure Which </span>
              <span className="text-gradient">Course to Choose?</span>
            </AnimatedHeading>
            <AnimatedText className="text-muted-foreground text-lg mt-6 mb-8 max-md:mt-1.5 max-md:mb-4 max-md:text-[0.95rem] max-md:leading-normal" delay={0.1}>
              Book a free consultation with our course advisors who can help you identify 
              the best program based on your goals and current English proficiency.
            </AnimatedText>
            <motion.div
              {...reveal({
                initial: { opacity: 0, y: 20 },
                whileInView: { opacity: 1, y: 0 },
                viewport: { once: true },
                transition: { delay: 0.2 },
              })}
            >
              <NeumorphicButton to="/contact" variant="primary" size="lg">
                Book Free Consultation
                <ArrowRight size={18} aria-hidden="true" />
              </NeumorphicButton>
            </motion.div>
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
