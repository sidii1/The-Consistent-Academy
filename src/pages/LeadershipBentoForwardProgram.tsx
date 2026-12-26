import { ClayMain } from "@/components/ui/clay-main";
import { Fragment, useId, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Mail,
  User,
  Phone,
  MapPin,
  MessageSquare,
  CheckCircle2,
  BookOpen,
  Users,
  Target,
  Award,
  Calendar,
  Clock,
  ChevronRight,
  Layers,
  TrendingUp,
  Lightbulb,
  Star,
  HandHeart,
  Briefcase,
  Presentation,
  Hammer,
  Search,
  Rocket,
  MessageCircle,
  Brain,
  Sparkles,
  Compass,
  Wifi,
  Building2,
  Tag,
  ChevronDown,
  Wallet,
} from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import SectionNav from "@/components/SectionNav";
import { MobileSectionNav } from "@/components/mobile";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { AnimatedHeading } from "@/components/ui/animated-text";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { PaymentModal } from "@/components/payments/PaymentModal";
import {
  PACKAGES,
  WORKSHOP_DATES,
  formatINR,
  applyDiscount,
  isEarlyBirdOpen,
  type DeliveryMode,
} from "@/shared/pricing";

/* Page index shared by the desktop SectionNav and the phone chip bar. */
const LBFP_SECTIONS = [
  { id: "lbfp-hero", label: "Overview" },
  { id: "workshop", label: "Workshop" },
  { id: "leadership-lab-forward", label: "Leadership Lab" },
  { id: "passion-projects", label: "Passion Projects" },
  { id: "packages", label: "Packages" },
  { id: "lbfp-enquiry-form", label: "Enquire" },
];

/* Text roles (tailwind `tone`): one colour = one kind of information. */
const TONE = {
  ink: "text-tone-ink",
  when: "text-tone-when",
  price: "text-tone-price",
  who: "text-tone-who",
  learn: "text-tone-learn",
} as const;
type Tone = keyof typeof TONE;

/* Colours the given phrases inside a line of copy and leaves the rest neutral. */
const Facts = ({ text, marks }: { text: string; marks: [phrase: string, tone: Tone][] }) => {
  const parts: ReactNode[] = [];
  let rest = text;
  for (const [phrase, tone] of marks) {
    const at = rest.indexOf(phrase);
    if (at < 0) continue;
    parts.push(rest.slice(0, at), <span key={phrase} className={cn("max-md:whitespace-nowrap max-md:font-medium", TONE[tone])}>{phrase}</span>);
    rest = rest.slice(at + phrase.length);
  }
  return <>{parts}{rest}</>;
};

/* Online / Offline single choice, exposed as a radiogroup (arrow keys move). */
const DELIVERY_MODES: DeliveryMode[] = ["Online", "Offline"];

const ModeRadioGroup = ({
  value,
  onChange,
  labelledBy,
}: {
  value: DeliveryMode;
  onChange: (mode: DeliveryMode) => void;
  labelledBy: string;
}) => {
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + DELIVERY_MODES.length) % DELIVERY_MODES.length;
    onChange(DELIVERY_MODES[next]);
    const group = e.currentTarget.parentElement;
    group?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex gap-2">
      {DELIVERY_MODES.map((m, i) => {
        const checked = value === m;
        return (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(m)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "flex-1 min-h-11 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-neo-btn text-sm font-semibold transition-all duration-300 outline-none focus-visible:shadow-neo-focus",
              checked ? "neo-inset text-primary-dark" : "neo-surface-sm text-neo-muted hover:text-neo-fg"
            )}
          >
            {m === "Online" ? <Wifi size={14} aria-hidden="true" /> : <Building2 size={14} aria-hidden="true" />}
            {m}
          </button>
        );
      })}
    </div>
  );
};

/* Phones: one card of slim rows, each opening its details. Replaces a stack of cards. */
type PhoneRow = {
  id: string;
  title: string;
  sub?: ReactNode;
  meta?: string;
  icon?: ReactNode;
  /* Text colour class for the icon and meta; violet when omitted. */
  tone?: string;
  content: ReactNode;
};

const PhoneAccordion = ({ rows, className }: { rows: PhoneRow[]; className?: string }) => (
  <Accordion
    type="multiple"
    className={cn("md:hidden neo-surface rounded-xl px-4 divide-y divide-neo-fg/10", className)}
  >
    {rows.map((row) => (
      <AccordionItem key={row.id} value={row.id} className="border-0">
        <AccordionTrigger className="min-h-12 gap-3 py-1.5 text-left text-neo-fg hover:no-underline rounded-neo-inner outline-none focus-visible:shadow-neo-focus">
          {row.icon && (
            <span aria-hidden="true" className={cn("shrink-0", row.tone ?? "text-primary-dark")}>
              {row.icon}
            </span>
          )}
          <span className="flex-1 min-w-0">
            <span className="block text-base font-semibold leading-snug text-tone-ink">{row.title}</span>
            {row.sub && <span className="block text-[13px] font-normal leading-snug text-neo-muted">{row.sub}</span>}
          </span>
          {row.meta && (
            <span className={cn("shrink-0 text-[13px] font-medium tabular-nums", row.tone ?? "text-neo-muted")}>{row.meta}</span>
          )}
        </AccordionTrigger>
        <AccordionContent className="pb-3.5 pt-0.5 text-sm leading-relaxed text-neo-muted">{row.content}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
);

/* Ticked = what is learnt or included; otherwise bullets in the colour of the role. */
const PhoneList = ({ items, tone = "learn" }: { items: ReactNode[]; tone?: "learn" | "who" | "price" }) =>
  tone === "learn" ? (
    <ul className="space-y-1.5 text-sm leading-snug text-neo-muted">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2">
          <CheckCircle2 size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-tone-learn" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  ) : (
    <ul
      className={cn(
        "list-disc space-y-1.5 pl-4 text-sm leading-snug text-neo-muted",
        tone === "who" ? "marker:text-tone-who" : "marker:text-tone-price"
      )}
    >
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );

/* ============================================================
   TYPES
   ============================================================ */

type LBFPFormData = {
  name: string;
  email: string;
  phone: string;
  city: string;
  background: string;
  offering: string;
  mode: DeliveryMode;
  date: string;
  message: string;
};

const YEARLY_PACKAGE = "Yearly Package (TCA Future Leaders Annual Programme)";

type FormStatus = "idle" | "loading" | "success" | "error";

/* ============================================================
   SAMPLE DATA — replace with client-approved content
   ============================================================ */

// SAMPLE — replace with client-approved content
const workshopAudience: ReactNode[] = [
  <Facts text="Students (Grades 10–12 / undergraduates)" marks={[["Grades 10–12 / undergraduates", "who"]]} />,
  <Facts text="Early-career professionals (0–3 years)" marks={[["0–3 years", "who"]]} />,
  "Aspiring team leads & project managers",
  "Educators seeking leadership development",
  "Youth group organisers & community leaders",
];

// SAMPLE — replace with client-approved content
const workshopObjectives = [
  "Understand core leadership philosophies and frameworks",
  "Identify and leverage your unique leadership style",
  "Master the art of team dynamics and collaborative decision-making",
  "Develop strategic communication for high-stakes environments",
  "Build resilience and adaptability as a modern leader",
  "Create a personalised 90-day leadership action plan",
];

// SAMPLE — replace with client-approved content
const day1Schedule = [
  { time: "09:00 – 09:30", session: "Welcome & Orientation", type: "opening" },
  {
    time: "09:30 – 11:00",
    session: "Introduction to Leadership Thinking",
    type: "core",
  },
  {
    time: "11:00 – 11:15",
    session: "Tea & Networking Break",
    type: "break",
  },
  {
    time: "11:15 – 13:00",
    session: "Team Dynamics Workshop",
    type: "core",
  },
  { time: "13:00 – 14:00", session: "Lunch & Peer Networking", type: "break" },
  {
    time: "14:00 – 15:30",
    session: "Leadership Styles Assessment",
    type: "core",
  },
  {
    time: "15:30 – 15:45",
    session: "Refreshment Break",
    type: "break",
  },
  {
    time: "15:45 – 17:00",
    session: "Reflective Group Discussions & Day 1 Debrief",
    type: "core",
  },
];

// SAMPLE — replace with client-approved content
const day2Schedule = [
  {
    time: "09:00 – 09:15",
    session: "Day 2 Kickoff & Recap",
    type: "opening",
  },
  {
    time: "09:15 – 11:00",
    session: "Strategic Communication Masterclass",
    type: "core",
  },
  {
    time: "11:00 – 11:15",
    session: "Tea & Networking Break",
    type: "break",
  },
  {
    time: "11:15 – 13:00",
    session: "Real-world Case Studies & Problem-Solving",
    type: "core",
  },
  { time: "13:00 – 14:00", session: "Lunch & Collaboration Hour", type: "break" },
  {
    time: "14:00 – 15:30",
    session: "Personal Action Planning",
    type: "core",
  },
  {
    time: "15:30 – 15:45",
    session: "Refreshment Break",
    type: "break",
  },
  {
    time: "15:45 – 17:30",
    session: "Peer Presentations & Certification Ceremony",
    type: "closing",
  },
];

// SAMPLE — replace with client-approved content
// "Format" was removed; Mode (Online/Offline) and Dates are interactive cards in the JSX.
const workshopDetails = [
  { icon: <MapPin size={18} />, tone: TONE.when, label: "Venue", value: "Offline: to be announced · Online: live" },
  { icon: <Clock size={18} />, tone: TONE.when, label: "Timings", value: "09:00 AM – 05:30 PM (both days)" },
  { icon: <Users size={18} />, tone: TONE.who, label: "Capacity", value: "20–30 participants per cohort" },
  { icon: <Award size={18} />, tone: TONE.learn, label: "Certification", value: "Certificate of Participation (TCA)" },
];

// accentColor = icons (3:1 or better on the clay), textColor = small text (4.5:1 or better).
const passionProjectLevels = [
  {
    id: "volunteering", level: 1, name: "Volunteering", tagline: "Serve & Make a Difference",
    icon: <HandHeart size={22} />, color: "from-rose-400/20 to-pink-400/20", accentColor: "text-rose-700", textColor: "text-rose-800",
    objective: "Students identify a community need and contribute their time and effort towards addressing it. They participate in meaningful social initiatives and understand the importance of empathy and responsibility. The objective is to develop compassion, civic awareness, and a spirit of service. Students learn that even small actions can create a positive impact.",
  },
  {
    id: "internship", level: 2, name: "Internship", tagline: "Explore & Experience",
    icon: <Briefcase size={22} />, color: "from-sky-400/20 to-blue-400/20", accentColor: "text-sky-700", textColor: "text-sky-800",
    objective: "Students work alongside professionals, organisations, or skilled individuals to gain exposure to real-world work environments. They observe professional practices, understand workplace expectations, and undertake guided responsibilities. The objective is to develop workplace readiness, discipline, and professional awareness. Students gain practical insights into potential career paths.",
  },
  {
    id: "skill-sharing", level: 3, name: "Skill Sharing", tagline: "Learn & Teach",
    icon: <Presentation size={22} />, color: "from-emerald-400/20 to-teal-400/20", accentColor: "text-emerald-700", textColor: "text-emerald-800",
    objective: "Students identify a skill they possess or wish to master and share their knowledge with others. They plan and conduct learning sessions, demonstrations, or workshops. The objective is to develop communication, mentoring, and instructional abilities. Students discover that teaching others strengthens their own learning.",
  },
  {
    id: "build-create", level: 4, name: "Build & Create", tagline: "Innovate & Develop",
    icon: <Hammer size={22} />, color: "from-amber-400/20 to-orange-400/20", accentColor: "text-amber-700", textColor: "text-amber-800",
    objective: "Students identify a problem, explore possible solutions, and develop a tangible product, model, resource, or creative solution. They follow a structured process of ideation, planning, prototyping, and improvement. The objective is to encourage creativity, design thinking, and problem-solving. Students transform ideas into practical outcomes.",
  },
  {
    id: "research-survey", level: 5, name: "Research & Survey", tagline: "Investigate & Discover",
    icon: <Search size={22} />, color: "from-indigo-400/20 to-violet-400/20", accentColor: "text-indigo-700", textColor: "text-indigo-800",
    objective: "Students investigate a topic, social issue, or question that interests them through systematic research. They collect information using surveys, interviews, observations, and credible secondary sources. The objective is to develop scientific temperament, analytical thinking, and evidence-based reasoning. Students present their findings and suggest possible solutions.",
  },
  {
    id: "entrepreneurship", level: 6, name: "Entrepreneurship", tagline: "Imagine & Launch",
    icon: <Rocket size={22} />, color: "from-fuchsia-400/20 to-purple-400/20", accentColor: "text-fuchsia-700", textColor: "text-fuchsia-800",
    objective: "Students identify a market need or opportunity and develop a business idea to address it. They explore product development, target audiences, budgeting, marketing, and basic financial planning. The objective is to nurture entrepreneurial thinking, initiative, and financial awareness. Students work towards presenting or launching a small business venture.",
  },
];

const passionJourney = [
  { word: "SERVE", desc: "Volunteering – Develop empathy and social responsibility." },
  { word: "EXPLORE", desc: "Internship – Experience the professional world." },
  { word: "SHARE", desc: "Skill Sharing – Learn, teach, and mentor." },
  { word: "CREATE", desc: "Build & Create – Turn ideas into solutions." },
  { word: "INVESTIGATE", desc: "Research & Survey – Discover through evidence." },
  { word: "INNOVATE", desc: "Entrepreneurship – Build ideas into ventures." },
];

const philosophy =
  "Don't just learn about the world. Experience it, question it, contribute to it, and create something meaningful.";
const philosophyOutcomes = ["A skill developed.", "An experience documented.", "An impact demonstrated."];

/* "09:00 – 17:00": first start to last end of a day's schedule. */
const dayHours = (schedule: typeof day1Schedule) =>
  `${schedule[0].time.split(" – ")[0]} – ${schedule[schedule.length - 1].time.split(" – ")[1]}`;

const PhoneSchedule = ({ schedule }: { schedule: typeof day1Schedule }) => (
  <ol className="space-y-1.5">
    {schedule.map((item) => (
      <li key={item.time} className="grid grid-cols-[6.5rem_1fr] text-sm leading-snug">
        <span className="font-medium tabular-nums text-tone-when">{item.time}</span>
        <span className={item.type === "break" ? "text-neo-muted" : "font-semibold text-tone-ink"}>{item.session}</span>
      </li>
    ))}
  </ol>
);

/* md+: one day as a time table. Rows are the same height, so the two days line up. */
const DayTable = ({ day, schedule }: { day: 1 | 2; schedule: typeof day1Schedule }) => (
  <table className="w-full table-fixed text-left">
    <caption className="pb-2 text-left">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-xl font-bold text-tone-ink">Day {day} schedule</span>
        <span className="text-[15px] font-medium tabular-nums text-tone-when">{dayHours(schedule)}</span>
      </span>
    </caption>
    <tbody className="divide-y divide-neo-fg/10 border-t border-neo-fg/10">
      {schedule.map((item) => (
        <tr key={item.time} className="h-[2.875rem]">
          <th scope="row" className="w-[7rem] p-0 text-sm font-medium tabular-nums text-tone-when">{item.time}</th>
          <td className={cn("p-0 text-[15px] leading-tight", item.type === "break" ? "text-neo-muted" : "font-semibold text-tone-ink")}>
            {item.session}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

/* md+: a plain ticked list (what is learnt or included). */
const TickList = ({ items, className }: { items: string[]; className?: string }) => (
  <ul className={cn("space-y-2 leading-snug text-neo-muted", className)}>
    {items.map((item) => (
      <li key={item} className="flex items-start gap-2.5">
        <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-tone-learn" />
        {item}
      </li>
    ))}
  </ul>
);

/* ——— Leadership Lab Forward (flagship) ——— */
const llfHighlights = [
  "Two days of intensive experiential learning.",
  "Interactive individual and team challenges.",
  "Public speaking and storytelling activities.",
  "Critical thinking and problem-solving exercises.",
  "Leadership simulations and collaborative tasks.",
  "Introduction to Passion Projects and portfolio building.",
  "Personal reflection and goal-setting activities.",
  "Certificate of Participation.",
];

const llfResults = [
  { title: "Develop Communication Confidence", text: "Express ideas clearly, participate actively in discussions, and speak confidently before an audience." },
  { title: "Build Critical Thinking", text: "Question, analyse, and evaluate information while approaching challenges logically." },
  { title: "Cultivate Leadership", text: "Develop initiative, accountability, decision-making abilities, and the capacity to influence others positively." },
  { title: "Strengthen Collaboration", text: "Understand the importance of teamwork, active listening, empathy, and constructive feedback." },
  { title: "Encourage Creativity and Innovation", text: "Think beyond conventional solutions and approach problems from different perspectives." },
  { title: "Promote Purposeful Learning", text: "Explore Passion Projects as a way of discovering personal interests, addressing real-world problems, and creating meaningful outcomes." },
  { title: "Build Self-Awareness", text: "Identify personal strengths, recognise areas for improvement, and establish individual development goals." },
];

const llfGlance = [
  { tone: TONE.when, value: "2 Days", label: "Programme duration" },
  { tone: TONE.when, value: "10 Hours", label: "Experiential learning" },
  { tone: TONE.who, value: "8–12", label: "Target classes" },
  { tone: TONE.learn, value: "5 Skills", label: "Core development areas" },
];

const llfSkills = ["Communication", "Critical Thinking", "Leadership", "Passion Projects", "Creativity"];

/* ============================================================
   PAGE COMPONENT
   ============================================================ */

/* ——— Leadership Lab Forward visual ———
   Phones: the wide strip. md+: a sharp 1680px crop of the original (assets-src/leadership/llf-hero.jpg).
   If a photo is missing, a neumorphic skill-tile composition is shown. */
const llfTiles = [
  { icon: <MessageCircle size={26} />, label: "Communication", tint: "text-violet-600" },
  { icon: <Brain size={26} />, label: "Critical Thinking", tint: "text-sky-600" },
  { icon: <Users size={26} />, label: "Leadership", tint: "text-emerald-600" },
  { icon: <Compass size={26} />, label: "Passion Projects", tint: "text-amber-600" },
  { icon: <Sparkles size={26} />, label: "Creativity", tint: "text-fuchsia-600" },
];

const LlfVisual = ({ className }: { className?: string }) => {
  const [useFallback, setUseFallback] = useState(false);
  if (!useFallback) {
    return (
      <picture className={cn("block md:rounded-neo-card md:p-2.5 md:neo-surface", className)}>
        <source media="(min-width: 768px)" srcSet="/leadership/llf-audience.webp" width={1680} height={1120} />
        <img
          src="/leadership/llf-hero2.webp"
          width={1200}
          height={355}
          loading="lazy"
          alt="School students seated in a lecture theatre during a talk"
          className="block w-full h-[24rem] max-md:h-40 max-lg:h-80 object-cover rounded-[1.375rem] max-md:rounded-neo-btn"
          onError={() => setUseFallback(true)}
        />
      </picture>
    );
  }
  return (
    <div className="neo-inset rounded-neo-card p-5 md:p-6 grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
      {llfTiles.map((t, i) => (
        <div
          key={t.label}
          className={cn(
            "neo-surface rounded-neo-btn p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[110px]",
            i === 4 && "col-span-2 md:col-span-1"
          )}
        >
          <span className={t.tint}>{t.icon}</span>
          <span className="text-neo-fg text-xs font-semibold leading-tight">{t.label}</span>
        </div>
      ))}
    </div>
  );
};

const packageIncludes: Record<string, string[]> = {
  "pkg-llf": [
    "Communication and public speaking.",
    "Critical and creative thinking.",
    "Leadership and teamwork.",
    "Decision-making and problem-solving.",
    "Introduction to Passion Projects.",
  ],
  "pkg-passion": [
    "Volunteering.",
    "Internship.",
    "Skill Sharing.",
    "Build & Create.",
    "Research & Survey.",
    "Entrepreneurship.",
    "Mentoring, guidance, and project documentation.",
    "Final project presentation and portfolio development.",
  ],
  "pkg-annual": [
    "Two-Day Leadership Lab Forward Workshop.",
    "Complete Passion Projects Programme.",
    "One-Year CC Club (Consistent Communicators Club) membership.",
    "Access to all TCA online courses.",
    "Continued learning, mentoring, and development opportunities.",
  ],
};

const packageMeta: Record<string, { label: string; unit: string }> = {
  "pkg-llf": { label: "Package 01 · Entry Programme", unit: "Per student · 10 hours of experiential learning" },
  "pkg-passion": { label: "Package 02 · Project-Based Development", unit: "Per student · Programme fee" },
  "pkg-annual": { label: "Package 03 · Premium Annual Membership", unit: "Per student · Annual programme fee" },
};

/* Hero: what is on this page, with length and price, linking to each section. */
const pageOfferings: { id: string; name: string; note: string; marks: [string, Tone][]; price: number }[] = [
  { id: "workshop", name: "Two-Day Workshop", note: "2 days, online or offline", marks: [["2 days, online or offline", "when"]], price: PACKAGES[0].price },
  { id: "leadership-lab-forward", name: "Leadership Lab Forward", note: "10 hours, Classes 8–12", marks: [["10 hours", "when"], ["Classes 8–12", "who"]], price: PACKAGES[0].price },
  { id: "passion-projects", name: "Passion Projects", note: "Six levels, from ideas to impact", marks: [], price: PACKAGES[1].price },
  { id: "packages", name: "Annual Programme", note: "1 year, workshop and projects", marks: [["1 year", "when"]], price: PACKAGES[2].price },
];

const discountPolicy: ReactNode[] = [
  <><strong className="text-tone-price">Early Bird:</strong> registration and advance payment before the announced deadline{isEarlyBirdOpen() ? "" : " (now closed)"}.</>,
  <><strong className="text-tone-price">Twins / Siblings:</strong> both children must enrol in the same programme; the discount applies to both.</>,
  <><strong className="text-tone-price">School Discount:</strong> minimum <span className="text-tone-who">10 students</span> from one school, based on confirmed registrations and advance payments.</>,
  <><strong className="text-tone-price">Institutional Partnership:</strong> custom quotation for <span className="text-tone-who">20+ students</span> — <a href="/contact" className="text-primary-dark underline">contact us</a>.</>,
  <>Discounts are not cumulative — only one can be availed. Taxes, if applicable, are communicated separately.</>,
];

const instalmentNote = (
  <>
    The annual package is a significant commitment, so flexible instalment options are
    being finalised. To discuss an instalment plan, please{" "}
    <a href="/contact" className="text-primary-dark underline">get in touch</a>.
  </>
);

const DiscountTable = ({ pkg, className }: { pkg: (typeof PACKAGES)[number]; className?: string }) => (
  <table className={cn("w-full text-xs", className)}>
    <thead>
      <tr className="text-neo-muted text-left">
        <th className="font-medium pb-1">Category</th>
        <th className="font-medium pb-1 text-right">Off</th>
        <th className="font-medium pb-1 text-right">Payable</th>
      </tr>
    </thead>
    <tbody>
      {pkg.discounts.map((d) => (
        <tr key={d.type} className="text-neo-fg">
          <td className="py-0.5">
            {d.label}
            {d.type === "sibling" && <span className="max-md:hidden text-neo-muted"> (each)</span>}
          </td>
          <td className="py-0.5 text-right text-tone-price">{d.bps / 100}%</td>
          <td className="py-0.5 text-right font-semibold text-tone-price">
            {formatINR(applyDiscount(pkg.price, d.bps))}
            {d.type === "sibling" && <span className="md:hidden text-neo-muted font-normal"> each</span>}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

/* Phones: name, price and Enrol always visible; what is included and the discounts open in place. */
const PhonePackageCard = ({ pkg, onEnrol }: { pkg: (typeof PACKAGES)[number]; onEnrol: () => void }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const featured = pkg.id === "pkg-annual";
  const meta = packageMeta[pkg.id];
  const unit = meta.unit.split(" · ")[0];
  return (
    <article className={cn("neo-surface rounded-xl p-4", featured && "ring-2 ring-neo-accent/30")}>
      <p className="flex flex-wrap items-center justify-between gap-x-2 text-[13px] font-semibold text-primary-dark">
        {meta.label.split(" · ")[1]}
        {featured && <span className="-my-0.5 rounded-full bg-primary/10 px-2 py-0.5">Most complete</span>}
      </p>
      <div className="mt-0.5 flex items-start justify-between gap-3">
        <h3 className="text-[17px] font-bold leading-snug text-tone-ink text-balance">{pkg.name}</h3>
        <p className="shrink-0 text-right text-xl font-bold leading-snug text-tone-price">
          {formatINR(pkg.price)}
          <span className="block text-[13px] font-normal text-neo-muted">{unit}</span>
        </p>
      </div>
      <p className="mt-1 text-[13px] leading-snug text-neo-muted">{pkg.tagline}</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-neo-inner text-sm font-semibold text-neo-accent-deep outline-none focus-visible:shadow-neo-focus"
        >
          What's included
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={cn("transition-transform duration-200", open && "rotate-180")}
          />
        </button>
        <NeumorphicButton onClick={onEnrol} aria-label={`Enrol now: ${pkg.name}`} className="shrink-0">
          Enrol Now
        </NeumorphicButton>
      </div>
      <div id={id} hidden={!open} className="mt-3 border-t border-neo-fg/10 pt-3">
        <p className="mb-2 text-[13px] text-neo-muted"><Facts text={meta.unit} marks={[["10 hours", "when"]]} /></p>
        <PhoneList items={packageIncludes[pkg.id]} />
        <p className="mb-1.5 mt-4 flex items-center gap-1.5 text-sm font-semibold text-tone-ink">
          <Tag size={14} aria-hidden="true" className="text-tone-price" /> Discounts
        </p>
        <DiscountTable pkg={pkg} className="text-[13px]" />
      </div>
    </article>
  );
};
/* md+: one of the six levels, with its step of the Passion Projects Journey. */
const LevelCard = ({
  level,
  journey,
}: {
  level: (typeof passionProjectLevels)[number];
  journey: (typeof passionJourney)[number];
}) => (
  <li className="neo-surface relative overflow-hidden rounded-xl p-5">
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60", level.color)} />
    <div className="relative">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={cn("mt-0.5 shrink-0", level.accentColor)}>{level.icon}</span>
        <div className="min-w-0 flex-1">
          <h4 className="text-lg font-bold leading-snug text-tone-ink">{level.level}. {level.name}</h4>
          <p className="text-[15px] leading-snug text-neo-muted">{level.tagline}</p>
        </div>
        <span className={cn("text-sm font-bold leading-6", level.textColor)}>
          {journey.word.charAt(0) + journey.word.slice(1).toLowerCase()}
        </span>
      </div>
      <p className={cn("mt-3 font-semibold leading-snug", level.textColor)}>{journey.desc.split(" – ")[1]}</p>
      <p className="mt-1.5 text-[15px] leading-normal text-neo-muted">{level.objective}</p>
    </div>
  </li>
);

/* md+: one column of the package comparison. From lg the four blocks share row lines (subgrid);
   on tablets each package is a two-by-two block. */
const PackageColumn = ({ pkg, onEnrol }: { pkg: (typeof PACKAGES)[number]; onEnrol: () => void }) => {
  const featured = pkg.id === "pkg-annual";
  const meta = packageMeta[pkg.id];
  return (
    <article className={cn("grid gap-x-8 gap-y-5 rounded-neo-card p-6 neo-surface max-lg:grid-cols-2 lg:row-span-4 lg:grid-rows-subgrid")}>
      <div>
        <p className="text-sm font-semibold text-primary-dark">{meta.label}</p>
        <h3 className="mt-1 text-xl font-bold leading-snug text-tone-ink">{pkg.name}</h3>
        <p className="mt-0.5 text-[15px] leading-snug text-neo-muted">{pkg.tagline}</p>
      </div>
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-3">
          <p className="text-4xl font-bold leading-none text-tone-price">{formatINR(pkg.price)}</p>
          {featured && <span className="rounded-full px-3 py-1 text-sm font-semibold text-primary-dark neo-inset-sm">Most complete</span>}
        </div>
        <p className="mb-4 mt-1.5 text-sm text-neo-muted"><Facts text={meta.unit} marks={[["10 hours", "when"]]} /></p>
        <NeumorphicButton onClick={onEnrol} aria-label={`Enrol now: ${pkg.name}`} className="mt-auto w-full">
          Enrol Now
        </NeumorphicButton>
      </div>
      <div className="border-t border-neo-fg/10 pt-4">
        <h4 className="mb-2.5 font-semibold text-tone-ink">{featured ? "Includes" : "Programme includes"}</h4>
        {/* Short items pair up, so the longest list is no taller than the others */}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[15px] leading-snug text-neo-muted">
          {packageIncludes[pkg.id].map((inc) => (
            <li key={inc} className={cn("flex items-start gap-2", inc.length > 18 && "col-span-2")}>
              <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-tone-learn" />
              {inc}
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-neo-fg/10 pt-4">
        <h4 className="mb-2 font-semibold text-tone-ink">Discounts</h4>
        <DiscountTable pkg={pkg} className="text-[15px] [&_td]:px-0 [&_td]:py-1 [&_th]:px-0" />
      </div>
    </article>
  );
};
const LeadershipBentoForwardProgram = () => {
  // Phones: the optional half of the enquiry form starts collapsed.
  const [showMoreFields, setShowMoreFields] = useState(false);

  // ——— Payment modal ———
  const [payProduct, setPayProduct] = useState<string | null>(null);

  // ——— Form state ———
  const emptyForm: LBFPFormData = {
    name: "",
    email: "",
    phone: "",
    city: "",
    background: "",
    offering: YEARLY_PACKAGE,
    mode: "Online",
    date: "",
    message: "",
  };
  const [form, setForm] = useState<LBFPFormData>(emptyForm);
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const setMode = (mode: DeliveryMode) => setForm((prev) => ({ ...prev, mode }));
  const setDate = (date: string) => setForm((prev) => ({ ...prev, date }));
  const dateLabel = (v: string) =>
    WORKSHOP_DATES.find((d) => d.value === v)?.label ?? "";

  const scrollToForm = () => {
    document
      .getElementById("lbfp-enquiry-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus("loading");
    setErrorMessage("");

    let emailStatus: "sent" | "failed" = "failed";
    const payload = { ...form, offering: YEARLY_PACKAGE, date: dateLabel(form.date) };

    try {
      // 1. Save to Firestore first
      await addDoc(collection(db, "lbfpEnquiries"), {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        city: payload.city,
        background: payload.background,
        offering: payload.offering,
        mode: payload.mode,
        preferredDate: payload.date,
        message: payload.message,
        emailStatus: "pending",
        createdAt: serverTimestamp(),
      });

      // 2. Send email via API — failure does NOT block success
      try {
        const res = await fetch("/api/lbfp-enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          emailStatus = "sent";
        } else {
          console.warn("LBFP email API returned non-OK status:", res.status);
        }
      } catch (emailErr) {
        console.error("LBFP enquiry email error:", emailErr);
      }

      // 3. Log email status (non-blocking)
      console.info("LBFP enquiry email status:", emailStatus);

      trackEvent("generate_lead", { form: "lbfp_enquiry" });
      setFormStatus("success");
      setForm({ ...emptyForm, mode: form.mode, date: form.date });
    } catch (err) {
      console.error("LBFP enquiry Firestore error:", err);
      setErrorMessage(
        "Something went wrong. Please try again or email us directly."
      );
      setFormStatus("error");
    }
  };

  /* ——— Input class helper ——— */
  const inputClass =
    "w-full min-h-11 px-4 py-2.5 rounded-neo-btn bg-neo-base shadow-neo-inset text-neo-fg text-[15px] max-md:text-base placeholder:text-neo-placeholder focus:outline-none focus:shadow-neo-focus transition-shadow duration-200";
  const labelClass = "block text-neo-fg text-sm max-md:text-[13px] max-md:leading-4 font-semibold mb-1.5 max-md:mb-1";
  const fieldIconClass = "pointer-events-none absolute left-3 top-3.5 text-neo-muted max-md:hidden";


  return (
    <div className="min-h-screen bg-neo-base overflow-x-hidden">
      <SEO
        {...routeSeo("/lbfp")}
      />
      <Navbar />
      <SectionNav
        sections={LBFP_SECTIONS}
        accentColor="#9C37FC"
        textColor="#6B7280"
        markerColor="#A3B1C6"
        offset={90}
      />
      <MobileSectionNav sections={LBFP_SECTIONS} label="LBFP sections" />

      <ClayMain>
        {/* ================================================================
            HERO
            ================================================================ */}
        {/* Ambient-blob canvas: wraps everything above the form so the blobs bleed behind it
            (the hero itself is only #lbfp-hero below). */}
        <div className="pb-8 max-md:pb-0 md:pb-0 relative overflow-hidden">
          {/* Ambient blobs */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-3 -left-32 w-[480px] h-[480px] rounded-full bg-primary/10 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-100 right-0 w-[320px] h-[320px] rounded-full bg-accent/10 blur-3xl"
          />

          <div id="lbfp-hero" className="pt-36 pb-4 max-md:pb-0 max-md:pt-[4.5rem]">
          <div className="container mx-auto px-4 max-sm:px-5 relative z-10 md:grid md:gap-10 lg:grid-cols-[minmax(0,1fr)_27rem] xl:grid-cols-[minmax(0,1fr)_35rem] lg:gap-14 lg:items-center">
            {/* Programme badge
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="inline-flex items-center gap-2 neo-inset rounded-full px-5 py-2 mb-6"
            >
              <Award size={15} className="text-neo-accent" />
              <span className="text-primary-dark text-sm font-semibold tracking-wide uppercase">
                Lead with Unparalleled Confidence
              </span>
            </motion.div> */}

            <div>
            <AnimatedHeading as="h1" className="text-tone-ink mb-4 max-md:mb-2">
              Leadership{" "}
              <br className="max-lg:hidden" />
              <span className="text-gradient">Bento Forward</span> Program
            </AnimatedHeading>

            <p
              className="text-neo-muted text-lg max-md:text-[15px] leading-relaxed max-md:leading-normal max-w-[60ch]"
            >
              The LBFP is a cohort-based programme that equips emerging leaders
              with the mindsets, skills, and frameworks to drive real impact —
              through an immersive <span className="font-semibold text-tone-ink">two-day workshop</span> and long-form{" "}
              <span className="font-semibold text-tone-ink">passion projects</span>.
            </p>
            <NeumorphicButton onClick={scrollToForm} size="lg" className="max-md:hidden mt-7">
              Send an enquiry
              <ArrowRight size={18} />
            </NeumorphicButton>
            </div>
            {/* Phones: the page at a glance */}
            <nav aria-label="Programmes on this page" className="md:hidden mt-4">
              <ul className="neo-surface rounded-xl px-4 divide-y divide-neo-fg/10">
                {pageOfferings.map((o) => (
                  <li key={o.id}>
                    <a
                      href={`#${o.id}`}
                      className="flex min-h-12 items-center gap-2 py-1.5 rounded-neo-inner outline-none focus-visible:shadow-neo-focus"
                    >
                      <span className="flex-1 min-w-0">
                        <span className="block text-base font-semibold leading-snug text-tone-ink">{o.name}</span>
                        <span className="block text-[13px] leading-snug text-neo-muted"><Facts text={o.note} marks={o.marks} /></span>
                      </span>
                      <span className="text-[15px] font-semibold text-tone-price">{formatINR(o.price)}</span>
                      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-neo-muted" />
                    </a>
                  </li>
                ))}
              </ul>
              <NeumorphicButton onClick={scrollToForm} className="mt-4 w-full">
                Send an enquiry
              </NeumorphicButton>
            </nav>
            {/* md+: the same overview, everything readable without a tap */}
            <nav aria-label="Programmes on this page" className="max-md:hidden">
              <ul className="neo-surface rounded-xl px-6 py-2 divide-y divide-neo-fg/10">
                {pageOfferings.map((o) => (
                  <li key={o.id}>
                    <a
                      href={`#${o.id}`}
                      className="group grid min-h-[4.5rem] grid-cols-[1fr_auto_auto] items-center gap-x-4 rounded-neo-inner py-3 outline-none focus-visible:shadow-neo-focus"
                    >
                      <span className="min-w-0">
                        <span className="block text-lg font-semibold leading-snug text-tone-ink transition-colors group-hover:text-primary-dark">{o.name}</span>
                        <span className="block text-[15px] leading-snug text-neo-muted"><Facts text={o.note} marks={o.marks} /></span>
                      </span>
                      <span className="text-xl font-bold text-tone-price">{formatINR(o.price)}</span>
                      <ChevronRight size={18} aria-hidden="true" className="text-neo-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          </div>


        {/* ================================================================
            SECTION 1 — TWO-DAY WORKSHOP
            ================================================================ */}
        <SectionWrapper id="workshop" variant="default" className="max-md:scroll-mt-10 max-md:pb-6 md:scroll-mt-12">

          <div className="md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-8 xl:grid-cols-[minmax(0,1fr)_23.5rem]">
          <div className="min-w-0 max-xl:col-span-2">
          <AnimatedHeading className="text-tone-ink mb-3 max-md:mb-2">
            Two-Day Leadership{" "}
            <span className="text-gradient">Workshop</span>
          </AnimatedHeading>

          <p className="text-neo-muted max-md:text-[15px] max-md:leading-normal max-w-[70ch] mb-5 max-md:mb-4">
            An intensive, hands-on <strong className="text-tone-when">2-day</strong> experience
            designed to shift your leadership identity and equip you with
            tools you'll use for life.
          </p>

          {/* ——— Phones: one booking card, then the details as rows ——— */}
          <div className="md:hidden">
            <div className="neo-surface rounded-xl p-4">
              <dl className="mb-3 grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-1.5 text-sm leading-snug">
                {workshopDetails.map((d) => (
                  <Fragment key={d.label}>
                    <dt className="flex items-start gap-1.5 text-neo-muted">
                      <span aria-hidden="true" className={cn("mt-0.5 shrink-0 [&>svg]:h-[15px] [&>svg]:w-[15px]", d.tone)}>{d.icon}</span>
                      {d.label}
                    </dt>
                    <dd className="font-medium text-tone-ink">{d.value}</dd>
                  </Fragment>
                ))}
              </dl>
              <div className="space-y-3 border-t border-neo-fg/10 pt-3">
                <div className="grid grid-cols-[3.25rem_1fr] items-center gap-2">
                  <span id="lbfp-phone-mode-label" className="text-sm text-neo-muted">Mode</span>
                  <ModeRadioGroup value={form.mode} onChange={setMode} labelledBy="lbfp-phone-mode-label" />
                </div>
                <div className="grid grid-cols-[3.25rem_1fr] items-center gap-2">
                  <label htmlFor="lbfp-phone-date" className="text-sm text-neo-muted">Dates</label>
                  <select
                    id="lbfp-phone-date"
                    value={form.date}
                    onChange={(e) => setDate(e.target.value)}
                    className={cn(inputClass, "px-3")}
                  >
                    <option value="">Select dates</option>
                    {WORKSHOP_DATES.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <NeumorphicButton onClick={() => setPayProduct("pkg-llf")} className="mt-4 w-full max-sm:px-4">
                Enrol in the Workshop · {formatINR(PACKAGES[0].price)}
              </NeumorphicButton>
            </div>
            <PhoneAccordion
              className="mt-3"
              rows={[
                { id: "day-1", icon: <Calendar size={18} />, tone: TONE.when, title: "Day 1 schedule", meta: dayHours(day1Schedule), content: <PhoneSchedule schedule={day1Schedule} /> },
                { id: "day-2", icon: <Calendar size={18} />, tone: TONE.when, title: "Day 2 schedule", meta: dayHours(day2Schedule), content: <PhoneSchedule schedule={day2Schedule} /> },
                { id: "objectives", icon: <Target size={18} />, tone: TONE.learn, title: "Learning objectives", content: <PhoneList items={workshopObjectives} /> },
                { id: "audience", icon: <Users size={18} />, tone: TONE.who, title: "Intended audience", content: <PhoneList tone="who" items={workshopAudience} /> },
              ]}
            />
          </div>

          {/* ——— md+: both days side by side; who it is for and what it teaches below ——— */}
          <div className="max-md:hidden neo-surface rounded-xl p-6 grid grid-cols-2 gap-x-10">
            <DayTable day={1} schedule={day1Schedule} />
            <DayTable day={2} schedule={day2Schedule} />
          </div>
          </div>

          {/* ——— md+: booking card (right column from xl) ——— */}
          <aside aria-labelledby="lbfp-details-title" className="max-md:hidden neo-surface rounded-xl p-6 max-xl:col-span-2 max-xl:grid max-xl:grid-cols-2 max-xl:gap-x-10 xl:flex xl:flex-col">
            <div>
              <h3 id="lbfp-details-title" className="mb-2 text-xl font-bold text-tone-ink">Workshop Details</h3>
              <dl className="divide-y divide-neo-fg/10">
                {workshopDetails.map((d) => (
                  <div key={d.label} className="grid grid-cols-[7.25rem_1fr] gap-x-2 py-3 text-[15px] leading-snug">
                    <dt className="flex items-start gap-2 text-neo-muted">
                      <span aria-hidden="true" className={cn("mt-px shrink-0 [&>svg]:h-4 [&>svg]:w-4", d.tone)}>{d.icon}</span>
                      {d.label}
                    </dt>
                    <dd className="font-medium text-tone-ink">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col gap-4 xl:mt-auto xl:border-t xl:border-neo-fg/10 xl:pt-4">
              <div>
                <p id="lbfp-details-mode-label" className="mb-1.5 text-[15px] text-neo-muted">Mode</p>
                <ModeRadioGroup value={form.mode} onChange={setMode} labelledBy="lbfp-details-mode-label" />
              </div>
              <div>
                <label htmlFor="lbfp-details-date" className="mb-1.5 block text-[15px] text-neo-muted">Dates</label>
                <select
                  id="lbfp-details-date"
                  value={form.date}
                  onChange={(e) => setDate(e.target.value)}
                  className={cn(inputClass, "px-3")}
                >
                  <option value="">Select your preferred dates</option>
                  {WORKSHOP_DATES.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
              <NeumorphicButton onClick={() => setPayProduct("pkg-llf")} className="mt-1 w-full px-4">
                Enrol in the Workshop · {formatINR(PACKAGES[0].price)}
              </NeumorphicButton>
            </div>
          </aside>

          <div className="max-md:hidden rounded-xl px-6 py-5 neo-inset">
            <h3 className="mb-3 text-xl font-bold text-tone-ink">Learning Objectives</h3>
            <TickList items={workshopObjectives} className="xl:grid xl:grid-cols-2 xl:gap-x-10 xl:gap-y-2.5 xl:space-y-0" />
          </div>
          <div className="max-md:hidden rounded-xl px-6 py-5 neo-inset">
            <h3 className="mb-3 text-xl font-bold text-tone-ink">Intended Audience</h3>
            <ul className="list-disc space-y-2 pl-5 leading-snug text-neo-muted marker:text-tone-who">
              {workshopAudience.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          </div>

        </SectionWrapper>

        {/* ================================================================
            SECTION 2 — LEADERSHIP LAB FORWARD (FLAGSHIP)
            ================================================================ */}
        <SectionWrapper id="leadership-lab-forward" variant="default" className="max-md:scroll-mt-11 max-md:pt-7 max-md:bg-section-purple md:pt-8 md:scroll-mt-[4.5rem]">
            {/* No outer card: the content sits straight on the page */}
            <NeumorphicCard className="p-0 max-sm:p-0 max-md:bg-transparent max-md:shadow-none md:bg-transparent md:shadow-none rounded-none max-sm:rounded-none">
              {/* lg+: photo on the left, these five rows centred beside it */}
              <div className="lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto_auto_auto_1fr] lg:gap-x-12 lg:[&>*:not(:nth-child(3))]:col-start-2">
              <h2 className="text-tone-ink font-bold text-[1.625rem] leading-tight md:text-4xl lg:text-[2.75rem] lg:leading-[1.1] tracking-tight lg:self-end">
                Leadership Lab <span className="text-gradient">Forward</span>
              </h2>
              <p className="text-neo-accent-mid font-semibold text-lg leading-snug mt-2 mb-5 lg:mb-0 max-md:text-[15px] max-md:leading-snug max-md:mt-1 max-md:mb-3">
                <span className="block">TCA Flagship Programme</span>
                Learn. Lead. Create Impact.
              </p>

              <LlfVisual className="lg:col-start-1 lg:row-start-1 lg:row-span-5" />

              <p className="text-tone-ink font-semibold mt-5 max-md:mt-3 max-md:text-[15px] max-md:leading-snug">
                A <span className="text-tone-when">two-day</span> experiential journey for students of <span className="text-tone-who">Classes 8–12</span>.
              </p>
              <div className="flex flex-wrap gap-2 mt-3 max-md:mt-2 max-md:gap-1.5">
                {llfSkills.map((s) => (
                  <span key={s} className="rounded-full px-3 py-1 font-medium text-tone-learn neo-inset-sm text-sm max-md:px-2.5 max-md:text-[13px] max-md:leading-4">
                    {s}
                  </span>
                ))}
              </div>
              <div className="max-md:hidden mt-6 lg:self-start">
                <NeumorphicButton onClick={() => setPayProduct("pkg-llf")} size="lg">
                  Enrol · {formatINR(PACKAGES[0].price)}
                  <ArrowRight size={18} />
                </NeumorphicButton>
              </div>
              </div>

              {/* Programme at a glance */}
              <h3 className="sr-only">Programme at a glance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 md:mt-8 md:py-5 md:neo-surface md:rounded-xl md:divide-x md:divide-neo-fg/10 max-md:gap-x-4 max-md:gap-y-2.5 max-md:mt-3 max-md:border-t max-md:border-neo-fg/10 max-md:pt-3">
                {llfGlance.map((g) => (
                  <div key={g.label} className="md:px-6">
                    <p className={cn("font-bold text-2xl max-md:text-lg max-md:leading-tight", g.tone)}>{g.value}</p>
                    <p className="text-neo-muted text-sm max-md:text-[13px] max-md:leading-4">{g.label}</p>
                  </div>
                ))}
              </div>

              <PhoneAccordion
                className="mt-4"
                rows={[
                  {
                    id: "highlights",
                    title: "Programme highlights",
                    icon: <Star size={18} />,
                    tone: TONE.learn,
                    sub: <Facts text="Format: Two-Day Conclave · Grades 8–12" marks={[["Two-Day", "when"], ["Grades 8–12", "who"]]} />,
                    content: <PhoneList items={llfHighlights} />,
                  },
                  {
                    id: "results",
                    title: "Programme results",
                    icon: <Target size={18} />,
                    tone: TONE.learn,
                    sub: "By the end, students will be able to:",
                    content: (
                      <ol className="list-decimal space-y-2 pl-5 leading-snug marker:font-semibold marker:text-tone-learn">
                        {llfResults.map((r) => (
                          <li key={r.title}>
                            <strong className="text-tone-learn">{r.title}:</strong> {r.text}
                          </li>
                        ))}
                      </ol>
                    ),
                  },
                ]}
              />

              <div className="max-md:hidden grid gap-6 mt-6 lg:grid-cols-[23.5rem_minmax(0,1fr)]">
                {/* Highlights */}
                <div className="rounded-xl p-6 neo-surface">
                  <h3 className="text-xl font-bold text-tone-ink">Programme Highlights</h3>
                  <p className="mb-4 mt-0.5 text-sm text-neo-muted">
                    <Facts text="Format: Two-Day Conclave · Grades 8–12" marks={[["Two-Day", "when"], ["Grades 8–12", "who"]]} />
                  </p>
                  <TickList items={llfHighlights} />
                </div>

                {/* Results */}
                <div className="rounded-xl p-6 neo-surface">
                  <h3 className="text-xl font-bold text-tone-ink">Programme Results</h3>
                  <p className="mb-4 mt-0.5 text-sm text-neo-muted">By the end, students will be able to:</p>
                  <ol className="grid grid-cols-2 gap-x-8 gap-y-4">
                    {llfResults.map((r, i) => (
                      <li key={r.title} className="grid grid-cols-[1.25rem_1fr] gap-x-2 last:col-span-2">
                        <span aria-hidden="true" className="font-semibold tabular-nums text-tone-learn">{i + 1}</span>
                        <span className="text-[15px] leading-normal text-neo-muted">
                          <strong className="block text-base font-semibold leading-snug text-tone-learn">{r.title}</strong>
                          {r.text}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="md:hidden text-center mt-4">
                <NeumorphicButton onClick={() => setPayProduct("pkg-llf")} size="lg" className="max-md:w-full">
                  Enrol · {formatINR(PACKAGES[0].price)}
                  <ArrowRight size={18} />
                </NeumorphicButton>
              </div>
            </NeumorphicCard>
        </SectionWrapper>

        {/* ================================================================
            SECTION 3 — PASSION PROJECTS (six levels)
            ================================================================ */}
          <SectionWrapper id="passion-projects" variant="purple" className="!overflow-x-clip !overflow-y-visible max-md:scroll-mt-14 max-md:mx-0 max-md:rounded-none max-md:bg-none max-md:px-1 max-md:pt-4 max-md:pb-6 max-sm:rounded-none max-sm:px-5 md:mx-0 md:rounded-none md:px-0 md:py-14 md:scroll-mt-12">
              <div className="md:mb-6 lg:grid lg:grid-cols-2 lg:items-end lg:gap-12">
                <div>
                  <AnimatedHeading className="text-tone-ink mb-2 max-md:mb-1">
                    TCA – Passion <span className="text-gradient">Projects</span>
                  </AnimatedHeading>
                  <p className="text-neo-accent-mid font-semibold max-lg:mb-3 max-md:mb-2 max-md:text-[15px] max-md:leading-snug">
                    Six Levels of Experiential Learning | From Ideas to Impact
                  </p>
                </div>

                <p className="text-neo-muted max-md:text-[15px] max-md:leading-normal max-w-[70ch] max-md:mb-4">
                  Passion Projects at The Consistent Academy empower students to explore their
                  interests, develop practical skills, identify real-world challenges, and create
                  meaningful contributions to society.
                </p>
              </div>

              {/* Six levels */}
              <h3 className="sr-only">The Six Levels of Passion Projects</h3>
              {/* Phones: one list, tap a level for its objective; md+: a grid. Each level carries
                  its step of the Passion Projects Journey. */}
              <PhoneAccordion
                rows={passionProjectLevels.map((level, i) => ({
                  id: level.id,
                  icon: level.icon,
                  tone: level.accentColor,
                  title: `${level.level}. ${level.name}`,
                  sub: level.tagline,
                  content: (
                    <>
                      <p className={cn("mb-1 font-semibold", level.textColor)}>{passionJourney[i].desc.split(" – ")[1]}</p>
                      <p>{level.objective}</p>
                    </>
                  ),
                }))}
              />
              <ol className="hidden md:grid grid-cols-2 xl:grid-cols-3 gap-5">
                {passionProjectLevels.map((level, i) => (
                  <LevelCard key={level.id} level={level} journey={passionJourney[i]} />
                ))}
              </ol>
              {/* Philosophy */}
              <PhoneAccordion
                className="my-3"
                rows={[
                  {
                    id: "philosophy",
                    icon: <Lightbulb size={18} />,
                    title: "The TCA Philosophy",
                    content: (
                      <>
                        <p className="mb-2">{philosophy}</p>
                        <p className="mb-1.5 font-semibold text-tone-ink">
                          Every Passion Project should leave the student with three things:
                        </p>
                        <PhoneList items={philosophyOutcomes} />
                      </>
                    ),
                  },
                ]}
              />
              <div className="max-md:hidden neo-inset mt-6 grid items-center gap-x-10 gap-y-5 rounded-xl p-6 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_auto_auto]">
                <div>
                  <h3 className="mb-1 text-lg font-bold text-tone-ink">The TCA Philosophy</h3>
                  <p className="text-neo-muted">{philosophy}</p>
                </div>
                <div>
                  <p className="mb-1.5 font-semibold text-tone-ink">
                    Every Passion Project should leave the student with three things:
                  </p>
                  <TickList items={philosophyOutcomes} className="space-y-1" />
                </div>
                <NeumorphicButton onClick={() => setPayProduct("pkg-passion")} className="justify-self-start px-7">
                  Enrol in Passion Projects · {formatINR(PACKAGES[1].price)}
                </NeumorphicButton>
              </div>

              <div className="md:hidden text-center">
                <NeumorphicButton onClick={() => setPayProduct("pkg-passion")} size="lg" className="max-md:w-full max-sm:px-4">
                  Enrol in Passion Projects · {formatINR(PACKAGES[1].price)}
                </NeumorphicButton>
              </div>
          </SectionWrapper>

        {/* ================================================================
            SECTION 4 — PACKAGES & PRICING
            ================================================================ */}
        <SectionWrapper id="packages" variant="default" className="max-md:scroll-mt-11 max-md:pt-7 max-md:bg-section-purple md:scroll-mt-12">
            <AnimatedHeading className="text-tone-ink mb-3 max-md:mb-2">
              Leadership &amp; Future-Ready <span className="text-gradient">Learning Packages</span>
            </AnimatedHeading>
            <p className="text-neo-muted max-md:text-[15px] max-w-2xl mb-6 max-md:mb-4">
              A structured development journey from self-discovery to real-world impact — more than
              workshops: a complete student-development ecosystem.
            </p>

            {/* Phones: short stacked cards, all three prices in view together; md+: one raised card each, rows aligned for comparison */}
            <div className="md:hidden space-y-3">
              {PACKAGES.map((pkg) => (
                <PhonePackageCard key={pkg.id} pkg={pkg} onEnrol={() => setPayProduct(pkg.id)} />
              ))}
            </div>
            <div className="hidden md:grid gap-6 lg:grid-cols-3 lg:grid-rows-[repeat(4,auto)]">
              {PACKAGES.map((pkg) => (
                <PackageColumn key={pkg.id} pkg={pkg} onEnrol={() => setPayProduct(pkg.id)} />
              ))}
            </div>

            {/* Policy + instalments */}
            <PhoneAccordion
              className="mt-3"
              rows={[
                { id: "policy", icon: <Tag size={18} />, tone: TONE.price, title: "Discount policy", content: <PhoneList tone="price" items={discountPolicy} /> },
                {
                  id: "annual",
                  icon: <Wallet size={18} />,
                  tone: TONE.price,
                  title: "Annual payment options",
                  content: (
                    <>
                      <p className="mb-1.5">
                        <strong className="text-base text-tone-price">{formatINR(PACKAGES[2].price)}</strong> Standard annual programme fee.
                      </p>
                      <p>{instalmentNote}</p>
                    </>
                  ),
                },
              ]}
            />
            <div className="max-md:hidden mt-8 grid gap-6 lg:grid-cols-3">
              <div className="rounded-xl px-6 py-5 neo-inset lg:col-span-2">
                <h3 className="mb-3 text-lg font-bold text-tone-ink">Discount Policy</h3>
                <ul className="grid gap-x-8 gap-y-3 text-[15px] leading-normal text-neo-muted lg:grid-cols-2 lg:[&>li:last-child]:col-span-2">
                  {discountPolicy.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl px-6 py-5 neo-inset">
                <h3 className="mb-3 text-lg font-bold text-tone-ink">Annual Programme Payment Options</h3>
                <p className="flex flex-wrap items-baseline gap-x-3 text-[15px] text-neo-muted">
                  <span className="text-2xl font-bold text-tone-price">{formatINR(PACKAGES[2].price)}</span>
                  Standard annual programme fee.
                </p>
                <p className="mt-2 text-[15px] leading-normal text-neo-muted">{instalmentNote}</p>
              </div>
            </div>
        </SectionWrapper>
      </div>

        {/* ================================================================
            SECTION 5 — REGISTRATION FORM
            ================================================================ */}
        <SectionWrapper id="lbfp-enquiry-form" variant="default" className="max-md:scroll-mt-14 max-md:pt-4 md:pt-8 md:scroll-mt-[4.5rem]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-md:gap-4 lg:gap-12 items-start">
              <div className="min-w-0 lg:col-span-5">
              <AnimatedHeading className="text-tone-ink mb-3 max-md:mb-2">
                Register Your <span className="text-gradient">Child Now !</span>
              </AnimatedHeading>

              <p className="text-neo-muted max-md:text-[15px] mb-6 max-md:mb-4 max-w-2xl">
                Fill in your details and our team will reach out with programme information and next steps.
              </p>

              {/* ——— Phones: slim summary (the full list is in the package card above) ——— */}
              <div className="md:hidden flex items-center justify-between gap-3">
                <p className="text-[13px] leading-snug text-neo-muted">
                  <span className="block text-[15px] font-semibold text-tone-ink">
                    Yearly Package · <span className="text-tone-price">{formatINR(PACKAGES[2].price)}</span>
                  </span>
                  {PACKAGES[2].name}
                </p>
                <NeumorphicButton
                  variant="secondary"
                  size="sm"
                  className="shrink-0 px-4"
                  aria-label="Enrol & Pay for the Yearly Package without the form"
                  onClick={() => setPayProduct("pkg-annual")}
                >
                  Enrol &amp; Pay
                </NeumorphicButton>
              </div>

              {/* ——— md+: programme summary, under the heading ——— */}
              <div className="max-md:hidden border-t border-neo-fg/10 pt-5">
                <p className="text-sm font-semibold text-primary-dark">Yearly Package</p>
                <h3 className="mt-1 text-xl font-bold leading-snug text-tone-ink">{PACKAGES[2].name}</h3>
                <p className="mt-0.5 text-neo-muted">{PACKAGES[2].tagline}</p>
                <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
                  <span className="text-3xl font-bold text-tone-price">{formatINR(PACKAGES[2].price)}</span>
                  <span className="text-sm text-neo-muted">{packageMeta["pkg-annual"].unit}</span>
                </p>
                <TickList items={packageIncludes["pkg-annual"]} className="mt-4" />
                <NeumorphicButton variant="secondary" className="mt-6" onClick={() => setPayProduct("pkg-annual")}>
                  Skip the form · Enrol &amp; Pay
                  <ArrowRight size={16} />
                </NeumorphicButton>
              </div>
              </div>

              {/* ——— Form (right column from lg) ——— */}
              <NeumorphicCard className="lg:col-span-7 p-6 md:p-8 max-md:p-4 rounded-xl max-sm:rounded-xl">
                {/* Success state */}
                <AnimatePresence>
                  {formStatus === "success" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                      className="text-center py-6 max-md:py-2"
                    >
                      <div className="neo-inset rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 size={32} className="text-neo-success" />
                      </div>
                      <h3 className="text-tone-ink font-bold text-2xl max-md:text-xl mb-2">Enquiry Received!</h3>
                      <p className="text-neo-muted text-sm max-w-sm mx-auto leading-relaxed">
                        Thank you for your interest in the Leadership Bento Forward Program. Our team will
                        review your submission and get back to you shortly.
                      </p>
                      <p className="mt-3 text-sm text-primary-dark flex justify-center items-center gap-1.5">
                        <Mail size={15} />
                        theconsistentacademy@gmail.com
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3 justify-center">
                        <NeumorphicButton onClick={() => setPayProduct("pkg-annual")}>
                          Ready to enrol? Pay now
                        </NeumorphicButton>
                        <NeumorphicButton variant="secondary" onClick={() => setFormStatus("idle")}>
                          Submit Another Enquiry
                        </NeumorphicButton>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {formStatus !== "success" && (
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-md:gap-3">
                    {/* Desktop (md+): fieldsets are display:contents, so every field sits in the
                        one form grid exactly as before. Phones: step 1 = required contact fields,
                        step 2 = the optional rest behind a disclosure. */}
                    <fieldset className="col-span-full min-w-0 grid grid-cols-[3fr_2fr] sm:grid-cols-2 gap-4 max-md:gap-3 max-md:gap-x-2 md:contents">
                      <legend className="sr-only">Contact details</legend>
                        <div className="max-sm:col-span-full">
                          <label htmlFor="lbfp-name" className={labelClass}>
                            Full Name <span aria-hidden="true" className="text-primary-dark">*</span>
                          </label>
                          <div className="relative">
                            <User className={fieldIconClass} size={15} aria-hidden="true" />
                            <input id="lbfp-name" type="text" name="name" autoComplete="name" required value={form.name} onChange={handleChange} placeholder="Your full name" className={cn(inputClass, "pl-9 max-md:pl-4 max-md:pr-2")} />
                          </div>
                        </div>
                        <div className="max-sm:col-span-full">
                          <label htmlFor="lbfp-email" className={labelClass}>
                            Email Address <span aria-hidden="true" className="text-primary-dark">*</span>
                          </label>
                          <div className="relative">
                            <Mail className={fieldIconClass} size={15} aria-hidden="true" />
                            <input id="lbfp-email" type="email" name="email" autoComplete="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className={cn(inputClass, "pl-9 max-md:pl-4 max-md:pr-2")} />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="lbfp-phone" className={labelClass}>
                            Phone Number <span aria-hidden="true" className="text-primary-dark">*</span>
                          </label>
                          <div className="relative">
                            <Phone className={fieldIconClass} size={15} aria-hidden="true" />
                            <input id="lbfp-phone" type="tel" name="phone" autoComplete="tel" required value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" className={cn(inputClass, "pl-9 max-md:pl-4 max-md:pr-2")} />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="lbfp-city" className={labelClass}>
                            City <span aria-hidden="true" className="text-primary-dark">*</span>
                          </label>
                          <div className="relative">
                            <MapPin className={fieldIconClass} size={15} aria-hidden="true" />
                            <input id="lbfp-city" type="text" name="city" autoComplete="address-level2" required value={form.city} onChange={handleChange} placeholder="Your city" className={cn(inputClass, "pl-9 max-md:pl-4 max-md:pr-2")} />
                          </div>
                        </div>

                      {/* Mode */}
                      <div className="max-sm:col-span-full max-sm:grid max-sm:grid-cols-[3.25rem_1fr] max-sm:items-center max-sm:gap-2">
                        <span id="lbfp-form-mode-label" className={cn(labelClass, "max-sm:mb-0")}>
                          Mode <span aria-hidden="true" className="text-primary-dark">*</span>
                        </span>
                        <ModeRadioGroup value={form.mode} onChange={setMode} labelledBy="lbfp-form-mode-label" />
                      </div>
                    </fieldset>

                    <button
                      type="button"
                      onClick={() => setShowMoreFields((v) => !v)}
                      aria-expanded={showMoreFields}
                      aria-controls="lbfp-more-fields"
                      className="md:hidden col-span-full min-h-11 w-full inline-flex items-center justify-between gap-2 rounded-neo-inner text-sm font-semibold text-neo-accent-deep outline-none focus-visible:shadow-neo-focus"
                    >
                      Add more details (optional)
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className={cn("transition-transform duration-200", showMoreFields && "rotate-180")}
                      />
                    </button>

                    <fieldset
                      id="lbfp-more-fields"
                      className={cn(
                        "col-span-full min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-4 max-md:gap-3 md:contents",
                        !showMoreFields && "max-md:hidden"
                      )}
                    >
                      <legend className="sr-only">More details (optional)</legend>
                      <div>
                        <label htmlFor="lbfp-date" className={labelClass}>
                          Preferred Dates <span className="text-neo-muted font-normal">(optional)</span>
                        </label>
                        <select id="lbfp-date" name="date" value={form.date} onChange={handleChange} className={inputClass}>
                          <option value="">Select dates</option>
                          {WORKSHOP_DATES.map((d) => (
                            <option key={d.value} value={d.value}>{d.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Programme (fixed to the Yearly Package) */}
                      <div className="col-span-full">
                        <span className={labelClass}>Programme</span>
                        <div className="neo-inset rounded-neo-btn px-4 py-2.5 text-sm text-neo-fg font-semibold flex items-center justify-between gap-2">
                          <span>{YEARLY_PACKAGE}</span>
                          <CheckCircle2 size={16} className="text-neo-accent shrink-0" aria-hidden="true" />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="lbfp-background" className={labelClass}>
                          Student Background <span className="text-neo-muted font-normal">(optional)</span>
                        </label>
                        <textarea id="lbfp-background" name="background" rows={3} value={form.background} onChange={handleChange} placeholder="Class, school, interests" className={cn(inputClass, "resize-none")} />
                      </div>
                      <div>
                        <label htmlFor="lbfp-message" className={labelClass}>
                          Message <span className="text-neo-muted font-normal">(optional)</span>
                        </label>
                        <textarea id="lbfp-message" name="message" rows={3} value={form.message} onChange={handleChange} placeholder="Questions or goals" className={cn(inputClass, "resize-none")} />
                      </div>
                    </fieldset>

                    {formStatus === "error" && (
                      <div role="alert" className="col-span-full neo-inset rounded-neo-btn px-4 py-3 text-sm text-red-500">
                        ❌ {errorMessage}
                      </div>
                    )}

                    <div className="col-span-full pt-1 max-md:text-center">
                      <NeumorphicButton type="submit" size="lg" disabled={formStatus === "loading"} className="max-md:w-full">
                        {formStatus === "loading" ? (
                          <span className="animate-pulse">Submitting…</span>
                        ) : (
                          <>
                            Submit Enquiry
                            <ArrowRight size={18} />
                          </>
                        )}
                      </NeumorphicButton>
                    </div>
                  </form>
                )}
              </NeumorphicCard>
            </div>
        </SectionWrapper>
      </ClayMain>

      <Footer />

      <PaymentModal
        open={payProduct !== null}
        onOpenChange={(o) => !o && setPayProduct(null)}
        productId={payProduct ?? PACKAGES[0].id}
        defaultMode={form.mode}
        defaultDate={form.date}
        image="/leadership/llf-hero2.webp"
        duration={payProduct === "pkg-llf" ? "2 Days" : payProduct === "pkg-annual" ? "1 Year" : undefined}
        highlights={payProduct ? packageIncludes[payProduct] : undefined}
      />
    </div>
  );
};

export default LeadershipBentoForwardProgram;
