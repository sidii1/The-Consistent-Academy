import { useEffect, useRef, type MouseEvent } from "react";
import { motion, useInView, useSpring } from "framer-motion";
import { ArrowUpRight, Globe, Mail } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { IS_TOUCH, PREFERS_REDUCED_MOTION } from "@/lib/device";
import { cn } from "@/lib/utils";

/** Section id of the landing-page card; the tab and the mobile-menu credit both lead to it. */
export const TECH_PARTNER_ID = "tech-partner";

/** Everything the credits say about the agency. When it moves to its own domain, change `url`. */
const PARTNER = {
  name: "SneakyPandas",
  crest: "/sneakypandas-crest.svg?v=2", // cached for 30 days (vercel.json): bump v when the file changes
  url: "https://sneakypandas.vercel.app/",
  email: `mailto:nakulccs@gmail.com,sidii0080@gmail.com?subject=${encodeURIComponent("Website enquiry")}`,
};

/** The crest is two pandas head to tail: half a turn on hover swaps them. */
const SPIN = "transition-transform duration-500 ease-[cubic-bezier(0.45,0,0.15,1)] motion-reduce:transition-none";

const scrollToPartner = (e: MouseEvent) => {
  const card = document.getElementById(TECH_PARTNER_ID);
  if (!card) return;
  e.preventDefault();
  card.scrollIntoView({ behavior: PREFERS_REDUCED_MOTION ? "auto" : "smooth", block: "center" });
};

/** Desktop: tab on the left edge. Rests as crest + "Tech partner"; hover or focus slides the name out. */
export const TechPartnerTab = () => (
  <motion.a
    data-intro="devtab"
    href={`#${TECH_PARTNER_ID}`}
    onClick={scrollToPartner}
    aria-label={`Tech partner: ${PARTNER.name}, who designed and built this website`}
    initial={{ x: -100 }}
    animate={{ x: 0 }}
    transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
    className="group fixed left-0 top-8 z-[60] hidden h-[92px] w-[88px] items-center overflow-hidden rounded-r-full
      border border-l-0 border-primary/15 bg-neo-base shadow-neo-flat-sm
      transition-[width,box-shadow] duration-500 ease-out motion-reduce:transition-none
      hover:w-[252px] hover:shadow-neo-flat focus-visible:w-[252px] focus-visible:shadow-neo-focus focus-visible:outline-none
      min-[1400px]:flex"
  >
    <span className="flex w-[78px] flex-shrink-0 flex-col items-center gap-1.5">
      <img src={PARTNER.crest} alt="" width={48} height={48} className={cn("h-12 w-12 group-hover:rotate-180 group-focus-visible:rotate-180", SPIN)} />
      <span className="whitespace-nowrap text-[11px] font-semibold leading-none text-neo-fg">Tech partner</span>
    </span>
    <span
      className="flex-shrink-0 whitespace-nowrap pl-2 opacity-0 transition-opacity duration-300
        group-hover:opacity-100 group-hover:delay-150 group-focus-visible:opacity-100 motion-reduce:transition-none"
    >
      <span className="block text-lg font-bold leading-tight text-neo-fg">{PARTNER.name}</span>
      <span className="block text-xs text-neo-muted">Designed &amp; built this site</span>
    </span>
  </motion.a>
);

/** Mobile menu row (the tab is hidden below md). */
export const TechPartnerCredit = ({ onSelect }: { onSelect: () => void }) => (
  <button
    type="button"
    onClick={onSelect}
    className="flex w-full items-center gap-3 rounded-neo-btn neo-inset-sm px-4 py-3 text-left focus-visible:shadow-neo-focus focus-visible:outline-none"
  >
    <img src={PARTNER.crest} alt="" width={44} height={44} className="h-11 w-11 flex-shrink-0" />
    <span className="min-w-0">
      <span className="block text-xs text-neo-muted">Our tech partner</span>
      <span className="block text-base font-bold leading-tight text-neo-fg">{PARTNER.name}</span>
    </span>
  </button>
);

/* The agency's own panda (head shapes from its site artwork, round eyes from its crest),
   looking over the card's edge. */
const INK = "#1f1714";
const PAPER = "#f7efe2";
const MIRROR = "translate(800 0) scale(-1 1)";
const PATCH =
  "M232 474 C262 448 334 470 374 506 C396 526 392 570 368 594 C342 620 290 620 262 598 C232 574 220 506 232 474 Z";

/** How far a pupil may move inside its eye (eye radius 25, pupil 13), in SVG units. */
const PUPIL_REACH = 11;

/** One eye. With a mouse, the pupil follows the cursor while `tracking`. */
const Eye = ({ cx, tracking }: { cx: number; tracking: boolean }) => {
  const socket = useRef<SVGCircleElement>(null);
  const x = useSpring(0, { stiffness: 260, damping: 24 });
  const y = useSpring(0, { stiffness: 260, damping: 24 });

  useEffect(() => {
    if (!tracking) return;
    const look = (e: PointerEvent) => {
      const box = socket.current?.getBoundingClientRect();
      if (!box) return;
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy) || 1;
      // Full reach from 60px away; gentler when the cursor is right on the face.
      const reach = PUPIL_REACH * Math.min(1, distance / 60);
      x.set((dx / distance) * reach);
      y.set((dy / distance) * reach);
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => window.removeEventListener("pointermove", look);
  }, [tracking, x, y]);

  return (
    <>
      <circle ref={socket} cx={cx} cy="538" r="25" fill={PAPER} />
      {/* Touch screens have no cursor: one glance towards the text instead. */}
      <motion.g
        variants={{ down: { x: 0 }, up: { x: IS_TOUCH && !PREFERS_REDUCED_MOTION ? [0, -10, -10, 0] : 0 } }}
        transition={{ duration: 1.8, delay: 1.5, times: [0, 0.15, 0.8, 1], ease: "easeInOut" }}
      >
        <motion.circle cx={cx} cy="538" r="13" fill={INK} style={{ x, y }} />
      </motion.g>
    </>
  );
};

const PeekingPanda = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute right-6 top-0 h-14 w-24 md:h-[84px] md:w-[144px] md:right-16"
      initial={PREFERS_REDUCED_MOTION ? "up" : "down"}
      whileInView="up"
      viewport={{ once: true, amount: 1 }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <motion.svg
          viewBox="130 290 540 315"
          className="block h-full w-full"
          variants={{ down: { y: "100%" }, up: { y: "0%" } }}
          transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {[258, 542].map((cx) => (
            <circle key={cx} cx={cx} cy="368" r="68" fill={INK} />
          ))}
          <path
            d="M400 330 C515 330 598 392 602 510 C606 625 520 702 400 702 C280 702 194 625 198 510 C202 392 285 330 400 330 Z"
            fill={PAPER}
          />
          <path d={PATCH} fill={INK} />
          <path d={PATCH} fill={INK} transform={MIRROR} />
          <Eye cx={318} tracking={inView && !IS_TOUCH} />
          <Eye cx={482} tracking={inView && !IS_TOUCH} />
        </motion.svg>
      </div>
      {/* Paws sit in front of the card and hold its edge. */}
      {["left-0", "right-0"].map((side) => (
        <motion.span
          key={side}
          className={`absolute -bottom-2 ${side} z-10 h-[18px] w-7 max-md:h-3.5 max-md:w-5 rounded-full`}
          style={{ backgroundColor: INK }}
          variants={{ down: { opacity: 0, y: -6 }, up: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
        />
      ))}
    </motion.div>
  );
};

/** Landing page: the partner card between the testimonials and the footer. */
export const TechPartnerSection = () => (
  <SectionWrapper id={TECH_PARTNER_ID} className="max-md:scroll-mt-14 max-md:pt-2">
    <div className="relative mx-auto pt-[84px] max-md:pt-14">
      <div className="grid items-center gap-6 rounded-neo-card neo-surface p-8 max-md:grid-cols-[auto_1fr] max-md:gap-x-4 max-md:gap-y-3 max-md:rounded-xl max-md:p-4 md:grid-cols-[auto_1fr] md:gap-x-8 lg:grid-cols-[auto_1fr_auto]">
        <div className="group flex h-28 w-28 items-center justify-center rounded-full neo-inset max-md:h-14 max-md:w-14 max-md:shadow-neo-inset-sm">
          <img src={PARTNER.crest} alt="SneakyPandas logo" width={88} height={88} className={cn("h-[78%] w-[78%] group-hover:rotate-180", SPIN)} />
        </div>
        <div>
          <h2 className="text-balance text-lg leading-tight font-bold tracking-tight text-neo-fg md:text-3xl md:leading-[1.2]">
            {" "}
            <a
              href={PARTNER.url}
              target="_blank"
              rel="noopener"
              className="rounded-sm text-primary-dark decoration-2 underline-offset-4 hover:underline focus-visible:shadow-neo-focus focus-visible:outline-none"
            >
              {PARTNER.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a> - our tech partner
          </h2>
          <p className="mt-2 max-w-[44ch] text-pretty text-neo-muted max-md:mt-1 max-md:text-sm max-md:leading-snug">
            The web development agency that designed and built this website, from the first page to the last.
          </p>
        </div>
        {/* The website leads; email is the quieter second option. */}
        <div className="flex flex-col items-center gap-2 max-md:col-span-2 max-md:flex-row max-md:justify-between max-md:gap-0 md:max-lg:col-start-2 md:max-lg:flex-row md:max-lg:gap-4">
          <NeumorphicButton href={PARTNER.url} variant="vermilion" size="lg" className="whitespace-nowrap px-7 max-md:px-4 max-md:text-sm">
            <Globe className="h-5 w-5 max-md:hidden" aria-hidden="true" />
            Visit their website
            <span className="sr-only"> (SneakyPandas, opens in a new tab)</span>
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </NeumorphicButton>
          <a
            href={PARTNER.email}
            className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-neo-btn px-4 text-sm font-semibold
              text-neo-fg underline-offset-4 transition-colors duration-200 hover:text-primary-dark hover:underline
              focus-visible:shadow-neo-focus focus-visible:outline-none"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email <span className="max-md:sr-only">{PARTNER.name}</span>
          </a>
        </div>
      </div>
      <PeekingPanda />
    </div>
  </SectionWrapper>
);
