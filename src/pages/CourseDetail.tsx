import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle, Clock, Wifi } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MobileSectionNav, type PageSection } from "@/components/mobile";
import { SEO } from "@/components/SEO";
import { FAQ } from "@/components/FAQ";
import { PaymentModal } from "@/components/payments/PaymentModal";
import { courses, kidsCourses } from "@/data/courses";
import { courseFaqs } from "@/data/faqs";
import { courseEntries, courseJsonLd } from "@/seo/site";
import { formatINR } from "../../shared/pricing";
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
  const sections = useMemo<PageSection[]>(
    () => [
      { id: "overview", label: "Overview" },
      ...(hasModules ? [{ id: "modules", label: "Modules" }] : []),
      { id: "faq", label: "FAQ" },
    ],
    [hasModules],
  );

  if (!entry) return <NotFound />;

  const audienceText = pro
    ? Array.isArray(pro.targetAudience)
      ? pro.targetAudience.join(", ")
      : pro.targetAudience
    : undefined;
  const highlights = pro?.highlights ?? kid?.features;
  const faqs = courseFaqs({
    title: entry.title,
    productId: pro?.productId,
    kidsId: kid?.id,
    duration: entry.duration,
    audience: audienceText,
  });

  return (
    <div className="min-h-screen bg-neo-base overflow-x-hidden max-md:pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
      <SEO
        title={`${entry.title} | The Consistent Academy`}
        description={`${entry.description} ${formatINR(entry.price)}. ${entry.duration}. The Consistent Academy, Pune and online.`}
        canonical={`/courses/${entry.slug}`}
        schema={courseJsonLd(entry)}
      />
      <Navbar />
      <MobileSectionNav sections={sections} />
      <main>
        <SectionWrapper id="overview" className="pt-28 md:pt-36 max-sm:pt-24">
          <div className="max-w-4xl mx-auto">
            <Link
              to="/courses"
              className="-ml-3 mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-neo-btn px-3 text-base font-semibold text-neo-accent-deep hover:underline active:shadow-neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus"
            >
              <ArrowLeft size={18} aria-hidden="true" /> All courses
            </Link>

            <div className="grid md:grid-cols-5 gap-8 items-start">
              <div className="md:col-span-3">
                <h1 className="text-3xl md:text-4xl font-bold text-neo-fg leading-tight">{entry.title}</h1>
                {entry.subtitle && <p className="text-lg text-primary-dark mt-2">{entry.subtitle}</p>}
                <p className="text-neo-muted mt-4 leading-relaxed">{entry.description}</p>

                <div className="flex flex-wrap items-center gap-3 mt-5 text-sm">
                  <span className="neo-inset-sm rounded-full inline-flex items-center gap-1.5 px-3 py-1 font-semibold text-primary-dark">
                    <Clock size={14} /> {entry.duration}
                  </span>
                  {pro && (
                    <span className="neo-inset-sm rounded-full px-3 py-1 font-semibold text-primary-dark">
                      {pro.modules} Modules
                    </span>
                  )}
                  {kid && (
                    <span className="neo-inset-sm rounded-full inline-flex items-center gap-1.5 px-3 py-1 font-semibold text-primary-dark">
                      <Wifi size={14} /> Online
                    </span>
                  )}
                </div>

                <div ref={heroCtaRef} className="mt-6 flex flex-wrap items-center gap-4">
                  <NeumorphicButton size="lg" onClick={() => setPayOpen(true)}>
                    Enroll Now · {formatINR(entry.price)} <ArrowRight size={18} />
                  </NeumorphicButton>
                  <Link to="/contact" className="inline-flex min-h-11 items-center text-neo-accent-deep font-semibold hover:underline">
                    Ask a question
                  </Link>
                </div>
              </div>

              <div className="md:col-span-2">
                {/* No frame and no crop: the photo keeps its own aspect ratio. */}
                <img
                  src={entry.image}
                  alt={entry.title}
                  className="mx-auto block h-auto w-auto max-w-full max-h-[28rem] rounded-neo-inner"
                  decoding="async"
                />
              </div>
            </div>

            {pro?.promise && (
              <p className="mt-10 text-neo-fg italic text-lg border-l-4 border-neo-accent pl-4">{pro.promise}</p>
            )}

            {audienceText && (
              <div className="mt-10">
                <h2 className="text-2xl font-bold text-neo-fg mb-2">Who it&apos;s for</h2>
                <p className="text-neo-muted leading-relaxed">{audienceText}</p>
              </div>
            )}

            {highlights && highlights.length > 0 && (
              <div className="mt-10">
                <h2 className="text-2xl font-bold text-neo-fg mb-4">{pro ? "Course highlights" : "What you'll learn"}</h2>
                <ul className="space-y-2">
                  {highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-neo-muted">
                      <CheckCircle size={16} className="text-neo-accent mt-1 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {pro && hasModules && (
              <div id="modules" className="mt-10 scroll-mt-36">
                <h2 className="text-2xl font-bold text-neo-fg mb-4">Course modules</h2>
                {/* Phones: one module open at a time keeps the page short. */}
                <Accordion type="single" collapsible className="md:hidden space-y-3">
                  {pro.moduleDetails.map((m, i) => (
                    <AccordionItem key={m.title} value={`module-${i}`} className="border-b-0 neo-surface-sm rounded-neo-btn px-4">
                      <AccordionTrigger className="min-h-11 gap-3 py-3 text-left hover:no-underline focus-visible:outline-none focus-visible:shadow-neo-focus">
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="font-semibold text-neo-fg leading-snug">{m.title}</span>
                          {m.duration && <span className="mt-0.5 text-sm font-semibold text-neo-accent-deep">{m.duration}</span>}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <ul className="list-disc pl-5 space-y-1 text-neo-muted text-sm">
                          {m.topics.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                <div className="hidden md:block space-y-4">
                  {pro.moduleDetails.map((m) => (
                    <NeumorphicCard key={m.title} className="p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-semibold text-neo-fg">{m.title}</h3>
                        {m.duration && <span className="text-sm text-primary-dark font-semibold">{m.duration}</span>}
                      </div>
                      <ul className="mt-3 list-disc pl-5 space-y-1 text-neo-muted text-sm">
                        {m.topics.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </NeumorphicCard>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionWrapper>

        <div id="faq" className="scroll-mt-28">
          <FAQ items={faqs} />
        </div>
      </main>
      <Footer />

      {showStickyCta && (
        <div className="md:hidden fixed inset-x-0 bottom-0 z-30 neo-surface rounded-t-neo-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-lg font-bold text-neo-fg leading-tight">{formatINR(entry.price)}</p>
              <p className="text-sm text-neo-muted truncate">{entry.duration}</p>
            </div>
            <NeumorphicButton className="rounded-neo-btn min-h-12 shrink-0 px-6" onClick={() => setPayOpen(true)}>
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
