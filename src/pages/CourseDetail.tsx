import { ClayMain } from "@/components/ui/clay-main";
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
import { cn } from "@/lib/utils";
import { formatINR } from "@/shared/pricing";
import NotFound from "./NotFound";

/** md+ split used by the hero and the overview, so the photo and the facts card share one column. */
const SPLIT = "md:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20.75rem]";

const FACT = /(₹[\d,]+)|(\d{1,2}:\d{2}\s*–\s*\d{1,2}:\d{2}\s*[ap]m|\d+\s*hours?)/i;

/** One "Good to know" line: only its fee or its time is coloured, everything else stays neutral. */
const HighlightItem = ({ text }: { text: string }) => {
  const m = FACT.exec(text);
  const isPrice = !!m?.[1];
  return (
    <li className="flex items-start gap-2 leading-snug">
      <span
        aria-hidden="true"
        className={cn("mt-[0.4rem] h-1.5 w-1.5 shrink-0 rounded-full", !m ? "bg-tone-learn" : isPrice ? "bg-tone-price" : "bg-tone-when")}
      />
      <span>
        {m ? (
          <>
            {text.slice(0, m.index)}
            <span className={cn("font-semibold", isPrice ? "text-tone-price" : "text-tone-when")}>{m[0]}</span>
            {text.slice(m.index + m[0].length)}
          </>
        ) : (
          text
        )}
      </span>
    </li>
  );
};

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
  const hasFacts = !!audienceText || !!pro?.highlights?.length;
  // md+: a long "good to know" list gets its own full-width row instead of towering over the overview.
  const wideFacts = (pro?.highlights?.length ?? 0) > 4;
  const factsBeside = hasFacts && !wideFacts;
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
      <ClayMain>
        {/* TOP SPACING: the gap between the fixed navbar and the course title is this pt-… (phones / md+). */}
        <section id="overview" className="pt-16 md:pt-24 pb-2 max-md:pb-0 scroll-mt-28">
          <div className="container mx-auto px-4 max-md:px-5">
            <div>
              <div className="mb-1 max-md:mb-0">
                <Link
                  to="/courses"
                  className="-ml-3 inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-neo-btn px-3 text-base max-md:text-[0.95rem] font-semibold text-neo-accent-deep hover:underline active:shadow-neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus"
                >
                  <ArrowLeft size={18} aria-hidden="true" /> All courses
                </Link>
              </div>

              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_19.5rem] xl:gap-10">
                <div className="min-w-0">
                  {/* md+: title, tagline and facts beside the photo. From lg the enrol button moves to the side card. */}
                  <div className={cn("md:grid md:items-center md:gap-8", SPLIT)}>
                    <div>
                      <h1 className="text-[1.625rem] md:text-[2rem] xl:text-[2.5rem] font-bold text-tone-ink leading-tight md:leading-[1.1] md:tracking-tight md:text-balance">{entry.title}</h1>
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
                    <div className="mt-5 md:mt-0 md:neo-frame md:neo-surface md:[--frame-pad:8px] md:[--frame-r:24px]">
                      {/* Phones: uncropped. md+: 3:2, at most 332px wide, so even the smallest course photo (500px) stays sharp. */}
                      <img
                        src={entry.image}
                        alt={entry.title}
                        className="mx-auto block h-auto w-auto max-w-full max-h-56 md:max-h-none md:w-full md:aspect-[3/2] md:object-cover max-md:rounded-neo-btn"
                        decoding="async"
                      />
                    </div>
                  </div>

                  {/* md+: "who it's for" and "good to know" sit beside the overview, on the photo's column. */}
                  <div className={cn("md:mt-10 md:gap-8", factsBeside && "md:grid md:items-start", factsBeside && SPLIT)}>
                    {(overview || pro?.promise) && (
                      <DetailSection title="About this course" className="md:mt-0">
                        {overview && <p className="max-w-[42rem] text-neo-fg/85 leading-relaxed max-md:text-[0.95rem] max-md:leading-normal">{overview}</p>}
                        {pro?.promise && (
                          <blockquote className="mt-4 border-l-4 border-neo-accent pl-4 text-neo-fg leading-relaxed md:border-l-0 md:pl-0 md:font-semibold md:text-tone-ink max-md:italic max-md:mt-3 max-md:border-l-[3px] max-md:pl-3 max-md:text-[0.95rem] max-md:leading-normal">
                            {pro.promise}
                          </blockquote>
                        )}
                      </DetailSection>
                    )}

                    {hasFacts && (
                      <div
                        className={cn(
                          "grid max-md:mt-5 divide-y divide-neo-fg/10 rounded-3xl neo-surface px-4 md:rounded-xl md:px-5",
                          wideFacts && "md:mt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:divide-x md:divide-y-0 md:px-0 md:[&>div]:px-6",
                        )}
                      >
                        {audienceText && (
                          <div className="py-3.5 md:py-4">
                            <h2 className="flex items-center gap-2 text-base md:text-lg font-bold text-tone-who">
                              <Users size={18} aria-hidden="true" /> Who it&apos;s for
                            </h2>
                            <p className="mt-2 text-sm text-neo-muted leading-relaxed max-md:mt-1 max-md:leading-normal">{audienceText}</p>
                          </div>
                        )}
                        {pro?.highlights && pro.highlights.length > 0 && (
                          <div className="py-3.5 md:py-4">
                            <h2 className="flex items-center gap-2 text-base md:text-lg font-bold text-tone-ink">
                              <Info size={18} className="text-neo-accent" aria-hidden="true" /> Good to know
                            </h2>
                            <ul className={cn("mt-1.5 md:mt-2 grid gap-1 md:gap-1.5 text-sm text-neo-muted", wideFacts && "md:grid-cols-2 md:gap-x-6")}>
                              {pro.highlights.map((h) => (
                                <HighlightItem key={h} text={h} />
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {hasLearn && (
                    <DetailSection id="learn" title="What you'll learn">
                      <CourseOutcomes items={learn!} />
                    </DetailSection>
                  )}

                  {pro && hasModules && (
                    <DetailSection id="modules" title="Course modules" intro={
                        <>
                          <span className="font-medium text-tone-learn">{pro.modules} modules</span> ·{" "}
                          <span className="font-medium text-tone-when">{pro.hours}</span>
                        </>
                      }>
                      <CourseModules modules={pro.moduleDetails} />
                    </DetailSection>
                  )}
                </div>

                <aside className="hidden lg:block" aria-label="Enrol">
                  <div className="sticky top-28">
                    <CourseSummaryCard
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
      </ClayMain>
      <Footer />

      {showStickyCta && (
        <div className="md:hidden fixed inset-x-0 bottom-0 z-30 neo-surface rounded-t-3xl px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-lg font-bold text-tone-price leading-tight">{price}</p>
              <p className="text-sm font-medium text-tone-when truncate">{entry.duration}</p>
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
