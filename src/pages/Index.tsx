import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useInView } from "framer-motion";
import { PREFERS_REDUCED_MOTION } from "@/lib/device";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";

import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { AnimatedHeading } from "@/components/ui/animated-text";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

import HeroPhone from "@/components/home/HeroPhone";
import HeroDesktop from "@/components/home/HeroDesktop";
import CourseExplorer from "@/components/home/CourseExplorer";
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

const images = [
  "/gallery/v8.webp", "/gallery/v6.webp",  "/gallery/v1.webp",  "/gallery/v7.webp",
  "/gallery/v2.webp",  "/gallery/v3.webp",  "/gallery/v4.webp",  "/gallery/v5.webp",
  "/gallery/v9.webp", "/gallery/v10.webp","/gallery/v11.webp",
  "/gallery/v12.webp","/gallery/v13.webp","/gallery/v14.webp","/gallery/v15.webp",
  "/gallery/v16.webp","/gallery/v17.webp","/gallery/v18.webp","/gallery/v19.webp",
  "/gallery/v20.webp","/gallery/v21.webp","/gallery/v22.webp",
];

const courses = [
  { title: "IELTS | TOEFL | PTE | CELPIP", link: "/courses/ielts-toefl-pte-celpip-preparation" },
  { title: "Corporate Survival & Success Programme", link: "/courses/corporate-survival-success-programme" },
  { title: "Interview Preparation Course", link: "/courses/interview-preparation-course" },
  { title: "Communication Skill Training", link: "/courses/communication-skill-training" },
  { title: "Courses for Kids", link: "/courses" },
];

const galleryItems = images.map((src) => ({ image: src, text: "" }));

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

const HeroSection = ({ startAnim }: { startAnim: boolean }) =>
  usePhone() ? <HeroPhone startAnim={startAnim} /> : <HeroDesktop startAnim={startAnim} />;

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
          className="flex min-h-12 items-center justify-between gap-3 rounded-neo-inner py-2 text-[0.95rem] font-semibold leading-snug text-tone-ink active:text-primary-dark focus-visible:outline-none focus-visible:shadow-neo-focus"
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
            <div className="mb-6 flex items-end justify-between max-md:mb-4">
              <AnimatedHeading>
                Our <span className="text-gradient">Courses</span>
              </AnimatedHeading>
              <NeumorphicButton to="/courses" className="max-md:hidden">
                View All Courses
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </NeumorphicButton>
            </div>

            {isMobile ? <CourseLinks /> : <CourseExplorer />}

            <div
              className="md:hidden text-center mt-5"
            >
              <NeumorphicButton to="/courses" size="lg" className="px-10">
                View All Courses
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </NeumorphicButton>
            </div>
          </SectionWrapper>

          {/* Founder renders its own <section id="founder"> (Navbar scroll-spy target) */}
          <Founder />

          {/* GALLERY */}
          <SectionWrapper id="gallery">
            <div className="mb-3">
              <AnimatedHeading>
                Learning in{" "}
                <span className="text-gradient">Action</span>
              </AnimatedHeading>
            </div>

            {/* The arc runs edge to edge (no clipping card, so the photos keep their own rounded
                corners); phones get a flatter bend and a lighter drag. The photos only fill the
                middle ~70% of the canvas, so the frame crops the empty bands above and below. */}
            <div className="relative left-1/2 h-[460px] w-screen -translate-x-1/2 overflow-hidden max-md:h-[270px]">
              <div className="absolute inset-x-0 -top-[50px] h-[520px] max-md:-top-[45px] max-md:h-[360px]">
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
          <Suspense fallback={<div id="testimonials" className="min-h-[430px] max-md:min-h-[400px]" />}>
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