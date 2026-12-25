import { motion } from "framer-motion";
import { reveal } from "@/lib/device";
import { Quote, Award, BookOpen, ExternalLink } from "lucide-react";
import { AnimatedEyebrow, AnimatedText, AnimatedHeading, EYEBROW_CLASS } from "@/components/ui/animated-text";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { BookCard, BookCardCompact } from "@/components/ui/book-card";
import AdvisoryBoard from "@/components/team/AdvisoryBoard";
import ExperientialLearningExperts from "@/components/team/ExperientialLearningExperts";
import PeopleTabsMobile from "@/components/team/PeopleTabsMobile";
import { ReadMore, SnapRail } from "@/components/mobile";
import { useIsMobile } from "@/hooks/use-mobile";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

const milestones = [
  { year: "2007", achievements: ["Started Teaching Career"] },
  { year: "2016", achievements: ["IELTS Master Trainer Certification"] },
  { year: "2019", achievements: ["TEFL & TESOL Trainer"] },
  { year: "2022", achievements: ["Published 'Cakewalk IELTS'"] },
  { year: "2024", achievements: ["Head of Department (Academics)", "Published 'Reading Detectives'"] },
  { year: "2025", achievements: ["Founded The Consistent Academy", "Published '101 Management Books You'll Never Read But Should'"] },
];

const books = [
  {
    title: "Cakewalk IELTS",
    description:
      "A focused, student-friendly guide that simplifies IELTS preparation with practical strategies, clarity, and confidence-building techniques.",
    imagePath: "/books/cakewalk-ielts.webp",
    links: [
      { label: "Evincepub", url: "https://evincepub.com/product/a-focal-easy-guide-cakewalk-ielts/" },
      { label: "Bspkart", url: "https://www.bspkart.com/product/a-focal-easy-guide-cakewalk-ielts/" },
      { label: "Amazon", url: "https://www.amazon.in/Focal-Easy-Guide-Cakewalk-IELTS/dp/9354468594/ref" },
      { label: "Flipkart", url: "https://www.flipkart.com/focal-easy-guide-cakewalk-ielts/p/itme05662a461566" },
    ],
  },
  {
    title: "The Reading Detective",
    description:
      "A delightful book for kids that builds comprehension, critical thinking, and a love for reading through engaging stories and activities.",
    imagePath: "/books/the-reading-detective.webp",
    links: [
      { label: "Evincepub", url: "https://evincepub.com/product/the-reading-detective-solving-comprehension-mysteries-for-kids/" },
      { label: "Amazon", url: "https://www.amazon.in/dp/9363559335" },
      { label: "Flipkart", url: "https://www.flipkart.com/the-reading-detective/p/itm59cbee5b6ff6a" },
      { label: "Instamojo (eBook)", url: "https://evincepub.myinstamojo.com/product/the-reading-detective/" },
    ],
  },
  {
    title: "101 Management Books You'll Never Read But Should",
    description:
      "A crisp, insightful compilation that distills powerful management lessons from the world's most influential business books.",
    imagePath: "/books/101-management.webp",
    links: [
      { label: "Evincepub", url: "https://evincepub.com/product/101-management-books-youll-never-read-but-should/" },
      { label: "Amazon", url: "https://www.amazon.in/dp/9373352318" },
      { label: "Flipkart", url: "https://www.flipkart.com/101-management-books-youll-never-read-but-should/p/itm6bc57a7fd9b2c" },
    ],
  },
];

/** Visibility classes for one half of the timeline line: 3-column rows (md), 6-column row (lg). */
const segmentVisibility = (md: boolean, lg: boolean) =>
  [md ? "block" : "hidden", lg ? "lg:block" : "lg:hidden"].join(" ");

const Founder = () => {
  const isMobile = useIsMobile();
  const [journeyOpen, setJourneyOpen] = useState(false);
  const journeyId = useId();

  return (
    <section id="founder" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-section-purple" />

      <SectionWrapper className="relative z-10">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-md:gap-0 items-start">

            {/* Content */}
            <motion.div
              {...reveal({
                initial: { opacity: 0, x: -50 },
                whileInView: { opacity: 1, x: 0 },
                viewport: { once: true },
                transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] },
              }, "none")}
            >
              {/* Phones: small portrait beside the name; md+ uses the large one in the next column. */}
              <div className="max-md:mb-3 max-md:flex max-md:items-center max-md:gap-4">
                <img
                  src="/gallery/vidya.webp"
                  alt="Vidya Wankhade"
                  loading="lazy"
                  decoding="async"
                  className="md:hidden h-24 w-24 shrink-0 rounded-full object-cover shadow-neo-flat-sm"
                />
                <div>
                  <AnimatedEyebrow className="mb-4">Meet the Founder</AnimatedEyebrow>

                  <AnimatedHeading delay={0.1} className="mb-6 max-md:mb-0">
                    <span className="text-foreground">Vidya </span>
                    <span className="text-gradient">Wankhade</span>
                  </AnimatedHeading>
                </div>
              </div>

              <ReadMore lines={4}>
              <AnimatedText className="text-muted-foreground text-lg mb-6 max-md:mb-3 max-md:text-[0.95rem] max-md:leading-relaxed" delay={0.2}>
                Author, IELTS full course (speaking + reading + writing) & Interview Coach, and Founder of{" "}
                <strong>The Consistent Academy</strong>. With over{" "}
                <strong>19 years of experience</strong>, Vidya has helped students,
                professionals, and aspiring leaders communicate with clarity,
                confidence, and impact.
              </AnimatedText>

              <AnimatedText className="text-muted-foreground text-lg mb-6 max-md:mb-3 max-md:text-[0.95rem] max-md:leading-relaxed" delay={0.3}>
                A <strong>British Council Certified IELTS Master Trainer</strong>,{" "}
                <strong>Certified Soft Skills & Corporate Trainer</strong>, and{" "}
                <strong>Train-the-Trainer professional</strong>, she blends language mastery
                with real-world communication strategies — helping learners stand out,
                not just speak up.
              </AnimatedText>

              <AnimatedText className="text-muted-foreground text-lg mb-6 max-md:mb-3 max-md:text-[0.95rem] max-md:leading-relaxed" delay={0.4}>
                Vidya Wankhade holds <strong>B.Sc, B.Ed, and MPM</strong> qualifications and is{" "}
                <strong>UGC NET qualified</strong>. She is also certified as a{" "}
                <strong>TOEFL Trainer, PET Trainer</strong>, and is{" "}
                <strong>TESOL/TEFL certified</strong>, bringing global standards into
                every classroom she leads.
              </AnimatedText>
              </ReadMore>

            </motion.div>

            {/* Image */}
            <motion.div
              className="relative max-md:hidden"
              {...reveal({
                initial: { opacity: 0, x: 50 },
                whileInView: { opacity: 1, x: 0 },
                viewport: { once: true },
                transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] },
              })}
            >
              <div className="relative w-full max-w-lg mx-auto lg:mx-0">
                <div className="w-full aspect-square rounded-full shadow-neu-2xl bg-gradient-to-br from-card to-secondary/30 overflow-hidden">
                  <img
                    src="/gallery/vidya.webp"
                    alt="Vidya Wankhade"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>

              </div>
            </motion.div>

          </div>

          {/* Phones: the milestones are background detail, so they stay one tap away. */}
          <div className="md:hidden mt-3 rounded-neo-btn neo-surface-sm">
            <h3>
              <button
                type="button"
                aria-expanded={journeyOpen}
                aria-controls={journeyId}
                onClick={() => setJourneyOpen((o) => !o)}
                className="flex min-h-12 w-full items-center gap-2 rounded-neo-btn px-4 text-left text-[0.95rem] font-semibold text-neo-fg focus-visible:outline-none focus-visible:shadow-neo-focus"
              >
                Journey of Excellence
                <span className="ml-auto whitespace-nowrap text-[0.8125rem] font-medium tabular-nums text-neo-muted">
                  {milestones[0].year}–{milestones[milestones.length - 1].year}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-neo-muted transition-transform duration-200 ${journeyOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <ol id={journeyId} hidden={!journeyOpen} className="px-4 pb-3">
              {milestones.map((m) => (
                <li key={m.year} className="flex gap-4 border-t border-neo-fg/10 py-2 text-sm leading-snug text-neo-fg">
                  <span className="w-9 shrink-0 font-bold tabular-nums text-primary-dark">{m.year}</span>
                  <span className="space-y-1">
                    {m.achievements.map((a) => (
                      <span key={a} className="block">{a}</span>
                    ))}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Milestones Timeline - Full Width (md and up) */}
          <motion.div
            className="max-md:hidden mt-16"
            {...reveal({
              initial: { opacity: 0, y: 30 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { duration: 0.8, delay: 0.6 },
            }, "none")}
          >
            <AnimatedText
              className="text-foreground text-2xl font-semibold mb-10 text-center"
              delay={0.6}
            >
              Journey of Excellence
            </AnimatedText>

            {/*
              One list, two layouts: 3 columns x 2 rows from md, one 6-column row
              from lg. Each item draws the two halves of the
              line on either side of its own marker, so the line always runs exactly
              between marker centres and stops at the first and last marker of a row.
            */}
            <ol className="grid grid-cols-3 gap-y-10 lg:grid-cols-6 lg:gap-y-0">
              {milestones.map((milestone, index) => {
                const showBefore = segmentVisibility(index % 3 !== 0, index > 0);
                const showAfter = segmentVisibility(index % 3 !== 2, index < milestones.length - 1);

                return (
                  <motion.li
                    key={milestone.year}
                    className="relative flex flex-col items-center px-2 lg:px-2.5"
                    {...reveal({
                      initial: { opacity: 0, y: 30 },
                      whileInView: { opacity: 1, y: 0 },
                      viewport: { once: true },
                      transition: { delay: 0.7 + index * 0.12, duration: 0.6 },
                    })}
                  >
                    {/* Line halves, left and right of the marker */}
                    <span
                      aria-hidden="true"
                      className={`${showBefore} absolute left-0 right-1/2 top-[27px] h-0.5 bg-primary/30`}
                    />
                    <span
                      aria-hidden="true"
                      className={`${showAfter} absolute left-1/2 right-0 top-[27px] h-0.5 bg-primary/30`}
                    />

                    {/* Year marker: raised clay disc with a carved lavender centre */}
                    <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full neo-surface-sm">
                      <div className="absolute inset-1 rounded-full bg-gradient-to-br from-primary/15 to-accent/15 shadow-neo-inset-sm" />
                      <span className="relative text-sm font-bold tabular-nums text-primary-dark">
                        {milestone.year}
                      </span>
                    </div>

                    {/* Stem tying the card to its marker */}
                    <span aria-hidden="true" className="block h-4 w-0.5 bg-primary/30" />

                    {/* Achievement card: sized to its own content */}
                    <div className="w-full min-w-0 rounded-neo-btn neo-surface-sm px-3 py-3 text-center lg:px-3.5">
                      {milestone.achievements.map((achievement, i) => (
                        <p
                          key={achievement}
                          className={`text-sm font-semibold leading-5 text-neo-fg text-pretty${
                            i > 0 ? " mt-2.5 border-t border-primary/15 pt-2.5" : ""
                          }`}
                        >
                          {achievement}
                        </p>
                      ))}
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>

          {/* ================= BOOKS SECTION ================= */}
          <motion.div 
            id="books"
            className="mt-8 relative scroll-mt-24 max-md:scroll-mt-16"
            {...reveal({
              initial: { opacity: 0 },
              whileInView: { opacity: 1 },
              viewport: { once: true },
              transition: { duration: 0.8 },
            }, "none")}
          >
            {/* Background decorative elements */}
            <div className="absolute inset-0 -z-10 overflow-hidden">
              <div className="absolute top-1/4 -left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
              <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
            </div>

            {/* Section Header */}
            <div className="text-center mb-10 max-md:mb-2 max-md:text-left">
              <motion.div
                {...reveal({
                  initial: { opacity: 0, y: 20 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true },
                  transition: { duration: 0.6 },
                })}
              >
                <p className={`${EYEBROW_CLASS} mb-3 max-md:hidden`}>
                  Published Works
                </p>
                <h2 className="text-[1.375rem] max-md:[word-spacing:0.1em] md:text-4xl font-bold">
                  Books by <span className="text-gradient">Vidya Wankhade</span>
                </h2>
              </motion.div>
            </div>

            {/* Books: swipe row on phones, grid from md up */}
            {isMobile ? (
              <SnapRail label="Books by Vidya Wankhade" slideClassName="w-[88%]">
                {books.map((book) => (
                  <BookCardCompact key={book.title} {...book} />
                ))}
              </SnapRail>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 md:gap-8 lg:gap-12 group">
                {books.map((book, i) => (
                  <BookCard
                    key={i}
                    title={book.title}
                    description={book.description}
                    imagePath={book.imagePath}
                    links={book.links}
                    index={i}
                  />
                ))}
              </div>
            )}
          </motion.div>

          {isMobile ? (
            /* Phones: both teams in one tabbed section (keeps #visionaries and #experts) */
            <PeopleTabsMobile />
          ) : (
            <>
              {/* ================= BOARD OF VISIONARIES ================= */}
              <AdvisoryBoard />

              {/* ================= EXPERIENTIAL LEARNING EXPERTS ================= */}
              <ExperientialLearningExperts />
            </>
          )}
        </div>
      </SectionWrapper>
    </section>
  );
};

export default Founder;
