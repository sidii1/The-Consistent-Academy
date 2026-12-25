import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Info, Users } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { MobileSectionNav, type PageSection } from "@/components/mobile";
import { SEO } from "@/components/SEO";
import { FAQ } from "@/components/FAQ";
import { PaymentModal } from "@/components/payments/PaymentModal";
import { CourseModules } from "@/components/courses/detail/CourseModules";
import { CourseOutcomes } from "@/components/courses/detail/CourseOutcomes";
import { CourseStatChips } from "@/components/courses/detail/CourseStatChips";
import { CourseSummaryCard } from "@/components/courses/detail/CourseSummaryCard";
import { DetailSection } from "@/components/courses/detail/DetailSection";
import { courses, kidsCourses } from "@/data/courses";
import { courseFaqs } from "@/data/faqs";
import { courseEntries, courseJsonLd } from "@/seo/site";
import { formatINR } from "@/shared/pricing";
import NotFound from "./NotFound";

/** One page per course so each can rank and be linked to on its own. */
const CourseDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [payOpen, setPayOpen] = useState(false);
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);

  const entry = courseEntries().find((c) => c.slug === slug);

  // Phones: once the hero Enroll button has scrolled away, a bottom bar keeps it in reach.
  useEffect(() => {
    const el = heroCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      setShowStickyCta(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);

  // Lets the floating WhatsApp button lift itself above the bar.
  useEffect(() => {
    if (!showStickyCta) return;
    document.body.dataset.stickyCta = "true";
    return () => {
      delete document.body.dataset.stickyCta;
    };
  }, [showStickyCta]);

  const pro = courses.find((c) => c.slug === slug);
  const kid = kidsCourses.find((c) => c.slug === slug);
  const hasModules = !!pro && pro.moduleDetails.length > 0;
  // Professional courses list outcomes; kids' features already read as "what you'll learn".
  const learn = pro?.outcomes ?? kid?.features;
  const hasLearn = !!learn && learn.length > 0;
  const sections = useMemo<PageSection[]>(
    () => [
      { id: "overview", label: "Overview" },
      ...(hasLearn ? [{ id: "learn", label: "Outcomes" }] : []),
      ...(hasModules ? [{ id: "modules", label: "Modules" }] : []),
      { id: "faq", label: "FAQ" },
    ],
    [hasLearn, hasModules],
  );

  if (!entry) return <NotFound />;

  const audienceText = pro
    ? Array.isArray(pro.targetAudience)
      ? pro.targetAudience.join(", ")
      : pro.targetAudience
    : undefined;
  const highlights = pro?.highlights ?? kid?.features;
  const overview = pro?.overview ?? kid?.overview;
  const faqs = courseFaqs({
    title: entry.title,
    productId: pro?.productId,
    kidsId: kid?.id,
    duration: entry.duration,
    audience: audienceText,
  });
  const price = formatINR(entry.price);
  const enroll = () => setPayOpen(true);

  return (
    // overflow-x-clip (not hidden): hidden would make this a scroll container and break the sticky side card / back link.
    <div className="min-h-screen bg-neo-base overflow-x-clip max-md:pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
      <SEO
        title={`${entry.title} | The Consistent Academy`}
        description={`${entry.description} ${price}. ${entry.duration}. The Consistent Academy, Pune and online.`}
        canonical={`/courses/${entry.slug}`}
        schema={courseJsonLd(entry)}
      />
      <Navbar />
      <MobileSectionNav sections={sections} />
      <main>
        {/* TOP SPACING: the gap between the fixed navbar and the course title is this pt-… (phones / md+). */}
        <section id="overview" className="pt-16 md:pt-28 pb-2 max-md:pb-0 scroll-mt-28">
          <div className="container mx-auto px-4 max-md:px-5">
            <div className="relative mx-auto max-w-5xl">
              {/* BACK BUTTON POSITION: from 1340px wide it sits in the empty left margin
                  (xl-ish: min-[1340px]:right-full = just left of the content column, mr-6 = gap to it,
                  sticky top-28 = how far below the navbar it stays while scrolling).
                  Narrower screens: inline above the title. */}
              <div className="mb-1 max-md:mb-0 min-[1340px]:absolute min-[1340px]:inset-y-0 min-[1340px]:right-full min-[1340px]:mr-6 min-[1340px]:mb-0">
                <Link
                  to="/courses"
                  className="-ml-3 inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-neo-btn px-3 text-base max-md:text-[0.95rem] font-semibold text-neo-accent-deep hover:underline active:shadow-neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus min-[1340px]:sticky min-[1340px]:top-28 min-[1340px]:ml-0"
                >
                  <ArrowLeft size={18} aria-hidden="true" /> All courses
                </Link>
              </div>

              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:gap-10">
                <div className="min-w-0">
                  {/* Hero: text beside the photo on tablets; on lg+ the photo and CTA move to the side card. */}
                  <div className="md:grid md:grid-cols-5 md:gap-8 md:items-center lg:block">
                    <div className="md:col-span-3">
                      <h1 className="text-[1.625rem] md:text-4xl font-bold text-neo-fg leading-tight">{entry.title}</h1>
                      {entry.subtitle && <p className="text-lg max-md:text-base text-primary-dark mt-2 max-md:mt-1 leading-snug">{entry.subtitle}</p>}
                      <p className="text-neo-muted mt-3 leading-relaxed max-md:mt-2 max-md:text-[0.95rem] max-md:leading-normal">{entry.description}</p>
                      <div className="mt-4 max-md:mt-3">
                        <CourseStatChips duration={entry.duration} modules={pro?.modules} online={!!kid} />
                      </div>
                      <div ref={heroCtaRef} className="mt-5 flex flex-wrap items-center gap-4 max-md:mt-4 max-md:flex-nowrap max-md:gap-3.5 lg:hidden">
                        <NeumorphicButton size="lg" onClick={enroll} className="max-md:min-w-0 max-md:flex-1 max-sm:px-3">
                          Enroll Now · {price} <ArrowRight size={18} className="shrink-0 max-[359px]:hidden" />
                        </NeumorphicButton>
                        <Link to="/contact" className="inline-flex min-h-11 items-center text-neo-accent-deep font-semibold hover:underline max-md:shrink-0 max-md:text-sm">
                          Ask a question
                        </Link>
                      </div>
                    </div>
                    <div className="mt-5 md:mt-0 md:col-span-2 lg:hidden">
                      {/* No frame and no crop: the photo keeps its own aspect ratio. */}
                      <img
                        src={entry.image}
                        alt={entry.title}
                        className="mx-auto block h-auto w-auto max-w-full max-h-56 md:max-h-[22rem] rounded-neo-inner max-md:rounded-neo-btn"
                        decoding="async"
                      />
                    </div>
                  </div>

                  {(overview || pro?.promise) && (
                    <DetailSection title="About this course">
                      {overview && <p className="text-neo-fg/85 leading-relaxed max-md:text-[0.95rem] max-md:leading-normal">{overview}</p>}
                      {pro?.promise && (
                        <blockquote className="mt-4 border-l-4 border-neo-accent pl-4 text-neo-fg italic leading-relaxed max-md:mt-3 max-md:border-l-[3px] max-md:pl-3 max-md:text-[0.95rem] max-md:leading-normal">
                          {pro.promise}
                        </blockquote>
                      )}
                    </DetailSection>
                  )}

                  {(audienceText || (pro?.highlights && pro.highlights.length > 0)) && (
                    <div className="mt-6 grid gap-4 md:grid-cols-2 max-md:mt-5 max-md:gap-0 max-md:divide-y max-md:divide-neo-fg/10 max-md:rounded-3xl max-md:neo-surface max-md:px-4">
                      {audienceText && (
                        <div className="rounded-neo-btn p-5 md:neo-surface-sm max-md:rounded-none max-md:px-0 max-md:py-3.5">
                          <h2 className="flex items-center gap-2 text-lg max-md:text-base font-bold text-neo-fg">
                            <Users size={18} className="text-neo-accent max-md:hidden" aria-hidden="true" /> Who it&apos;s for
                          </h2>
                          <p className="mt-2 text-sm text-neo-muted leading-relaxed max-md:mt-1 max-md:leading-normal">{audienceText}</p>
                        </div>
                      )}
                      {pro?.highlights && pro.highlights.length > 0 && (
                        <div className="rounded-neo-btn p-5 md:neo-surface-sm max-md:rounded-none max-md:px-0 max-md:py-3.5">
                          <h2 className="flex items-center gap-2 text-lg max-md:text-base font-bold text-neo-fg">
                            <Info size={18} className="text-neo-accent max-md:hidden" aria-hidden="true" /> Good to know
                          </h2>
                          <ul className="mt-2 space-y-1.5 text-sm text-neo-muted max-md:mt-1.5 max-md:space-y-1">
                            {pro.highlights.map((h) => (
                              <li key={h} className="flex items-start gap-2 leading-snug">
                                <span aria-hidden="true" className="mt-[0.4rem] h-1.5 w-1.5 shrink-0 rounded-full bg-neo-accent-soft" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {hasLearn && (
                    <DetailSection id="learn" title="What you'll learn">
                      <CourseOutcomes items={learn!} />
                    </DetailSection>
                  )}

                  {pro && hasModules && (
                    <DetailSection id="modules" title="Course modules" intro={`${pro.modules} modules · ${pro.hours}`}>
                      <CourseModules modules={pro.moduleDetails} />
                    </DetailSection>
                  )}
                </div>

                <aside className="hidden lg:block" aria-label="Enrol">
                  <div className="sticky top-28">
                    <CourseSummaryCard
                      title={entry.title}
                      image={entry.image}
                      price={price}
                      duration={entry.duration}
                      modules={pro?.modules}
                      online={!!kid}
                      onEnroll={enroll}
                    />
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </section>

        <div id="faq" className="scroll-mt-12 md:scroll-mt-28">
          <FAQ items={faqs} className="pt-7 md:pt-12" />
        </div>
      </main>
      <Footer />

      {showStickyCta && (
        <div className="md:hidden fixed inset-x-0 bottom-0 z-30 neo-surface rounded-t-3xl px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-lg font-bold text-neo-fg leading-tight">{price}</p>
              <p className="text-sm text-neo-muted truncate">{entry.duration}</p>
            </div>
            <NeumorphicButton className="rounded-neo-btn min-h-12 shrink-0 px-6" onClick={enroll}>
              Enroll Now <ArrowRight size={18} aria-hidden="true" />
            </NeumorphicButton>
          </div>
        </div>
      )}

      <PaymentModal
        open={payOpen}
        onOpenChange={setPayOpen}
        productId={entry.productId}
        image={entry.image}
        duration={entry.duration}
        highlights={highlights}
      />
    </div>
  );
};

export default CourseDetail;
