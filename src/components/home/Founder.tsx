import { Eyebrow, AnimatedHeading } from "@/components/ui/animated-text";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { BookCard } from "@/components/ui/book-card";
import AdvisoryBoard from "@/components/team/AdvisoryBoard";
import ExperientialLearningExperts from "@/components/team/ExperientialLearningExperts";
import PeopleTabsMobile from "@/components/team/PeopleTabsMobile";
import { ReadMore, SnapRail } from "@/components/mobile";
import { useIsMobile } from "@/hooks/use-mobile";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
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

/** The founder's photo in a round frame: raised, pressed and raised rings around one centre. */
const Portrait = ({ small = false, className }: { small?: boolean; className?: string }) => (
  <div className={cn("w-full rounded-full", small ? "neo-surface-sm p-1.5" : "neo-surface p-5 lg:p-6", className)}>
    <div data-flit="nested" className={cn("rounded-full", small ? "neo-inset-sm p-[5px]" : "neo-inset p-5 lg:p-6")}>
      <div data-flit="nested" className={cn("rounded-full", !small && "neo-surface-sm p-3.5")}>
        <div className="overflow-hidden rounded-full">
          <img
            src="/gallery/vidya.webp"
            alt="Vidya Wankhade"
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full origin-[50%_22%] scale-[1.35] object-cover"
          />
        </div>
      </div>
    </div>
  </div>
);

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
          <div className="grid grid-cols-1 items-center gap-12 max-md:gap-0 md:grid-cols-[1fr_18rem] lg:grid-cols-[1fr_27rem]">

            {/* Content */}
            <div>
              {/* Phones: small portrait beside the name; md+ uses the large one in the next column. */}
              <div className="max-md:mb-3 max-md:flex max-md:items-center max-md:gap-4">
                <Portrait small className="w-[6.75rem] shrink-0 md:hidden" />
                <div>
                  <Eyebrow className="mb-2">Meet the Founder</Eyebrow>

                  <AnimatedHeading className="mb-4 max-md:mb-0">
                    <span className="text-foreground">Vidya </span>
                    <span className="text-gradient">Wankhade</span>
                  </AnimatedHeading>
                </div>
              </div>

              <div data-flit>
              <ReadMore lines={4}>
              <p className="text-muted-foreground text-[1.0625rem] leading-relaxed max-w-[68ch] mb-4 max-md:mb-3 max-md:text-[0.95rem] max-md:leading-relaxed">
                Author, IELTS full course (speaking + reading + writing) & Interview Coach, and Founder of{" "}
                <strong>The Consistent Academy</strong>. With over{" "}
                <strong>19 years of experience</strong>, Vidya has helped students,
                professionals, and aspiring leaders communicate with clarity,
                confidence, and impact.
              </p>

              <p className="text-muted-foreground text-[1.0625rem] leading-relaxed max-w-[68ch] mb-4 max-md:mb-3 max-md:text-[0.95rem] max-md:leading-relaxed">
                A <strong>British Council Certified IELTS Master Trainer</strong>,{" "}
                <strong>Certified Soft Skills & Corporate Trainer</strong>, and{" "}
                <strong>Train-the-Trainer professional</strong>, she blends language mastery
                with real-world communication strategies — helping learners stand out,
                not just speak up.
              </p>

              <p className="text-muted-foreground text-[1.0625rem] leading-relaxed max-w-[68ch] mb-4 max-md:mb-3 max-md:text-[0.95rem] max-md:leading-relaxed">
                Vidya Wankhade holds <strong>B.Sc, B.Ed, and MPM</strong> qualifications and is{" "}
                <strong>UGC NET qualified</strong>. She is also certified as a{" "}
                <strong>TOEFL Trainer, PET Trainer</strong>, and is{" "}
                <strong>TESOL/TEFL certified</strong>, bringing global standards into
                every classroom she leads.
              </p>
              </ReadMore>
              </div>

            </div>

            {/* Image */}
            <div className="relative max-md:hidden">
              <Portrait className="mx-auto max-w-[27rem]" />
            </div>

          </div>

          {/* Phones: the milestones are background detail, so they stay one tap away. */}
          <div className="md:hidden mt-3 rounded-neo-btn neo-surface-sm">
            <h3>
              <button
                type="button"
                aria-expanded={journeyOpen}
                aria-controls={journeyId}
                onClick={() => setJourneyOpen((o) => !o)}
                className="flex min-h-12 w-full items-center gap-2 rounded-neo-btn px-4 text-left text-[0.95rem] font-semibold text-tone-ink focus-visible:outline-none focus-visible:shadow-neo-focus"
              >
                Journey of Excellence
                <span className="ml-auto whitespace-nowrap text-[0.8125rem] font-medium tabular-nums text-tone-when">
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
                  <span className="w-9 shrink-0 font-bold tabular-nums text-tone-when">{m.year}</span>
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
          <div
            className="max-md:hidden mt-12"
          >
            <h3 className="mb-5 text-xl font-bold text-tone-ink">Journey of Excellence</h3>

            {/*
              One list, two layouts: 3 columns x 2 rows from md, one 6-column row
              from lg. Each item draws the two halves of the
              line on either side of its own marker, so the line always runs exactly
              between marker centres and stops at the first and last marker of a row.
            */}
            <ol className="grid grid-cols-3 gap-y-8 lg:grid-cols-6 lg:gap-y-0">
              {milestones.map((milestone, index) => {
                const showBefore = segmentVisibility(index % 3 !== 0, index > 0);
                const showAfter = segmentVisibility(index % 3 !== 2, index < milestones.length - 1);

                return (
                  <li
                    key={milestone.year}
                    className="relative pr-5"
                  >
                    {/* Line halves, left and right of the marker */}
                    <span
                      aria-hidden="true"
                      className={`${showBefore} absolute left-0 w-5 top-[19px] h-0.5 bg-primary/30`}
                    />
                    <span
                      aria-hidden="true"
                      className={`${showAfter} absolute left-5 right-0 top-[19px] h-0.5 bg-primary/30`}
                    />

                    {/* Year marker: raised clay pill on the line */}
                    <span className="relative z-10 inline-flex h-10 items-center rounded-full px-4 text-sm font-bold tabular-nums text-tone-when neo-surface-sm">
                      {milestone.year}
                    </span>
                    {milestone.achievements.map((achievement) => (
                      <p key={achievement} className="mt-2.5 text-[0.95rem] font-medium leading-snug text-neo-fg text-pretty">
                        {achievement}
                      </p>
                    ))}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* ================= BOOKS SECTION ================= */}
          <div 
            id="books"
            className="mt-14 max-md:mt-8 relative scroll-mt-24 max-md:scroll-mt-16"
          >
            {/* Section Header */}
            <div className="mb-6 max-md:mb-2">
              <div
              >
                <h2 className="text-[1.375rem] [word-spacing:0.1em] md:text-[2.25rem] md:leading-tight tracking-tight font-bold">
                  Books by <span className="text-gradient">Vidya Wankhade</span>
                </h2>
              </div>
            </div>

            {/* Books: swipe row on phones, grid from md up */}
            {isMobile ? (
              <SnapRail label="Books by Vidya Wankhade" slideClassName="w-[88%]">
                {books.map((book) => (
                  <BookCard key={book.title} {...book} />
                ))}
              </SnapRail>
            ) : (
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-3">
                {books.map((book) => (
                  <BookCard key={book.title} {...book} />
                ))}
              </div>
            )}
          </div>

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
