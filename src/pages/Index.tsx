import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion, useInView } from "framer-motion";
import { LITE_MOTION, PREFERS_REDUCED_MOTION, reveal } from "@/lib/device";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  BookOpen,
  Users,
  Trophy,
  Star,
  Instagram,
  MessageCircle,
  Linkedin,
  Sparkles,
} from "lucide-react";

import FlowingMenu from "@/components/ui/flowing-menu";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { AnimatedHeading, AnimatedText } from "@/components/ui/animated-text";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import SplitText from "@/components/ui/SplitText";
import EnrollNowButton from "@/components/ui/EnrollNowButton";
import CCButton from "@/components/ui/CCButton";

import Founder from "@/components/home/Founder";
import { TechPartnerSection, TechPartnerTab } from "@/components/home/TechPartner";
import { HomeMobileSectionNav, HomeSectionNav } from "@/components/home/HomeSectionNav";
import { useIsMobile } from "@/hooks/use-mobile";
import { PageLoader } from "@/components/home/PageLoader";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";
import { ORGANIZATION } from "@/seo/org";

/* ─────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────── */

const socialLinks = [
  { icon: Instagram,     href: "https://www.instagram.com/the_consistent_academy/",          color: "#E4405F", label: "Instagram" },
  { icon: MessageCircle, href: "https://chat.whatsapp.com/Kw2YbntkWMqG66MVI9xSJq?mode=ac_t", color: "#25D366", label: "WhatsApp" },
  { icon: Linkedin,      href: "https://www.linkedin.com/company/the-consistent-academy/",   color: "#0A66C2", label: "LinkedIn" },
];

const images = [
  "/gallery/v8.webp", "/gallery/v6.webp",  "/gallery/v1.webp",  "/gallery/v7.webp",
  "/gallery/v2.webp",  "/gallery/v3.webp",  "/gallery/v4.webp",  "/gallery/v5.webp",
  "/gallery/v9.webp", "/gallery/v10.webp","/gallery/v11.webp",
  "/gallery/v12.webp","/gallery/v13.webp","/gallery/v14.webp","/gallery/v15.webp",
  "/gallery/v16.webp","/gallery/v17.webp","/gallery/v18.webp","/gallery/v19.webp",
  "/gallery/v20.webp","/gallery/v21.webp","/gallery/v22.webp",
];

const courseImages = [
  "/courses/img1.webp","/courses/img2.webp","/courses/img3.webp","/courses/img4.webp",
  "/courses/img5.webp","/courses/img6.webp","/courses/img7.webp",
];

const courses = [
  { title: "IELTS | TOEFL | PTE | CELPIP", link: "/courses/ielts-toefl-pte-celpip-preparation" },
  { title: "Corporate Survival & Success Programme", link: "/courses/corporate-survival-success-programme" },
  { title: "Interview Preparation Course", link: "/courses/interview-preparation-course" },
  { title: "Communication Skill Training", link: "/courses/communication-skill-training" },
  { title: "Courses for Kids", link: "/courses" },
];

const courseMenuItems = courses.map((c, i) => ({
  link: c.link,
  text: c.title,
  image: courseImages[i % courseImages.length],
}));

const galleryItems = images.map((src) => ({ image: src, text: "" }));

/* ─────────────────────────────────────────────────────────────
   SOCIAL ICON
───────────────────────────────────────────────────────────── */

const SocialIcon = ({ social, index, startAnim }: { social: typeof socialLinks[0]; index: number; startAnim: boolean }) => (
  <motion.a
    href={social.href}
    target="_blank"
    rel="noopener noreferrer"
    initial={{ opacity: 0, scale: 0.8 }}
    animate={startAnim ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
    transition={{ delay: 0.1 + index * 0.08, type: "spring", stiffness: 300 }}
    whileHover={{ y: -2, scale: 1.1 }}
    className="relative group"
    aria-label={social.label}
  >
    {/* Icon well — inset */}
    <div className="neo-inset-sm rounded-full w-10 h-10 flex items-center justify-center transition-all duration-300 group-hover:neo-flat">
      <social.icon className="w-5 h-5" style={{ color: social.color }} />
    </div>
    {/* Tooltip */}
    <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap text-xs font-medium px-2.5 py-1 neo-surface-sm rounded-full text-neo-muted pointer-events-none">
      {social.label}
    </div>
  </motion.a>
);

/* ─────────────────────────────────────────────────────────────
   ENROLL CTA BUTTON
───────────────────────────────────────────────────────────── */

const EnrollButton = ({ delay, startAnim }: { delay: number; startAnim: boolean }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={startAnim ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
    transition={{ delay, duration: 0.8, ease: "easeOut" }}
    className="relative md:top-6"
  >
    <EnrollNowButton to="/contact" aria-label="Join today" />
  </motion.div>
);

/* ─────────────────────────────────────────────────────────────
   HERO SECTION
───────────────────────────────────────────────────────────── */

/** Below Tailwind's `sm` (640px). One CCButton instance only: it defines an SVG filter by id. */
const PHONE_QUERY = "(max-width: 639px)";
const usePhone = () => {
  const [isPhone, setIsPhone] = useState(
    () => typeof window !== "undefined" && window.matchMedia(PHONE_QUERY).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(PHONE_QUERY);
    const onChange = () => setIsPhone(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return isPhone;
};

const HeroSection = ({ startAnim }: { startAnim: boolean }) => {
  const isPhone = usePhone();
  return (
    <section
      id="home"
      className="relative md:min-h-screen flex flex-col items-start justify-center overflow-hidden"
    >
      <div className="relative z-10 container mx-auto px-8 max-sm:px-5 lg:px-16 flex flex-col items-start justify-center md:min-h-[90vh] pt-24 max-md:pt-[5.5rem] max-md:pb-4">

        {/* Main heading — left aligned, massive, Erica One */}
        <h1 className="sr-only">The Consistent Academy - IELTS & English Learning</h1>
        <div style={{ fontFamily: '"Erica One", cursive' }} className="w-full mb-4 max-md:mb-3 flex flex-col leading-[1.0] tracking-tight">

          {/* "The" — animated as a single word */}
          {startAnim && (
            <SplitText
              text="The"
              tag="span"
              splitType="words"
              className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-neo-fg mb-1 max-sm:mb-0"
              textAlign="left"
              delay={80}
              duration={0.7}
              ease="power3.out"
              from={{ opacity: 0, y: 40 }}
              to={{ opacity: 1, y: 0 }}
              threshold={0}
              rootMargin="0px"
            />
          )}

          {/* "Consistent" — brand purple, per-character */}
          {startAnim && (
            <SplitText
              text="Consistent"
              tag="span"
              splitType="chars"
              className="text-[clamp(2.5rem,14.5vw,4rem)] sm:text-[5.5rem] md:text-[7.5rem] lg:text-[10rem] leading-none py-2 max-sm:py-1"
              style={{ color: "#9738F9" }}
              textAlign="left"
              delay={LITE_MOTION ? 60 : 120}
              duration={LITE_MOTION ? 0.7 : 1.2}
              ease="power3.out"
              from={{ opacity: 0, y: 60 }}
              to={{ opacity: 1, y: 0 }}
              threshold={0}
              rootMargin="0px"
            />
          )}

          {/* "Academy" — per-character */}
          {startAnim && (
            <SplitText
              text="Academy"
              tag="span"
              splitType="chars"
              className="text-[2.5rem] sm:text-6xl md:text-7xl lg:text-8xl text-neo-fg mt-2 max-sm:mt-0"
              textAlign="left"
              delay={LITE_MOTION ? 35 : 55}
              duration={LITE_MOTION ? 0.5 : 0.65}
              ease="power3.out"
              from={{ opacity: 0, y: 50 }}
              to={{ opacity: 1, y: 0 }}
              threshold={0}
              rootMargin="0px"
            />
          )}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={startAnim ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: 0.45, duration: 0.8, ease: "easeOut" }}
          className="mb-10 max-md:mb-5 text-lg max-md:text-base max-md:text-balance md:text-xl text-neo-muted font-medium"
        >
          IELTS, communication &amp; leadership training in Pune
        </motion.p>

        {/* CTA. Phones: "Join Today" and the C.C. Club orb (84px = 140px × 0.6) share one row. */}
        <div className="max-sm:flex max-sm:items-center max-sm:gap-6">
        <EnrollButton delay={0.6} startAnim={startAnim} />

        {startAnim && isPhone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            className="relative h-[84px] w-[84px] shrink-0"
          >
            <div className="absolute left-0 top-0 origin-top-left scale-[0.6]">
              <CCButton />
            </div>
          </motion.div>
        )}
        </div>

        {/* Spacer to bring title text and enroll button slightly up (restores previous flex centering) */}
        <div className="mt-10 h-[72px] max-md:hidden" aria-hidden="true" />
      </div>

      {/* Social links - Right center vertical, aligned with "Consistent" and above C.C. Club */}
      {startAnim && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.7, ease: "easeOut" }}
          className="absolute right-[74px] lg:right-[106px] top-[26%] -translate-y-1/2 z-20 hidden md:block"
        >
          <div className="neo-surface rounded-neo-card px-3 py-6 inline-flex flex-col items-center gap-4">
            {socialLinks.map((s, i) => (
              <SocialIcon key={i} social={s} index={i} startAnim={startAnim} />
            ))}
          </div>
        </motion.div>
      )}

      {/* C.C. Club Button in Hero Section — bottom right */}
      {startAnim && !isPhone && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.0, duration: 0.6 }}
          className="absolute bottom-8 right-8 lg:right-16 z-20"
        >
            <CCButton />
        </motion.div>
      )}
    </section>
  );
};


/* ─────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────── */

/** Show the intro animation only once per browser session, never for reduced-motion
 *  users, and never for automated renderers (prerender / crawlers). */
const INTRO_SEEN_KEY = "tca-intro-seen";
const shouldShowLoader = (): boolean => {
  if (typeof window === "undefined" || PREFERS_REDUCED_MOTION) return false;
  if (typeof navigator !== "undefined" && navigator.webdriver) return false;
  try {
    if (sessionStorage.getItem(INTRO_SEEN_KEY)) return false;
  } catch {
    /* storage blocked: still show it, once per page load */
  }
  return true;
};

// Heavy, below-the-fold pieces: WebGL gallery (ogl) and testimonials load on demand.
const CircularGallery = lazy(() => import("@/components/ui/circular-gallery"));
const Testimonials = lazy(() => import("@/components/home/Testimonials"));

/** Mounts the WebGL gallery (and downloads its 22 textures) only once it nears the viewport. */
const LazyGallery = (props: React.ComponentProps<typeof CircularGallery>) => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "400px" });
  return (
    <div ref={ref} className="w-full h-full">
      {near && (
        <Suspense fallback={null}>
          <CircularGallery {...props} />
        </Suspense>
      )}
    </div>
  );
};

/** Phones: the same courses as the desktop flowing menu, as a compact list of links. */
const CourseLinks = () => (
  <ul className="rounded-xl neo-surface px-4 divide-y divide-neo-fg/10">
    {courses.map((c) => (
      <li key={c.title}>
        <Link
          to={c.link}
          className="flex min-h-12 items-center justify-between gap-3 rounded-neo-inner py-2 text-[0.95rem] font-semibold leading-snug text-neo-fg active:text-primary-dark focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          {c.title}
          <ChevronRight className="h-4 w-4 shrink-0 text-neo-muted" aria-hidden="true" />
        </Link>
      </li>
    ))}
  </ul>
);

const Index = () => {
  const [loading, setLoading] = useState(shouldShowLoader);

  const handleLoaderComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  const schema = ORGANIZATION;
  const isMobile = useIsMobile();

  // While the intro plays, the fixed page furniture (navbar, tech-partner tab, WhatsApp
  // button) stays hidden via body[data-intro-playing]; when it ends, GSAP brings it in.
  // Layout effects run before paint, so none of it flashes under the loader.
  const introPlayed = useRef(false);
  useLayoutEffect(() => {
    if (loading) {
      introPlayed.current = true;
      document.body.dataset.introPlaying = "true";
      return;
    }
    if (!introPlayed.current) return;
    const ctx = gsap.context(() => {
      const ease = "power3.out";
      // The navbar and WhatsApp button carry CSS transitions that would smear the tween.
      gsap.set("[data-intro]", { transition: "none" });
      const done = { clearProps: "transform,opacity,visibility,transition" };
      gsap.fromTo('[data-intro="navbar"]', { autoAlpha: 0, y: -100 }, { autoAlpha: 1, y: 0, duration: 0.7, ease, ...done });
      gsap.fromTo('[data-intro="devtab"]', { autoAlpha: 0, x: -100 }, { autoAlpha: 1, x: 0, duration: 0.7, delay: 0.2, ease, ...done });
      gsap.fromTo('[data-intro="whatsapp"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: 0.9, ease, ...done });
    });
    delete document.body.dataset.introPlaying;
    return () => ctx.revert();
  }, [loading]);

  // Leaving the page mid-intro must not leave the furniture hidden elsewhere.
  useEffect(() => () => {
    delete document.body.dataset.introPlaying;
  }, []);

  return (
    <div className="min-h-screen bg-neo-base overflow-x-hidden">
      <SEO 
        {...routeSeo("/")}
        schema={schema}
      />
      
      {/* The intro is a fixed overlay; the page itself renders immediately underneath
          so content (and crawlers/LCP) never wait on the animation. */}
      {loading && <PageLoader onComplete={handleLoaderComplete} />}

      {(
        <>
          <Navbar />
          <TechPartnerTab />
          <HomeSectionNav />
          <HomeMobileSectionNav />
          <main>
            <HeroSection startAnim={!loading} />

          {/* COURSES */}
          <SectionWrapper id="courses">
            <div className="text-center mb-10 max-md:mb-4 max-md:text-left">
              <AnimatedText className="max-md:hidden text-primary-dark text-sm uppercase tracking-widest font-semibold mb-3">
                Learn with Clarity & Confidence
              </AnimatedText>
              <AnimatedHeading>
                Our <span className="text-gradient">Courses</span>
              </AnimatedHeading>
            </div>

            {isMobile ? (
              <CourseLinks />
            ) : (
            <div className="relative h-[60vh] sm:h-[60vh] w-full overflow-hidden rounded-neo-card shadow-neo-flat">
              <FlowingMenu
                items={courseMenuItems}
                speed={18}
                textColor="#250060e7"
                bgColor="#E0E5EC"
                marqueeBgColor="#5c25b3"
                marqueeTextColor="#ffffff"
                borderColor="rgba(0,0,0,0.05)"
              />
            </div>
            )}

            <motion.div
              {...reveal({
                initial: { opacity: 0, y: 20 },
                whileInView: { opacity: 1, y: 0 },
                transition: { duration: 0.5 },
              })}
              className="text-center mt-8 max-md:mt-5"
            >
              <p className="max-md:hidden text-lg text-neo-muted font-medium mb-6">and more…</p>
              <NeumorphicButton to="/courses" size="lg" className="px-10">
                View All Courses
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </NeumorphicButton>
            </motion.div>
          </SectionWrapper>

          {/* Founder renders its own <section id="founder"> (Navbar scroll-spy target) */}
          <Founder />

          {/* GALLERY */}
          <SectionWrapper id="gallery">
            <div className="text-center mb-6 max-md:mb-3 max-md:text-left">
              <AnimatedHeading>
                Learning in{" "}
                <span className="text-gradient">Action</span>
              </AnimatedHeading>
            </div>

            {/* Phones: the arc runs edge to edge (no clipping card, so the photos keep their own
                rounded corners), with a flatter bend and a lighter drag. The photos only fill the
                middle ~70% of the canvas, so the frame crops the empty bands above and below. */}
            <div className="relative h-[620px] w-full overflow-hidden md:rounded-neo-card max-md:h-[270px] max-md:left-1/2 max-md:w-screen max-md:-translate-x-1/2">
              <div className="h-full w-full max-md:absolute max-md:inset-x-0 max-md:-top-[45px] max-md:h-[360px]">
              <LazyGallery
                items={galleryItems}
                bend={isMobile ? 1 : 3}
                textColor="#ffffff"
                borderRadius={0.06}
                scrollSpeed={isMobile ? 3 : 2}
                scrollEase={0.08}
              />
              </div>
            </div>
          </SectionWrapper>

          {/* Testimonials renders its own <section id="testimonials">; the fallback holds
              the id (and its height, so jumps past it land right) until the chunk loads. */}
          <Suspense fallback={<div id="testimonials" className="min-h-[615px] max-md:min-h-[400px]" />}>
            <Testimonials />
          </Suspense>

          <TechPartnerSection />
          </main>
          <Footer />
        </>
      )}
    </div>
  );
};

export default Index;