import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatedText, AnimatedHeading } from "@/components/ui/animated-text";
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

  /* ---------------- JSX ---------------- */

  return (
    <section id="testimonials" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-accent/5 to-primary/10" />

      <SectionWrapper className="relative z-10">
        <div className="container mx-auto">

          {/* HEADER */}
          <div className="text-center mb-16 max-sm:mb-10">
            <AnimatedText className="text-primary text-sm uppercase mb-3">
              Testimonials
            </AnimatedText>
            <AnimatedHeading>
              Stories of <span className="text-gradient">Success</span>
            </AnimatedHeading>
          </div>

          {/* SLIDER */}
          <div
            className="max-w-4xl mx-auto max-md:pb-16"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocusWithin(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
            }}
          >
            {/* Crossfade: the outgoing card is taken out of flow (popLayout) and fades
                while the next one fades in, so the slot is never empty. */}
            <div className="relative">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={current}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: PREFERS_REDUCED_MOTION ? 0 : 0.35, ease: "easeInOut" }}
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
                  <div className="rounded-3xl bg-gradient-to-br from-primary/10 via-card to-accent/10 p-8 max-sm:p-6 shadow-neu flex flex-col">

                    <div>
                      <Quote className="w-10 h-10 text-primary/30 mb-4" />
                      <p className="text-lg max-sm:text-base leading-relaxed mb-1">
                        "{testimonials[current].text}"
                      </p>

            <div className="flex gap-1 mb-3">
              {Array.from({ length: testimonials[current].rating }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  className="text-yellow-500 fill-yellow-500"
                />
              ))}
            </div>
          </div>

                    <div>
                      <p className="font-semibold text-lg">{testimonials[current].name}</p>
                      <p className="text-sm text-muted-foreground">
                        {testimonials[current].role}
                      </p>
                      <p className="text-sm text-primary">
                        {testimonials[current].course}
                      </p>
                    </div>

        </div>
      </motion.div>
    </AnimatePresence>
  </div>

  {/* CONTROLS */}
  <div className="flex flex-wrap justify-center items-center gap-4 max-sm:gap-y-3 mt-6">
    <NeumorphicButton variant="secondary" onClick={prev} aria-label="Previous testimonial">
      <ChevronLeft aria-hidden="true" />
    </NeumorphicButton>

    <div className="flex justify-center max-sm:order-first max-sm:basis-full">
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

    <NeumorphicButton variant="secondary" onClick={next} aria-label="Next testimonial">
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