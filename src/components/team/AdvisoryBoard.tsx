import { KeyboardEvent, useRef, useState } from "react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/device";
import { cn } from "@/lib/utils";
import { AnimatedHeading, AnimatedText } from "@/components/ui/animated-text";
import { ProfileAbout } from "./ProfileAbout";
import { TeamMember } from "./TeamMemberCard";

export const advisoryBoardMembers: TeamMember[] = [
  {
    id: "ab1",
    name: "Dr. Meenakshi Tyagi",
    designation: "Dean - Academics, PCET's Pune Business School",
    interests: ["Human behaviour", "Neuroscience", "Leadership", "Fitness and wellness"],
    about: [
      {
        title: "About me",
        text: "I am someone who enjoys learning, exploring new things and having meaningful conversations. I love my work in the field of education, but equally enjoy discovering life beyond work.",
      },
      {
        title: "What interests me",
        text: "I am deeply interested in human behaviour, neuroscience, leadership and personal growth.",
      },
      {
        title: "Beyond work",
        text: "Beyond my professional life, fitness and health are an important part of who I am. I enjoy staying active, exploring wellness, understanding the mind-body connection and constantly working towards becoming a healthier, stronger version of myself.",
      },
      {
        title: "What I believe",
        text: "I believe life is all about growing, enjoying the journey and staying curious.",
      },
    ],
    photo: "/team/advisory-board/meenakshi-tyagi.webp",
  },
  {
    id: "ab2",
    name: "Shilpa Shukla",
    designation: "Certified Abroad Career Counsellor",
    interests: ["Career guidance", "Painting", "Crocheting"],
    about: [
      {
        title: "About me",
        text: "Certified Abroad Career Counsellor and a proud Army wife and a mother of two. My elder son is studying at University of California, Berkeley while the younger daughter is a Guinness book record holder.",
      },
      {
        title: "Beyond work",
        text: "I am a Sagittarius who believes life is meant to be lived colourfully. Art is my happy place, whether it's painting, crocheting or diving into a new creative adventure. Sitting idle is simply not my thing; I need to be doing, creating or discovering something new.",
      },
      {
        title: "With students and parents",
        text: "I love interacting with parents and guiding them for their children's bright future.",
      },
    ],
    photo: "/team/advisory-board/shilpa-shukla.webp",
  },
  {
    id: "ab3",
    name: "Dr. Sneha Damle",
    designation: "Counsellor & Co-founder, SETU Parents' Support Group",
    facts: [
      "PhD in Psychology, MSW in Labour Welfare",
      "Co-founder of SETU since 2003",
      "17 years running Amar Pre-School",
      "Works in Marathi, Hindi and English",
    ],
    about: [
      {
        title: "About me",
        text: "Co-founder of SETU, a parents' support group, since 2003. I have 17 years of experience in successfully running Amar Pre-School.",
      },
      {
        title: "Counselling",
        text: "I am a Nagpur-based counsellor with a PhD in Psychology and MSW in Labour Welfare. I work with children, teenagers, parents and couples on stress, anxiety, exam pressure, relationships and family conflict, drawing on my training in REBT.",
      },
      {
        title: "Assessments",
        text: "I run aptitude, personality and IQ assessments that guide students in classes 9 to 12 towards the right stream and career.",
      },
      {
        title: "Writing",
        text: "I write on parenting and psychology for Loksatta and Maharashtra Times, and I love to interact with parents and students in Marathi, Hindi and English.",
      },
    ],
    photo: "/team/advisory-board/sneha-damle.webp",
  },
  {
    id: "ab4",
    name: "Sonia Govardhan",
    designation: "Director, Beamish",
    facts: [
      "Cambridge author, Parent Handbook",
      "Cambridge Professional Development Trainer",
      "Internationally trained phonics trainer",
    ],
    about: [
      {
        title: "About me",
        text: "I am a happy and enthusiastic Leader who doesn't want to walk on a trodden path. I love to be amongst children as they are innocent and purest souls. I like my work and my team.",
      },
      {
        title: "Writing and training",
        text: "Being a Cambridge author for Parent Handbook and Cambridge Professional Development Trainer gives me great pleasure. I am an Internationally Trained Phonics Trainer.",
      },
      {
        title: "What drives me",
        text: "Crafting beautiful experiences for children and paving their future path into wonderful journeys is my passion.",
      },
    ],
    photo: "/team/advisory-board/sonia-govardhan.webp",
  },
  {
    id: "ab5",
    name: "Syed Ali Jafri",
    designation: "Director, FPA Edutech",
    interests: ["Investment banking", "Fund accounting", "Financial markets", "LinkedIn and personal branding"],
    about: [
      {
        title: "About me",
        text: "I am a finance professional, educator and mentor passionate about making industry knowledge accessible and practical.",
      },
      {
        title: "Areas of work",
        text: "My interests span financial services, investment banking, fund accounting, financial markets and the evolving role of technology in finance.",
      },
      {
        title: "Mentoring",
        text: "Through my association with FPA Edutech, I actively engage in knowledge-sharing, professional development and mentoring aspiring professionals. I enjoy simplifying complex concepts, sharing industry insights and helping individuals strengthen their professional presence through LinkedIn optimisation and personal branding.",
      },
      {
        title: "What I believe",
        text: "I believe in continuous learning, meaningful networking and empowering the next generation with practical knowledge, industry exposure and the confidence to navigate an ever-changing professional world.",
      },
    ],
    photo: "/team/advisory-board/syed-ali-jafri.webp",
  },
];

/**
 * Board of Visionaries, tablet / desktop (phones use PeopleTabsMobile).
 *
 * Master-detail: a list of the five members on the left (photo, name, title),
 * the selected member's full profile on the right. Every bio is reachable with
 * one click or keypress and nothing hides behind hover. All five panels are
 * stacked in one grid cell, so the section keeps the height of the longest bio
 * and does not jump when the selection changes.
 */
export const AdvisoryBoard = () => {
  const [active, setActive] = useState(0);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const onListKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = advisoryBoardMembers.length - 1;
    const next =
      e.key === "ArrowDown" ? (index === last ? 0 : index + 1)
      : e.key === "ArrowUp" ? (index === 0 ? last : index - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    buttonsRef.current[next]?.focus();
  };

  return (
    <div id="visionaries" className="mt-20 relative scroll-mt-24">
      {/* Background decorative glow */}
      <div className="absolute inset-0 -z-10 overflow-visible pointer-events-none">
        <div className="absolute top-1/3 -left-32 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Section Header */}
      <div className="text-center mb-10">
        <motion.div
          {...reveal({
            initial: { opacity: 0, y: 20 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true },
            transition: { duration: 0.6 },
          }, "none")}
        >

          <AnimatedHeading delay={0.1} className="mb-4">
            Board of <span className="text-gradient">Visionaries</span>
          </AnimatedHeading>

          <AnimatedText
            className="text-neo-muted text-base max-w-2xl mx-auto leading-relaxed"
            delay={0.2}
          >
            A distinguished group of leaders, experts and mentors shaping the future of young achievers.
          </AnimatedText>
        </motion.div>
      </div>

      <motion.div
        className="grid gap-8 md:grid-cols-[16rem_1fr] lg:grid-cols-[19rem_1fr] max-w-6xl mx-auto items-start"
        {...reveal({
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-60px" },
          transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
        })}
      >
        {/* Master: member list. Raised = available, pressed in = selected. */}
        <ul className="flex flex-col gap-3" aria-label="Board members">
          {advisoryBoardMembers.map((member, index) => {
            const selected = index === active;
            return (
              <li key={member.id}>
                <button
                  ref={(el) => (buttonsRef.current[index] = el)}
                  type="button"
                  id={`visionary-tab-${member.id}`}
                  aria-controls={`visionary-panel-${member.id}`}
                  aria-pressed={selected}
                  onClick={() => setActive(index)}
                  onKeyDown={(e) => onListKey(e, index)}
                  className={cn(
                    "group flex w-full min-h-[4.5rem] items-center gap-3 rounded-neo-btn p-2.5 pr-4 text-left",
                    "transition-shadow duration-150 motion-reduce:transition-none",
                    "focus-visible:outline-none focus-visible:shadow-neo-focus",
                    selected ? "neo-inset" : "neo-surface-sm hover:shadow-neo-flat",
                  )}
                >
                  <span className="block h-14 w-14 shrink-0 neo-frame neo-frame-sm neo-inset-sm">
                    <img
                      src={member.photo}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block font-display text-[0.95rem] font-bold leading-snug",
                        selected ? "text-neo-accent-deep" : "text-neo-fg",
                      )}
                    >
                      {member.name}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium leading-snug text-neo-muted line-clamp-2">
                      {member.designation}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full transition-colors duration-150 motion-reduce:transition-none",
                      selected ? "bg-neo-accent" : "bg-transparent",
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        {/* Detail: every profile sits in the same grid cell; only the selected one is visible. */}
        <div className="grid rounded-neo-card bg-neo-base shadow-neo-flat" aria-live="polite">
          {advisoryBoardMembers.map((member, index) => {
            const selected = index === active;
            return (
              <article
                key={member.id}
                id={`visionary-panel-${member.id}`}
                aria-labelledby={`visionary-name-${member.id}`}
                aria-hidden={!selected}
                className={cn(
                  "[grid-area:1/1] grid grid-cols-[7.5rem_1fr] content-start gap-x-6 gap-y-5 p-7",
                  "xl:grid-cols-[13rem_1fr] xl:gap-x-8 xl:p-9",
                  "transition-opacity duration-200 motion-reduce:transition-none",
                  selected ? "visible opacity-100" : "invisible opacity-0",
                )}
              >
                <div className="self-start xl:row-span-2">
                  <div className="neo-frame neo-inset">
                    <img
                      src={member.photo}
                      alt={member.name}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/5] w-full object-cover object-[50%_20%]"
                    />
                  </div>
                  {/* xl: the key points fill the space under the portrait; below that they lead the bio. */}
                  <ProfileAbout className="mt-5 max-xl:hidden" facts={member.facts} interests={member.interests} />
                </div>
                <header className="min-w-0 self-center xl:self-start">
                  <h3
                    id={`visionary-name-${member.id}`}
                    className="font-display text-2xl lg:text-[1.7rem] font-bold leading-tight text-neo-fg"
                  >
                    {member.name}
                  </h3>
                  <p className="mt-1.5 text-sm lg:text-base font-medium text-neo-accent-deep">
                    {member.designation}
                  </p>
                  <div className="mt-4 h-px w-12 bg-neo-accent/40" aria-hidden="true" />
                </header>
                <div className="col-span-2 space-y-4 xl:col-span-1 xl:col-start-2">
                  <ProfileAbout className="xl:hidden" facts={member.facts} interests={member.interests} />
                  <ProfileAbout about={member.about} />
                </div>
              </article>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default AdvisoryBoard;
