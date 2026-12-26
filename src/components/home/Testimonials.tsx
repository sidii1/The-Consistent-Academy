import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatedHeading } from "@/components/ui/animated-text";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { IS_TOUCH, PREFERS_REDUCED_MOTION } from "@/lib/device";

const testimonials = [
  {
    name: "Ninoshka",
    role: "Veterinary Professional",
    course: "IELTS Preparation",
    rating: 5,
    text: "With consistent guidance and focused practice, I cleared my IELTS in my first attempt with an overall band score of 7.5. Today, I am in Canada, pursuing my goals with confidence and pride."
  },
  {
    name: "Sucharita",
    role: "Aspiring International Student",
    course: "IELTS Preparation",
    rating: 5,
    text: "I cleared my IELTS in my first attempt with an overall band score of 7. Choosing the right guidance helped me move one step closer to building my life abroad."
  },
  {
    name: "Deepak S.",
    role: "Grade 12 Student",
    course: "IELTS Preparation",
    rating: 5,
    text: "I cleared my IELTS with a band score of 6.5, which was exactly what my university required. This achievement helped me continue my education in Australia and make my family proud."
  },
  {
    name: "Atharv",
    role: "Mechanical Engineering Student",
    course: "IELTS Preparation",
    rating: 5,
    text: "Scoring a 6.5 band in IELTS helped me achieve my dream of studying in Germany. The preparation was structured, practical, and constantly motivating."
  },
  {
    name: "Shreya",
    role: "Literature Student",
    course: "IELTS Preparation",
    rating: 5,
    text: "I cleared my IELTS with a 6.5 band and secured admission to my dream university in Germany and the UK. The guidance throughout the process made everything clearer and easier."
  },
  {
    name: "Amol D.",
    role: "Working Professional",
    course: "IELTS Preparation",
    rating: 5,
    text: "With consistent practice and focused mentoring, I achieved the score required for higher studies in Germany. This journey taught me discipline and confidence."
  },
  {
    name: "Neha O.",
    role: "Working Professional",
    course: "IELTS Preparation",
    rating: 5,
    text: "I achieved a strong band score of 7 through consistency and the right mentorship. Managing work and preparation was challenging, but the support made it possible."
  },
  {
    name: "Monika",
    role: "Canada PR Applicant",
    course: "IELTS Preparation",
    rating: 5,
    text: "Clearing my IELTS with a 6.5 band helped me successfully apply for Canada PR. This success has helped me give my daughter a better life in Canada."
  },
  {
    name: "IT Aspirant",
    role: "IT Enthusiast",
    course: "IELTS Preparation",
    rating: 5,
    text: "With proper guidance, I cleared my IELTS and moved to Germany for higher studies. Things are going well for me here, and I’m grateful for the support I received."
  },
  {
    name: "Sudhanshu",
    role: "Aspiring International Student",
    course: "IELTS Preparation",
    rating: 5,
    text: "I managed to score 6.5 in IELTS through consistency and regular practice. This achievement helped me move closer to my goal of studying in Germany."
  }
];


const PER_PAGE = 3;

const Testimonials = () => {
  const [current, setCurrent] = useState(0);
  // Auto-advance pauses while the pointer is over the slider or focus is inside it,
  // and never runs for people who asked the OS to reduce motion.
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const paused = hovered || focusWithin;

  /* ---------- Auto Slide ---------- */
  useEffect(() => {
    if (PREFERS_REDUCED_MOTION || paused) return;
    const t = setTimeout(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearTimeout(t);
  }, [current, paused]);

  const next = () => {
    setCurrent((prev) => (prev + 1) % testimonials.length);
  };

  const prev = () => {
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  /* md+: three at a time. The last page starts early so it is never half empty. */
  const [page, setPage] = useState(0);
  const pages = Math.ceil(testimonials.length / PER_PAGE);
  const turnPage = (step: number) => setPage((p) => (p + step + pages) % pages);
  const first = Math.min(page * PER_PAGE, testimonials.length - PER_PAGE);

  /* ---------------- JSX ---------------- */

  return (
    <section id="testimonials" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-accent/5 to-primary/10" />

      <SectionWrapper className="relative z-10">
        <div className="container mx-auto">

          {/* HEADER */}
          <div className="mb-6 flex items-end justify-between max-md:mb-4">
            <AnimatedHeading>
              Stories of <span className="text-gradient">Success</span>
            </AnimatedHeading>
            {/* md+: three stories per page */}
            <div className="flex items-center gap-3 max-md:hidden">
              <NeumorphicButton variant="secondary" className="!px-4" onClick={() => turnPage(-1)} aria-label="Previous stories">
                <ChevronLeft aria-hidden="true" />
              </NeumorphicButton>
              <p className="min-w-14 text-center text-sm font-semibold tabular-nums text-neo-muted" aria-live="polite">
                {page + 1} / {pages}
              </p>
              <NeumorphicButton variant="secondary" className="!px-4" onClick={() => turnPage(1)} aria-label="Next stories">
                <ChevronRight aria-hidden="true" />
              </NeumorphicButton>
            </div>
          </div>

          <ul className="grid grid-cols-3 gap-5 max-md:hidden">
            {testimonials.slice(first, first + PER_PAGE).map((t) => (
              <li key={t.name} className="flex flex-col rounded-xl p-6 neo-surface">
                <span className="flex gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={16} className="fill-yellow-500 text-yellow-500" />
                  ))}
                </span>
                <blockquote className="mb-5 mt-3 text-[1.0625rem] leading-relaxed text-neo-fg">"{t.text}"</blockquote>
                <p className="mt-auto font-bold text-tone-ink">{t.name}</p>
                <p className="text-sm text-neo-muted">
                  {t.role}, <span className="font-medium text-tone-learn">{t.course}</span>
                </p>
              </li>
            ))}
          </ul>

          {/* Phones: one at a time */}
          <div
            className="md:hidden"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocusWithin(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
            }}
          >
            {/* The card frame stays put; only its content crossfades. The outgoing content is
                taken out of flow (popLayout) and fades while the next fades in, so the frame is
                never empty or half-transparent mid-transition. */}
            <motion.div
              className="relative rounded-3xl bg-gradient-to-br from-primary/10 via-card to-accent/10 p-8 max-md:grid max-md:rounded-xl max-md:bg-none max-md:bg-neo-base max-md:p-5 shadow-neu max-md:shadow-neo-flat"
              // Touch: swipe left/right to change testimonial.
              {...(IS_TOUCH && {
                drag: "x" as const,
                dragConstraints: { left: 0, right: 0 },
                dragElastic: 0.25,
                dragDirectionLock: true,
                style: { touchAction: "pan-y" },
                onDragEnd: (_: unknown, info: { offset: { x: number } }) => {
                  if (info.offset.x < -60) next();
                  else if (info.offset.x > 60) prev();
                },
              })}
            >
              {/* Phones: every story is laid out invisibly in the same cell, so the card keeps the
                  height of the longest one and the page never jumps when the slide changes. */}
              {testimonials.map((t) => (
                <div key={t.name} aria-hidden="true" className="md:hidden invisible [grid-area:1/1]">
                  <p className="text-[0.95rem] leading-relaxed mb-3">"{t.text}"</p>
                  <p>{t.name}</p>
                  <p className="text-sm">{t.role}</p>
                </div>
              ))}
              <Quote className="max-md:hidden w-10 h-10 text-primary/30 mb-4" aria-hidden="true" />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={current}
                  className="max-md:[grid-area:1/1] max-md:flex max-md:flex-col"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: PREFERS_REDUCED_MOTION ? 0 : 0.35, ease: "easeInOut" }}
                >
                  <p className="text-lg max-md:text-[0.95rem] leading-relaxed mb-1 max-md:mb-3">
                    "{testimonials[current].text}"
                  </p>

                  <div className="flex gap-1 mb-3 max-md:hidden">
                    {Array.from({ length: testimonials[current].rating }).map((_, i) => (
                      <Star key={i} size={16} className="text-yellow-500 fill-yellow-500" />
                    ))}
                  </div>

                  <p className="font-semibold text-lg max-md:text-tone-ink max-md:mt-auto max-md:flex max-md:items-center max-md:justify-between max-md:text-base">
                    {testimonials[current].name}
                    <span className="md:hidden flex gap-0.5" role="img" aria-label={`${testimonials[current].rating} out of 5 stars`}>
                      {Array.from({ length: testimonials[current].rating }).map((_, i) => (
                        <Star key={i} size={14} className="text-yellow-500 fill-yellow-500" />
                      ))}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {testimonials[current].role}
                    <span className="md:hidden">, <span className="font-medium text-tone-learn">{testimonials[current].course}</span></span>
                  </p>
                  <p className="text-sm text-primary max-md:hidden">{testimonials[current].course}</p>
                </motion.div>
              </AnimatePresence>
            </motion.div>

  {/* CONTROLS */}
  <div className="flex flex-wrap justify-center items-center gap-4 mt-6 max-md:mt-3">
    <NeumorphicButton variant="secondary" onClick={prev} className="max-md:px-4 max-md:py-1.5" aria-label="Previous testimonial">
      <ChevronLeft aria-hidden="true" />
    </NeumorphicButton>

    <p className="md:hidden min-w-14 text-center text-sm font-semibold tabular-nums text-neo-muted">
      {current + 1} / {testimonials.length}
    </p>
    <div className="max-md:hidden flex justify-center">
      {testimonials.map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => setCurrent(i)}
          aria-label={`Show testimonial ${i + 1} of ${testimonials.length}`}
          aria-current={i === current ? "true" : undefined}
          className="group flex h-6 min-w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          <span
            aria-hidden="true"
            className={`block h-2 rounded-full transition-all ${
              i === current ? "w-8 bg-primary" : "w-2 bg-primary/30 group-hover:bg-primary/60"
            }`}
          />
        </button>
      ))}
    </div>

    <NeumorphicButton variant="secondary" onClick={next} className="max-md:px-4 max-md:py-1.5" aria-label="Next testimonial">
      <ChevronRight aria-hidden="true" />
    </NeumorphicButton>
  </div>
</div>
        </div>
      </SectionWrapper>
    </section>
  );
};

export default Testimonials;