import { ReactNode, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { useActiveSection, type PageSection } from "@/components/mobile";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";
import { cn } from "@/lib/utils";

export const CONTACT_EMAIL = "theconsistentacademy@gmail.com";
export const CONTACT_PHONE = "+91 77091 09830";
/** Bump when any policy text changes. */
export const LEGAL_LAST_UPDATED = "24 November 2026";

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

interface LegalPageProps {
  title: string;
  path: string;
  intro?: ReactNode;
  sections: LegalSection[];
}

const policyLinks = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Service" },
  { to: "/refund-policy", label: "Refund & Cancellation" },
  { to: "/shipping-policy", label: "Service Delivery" },
];

const slugify = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Shared layout for the policy pages (privacy, terms, refund, service delivery). */
export const LegalPage = ({ title, path, intro, sections }: LegalPageProps) => {
  const toc = useMemo<PageSection[]>(
    () => sections.map((s) => ({ id: slugify(s.heading), label: s.heading })),
    [sections],
  );
  const { active, go } = useActiveSection(toc, { offset: 112 });
  // Short last sections can't scroll up to the top, so a clicked entry stays marked until the reader scrolls.
  const [picked, setPicked] = useState<number | null>(null);
  const current = picked ?? active;

  useEffect(() => {
    if (picked === null) return;
    const clear = () => setPicked(null);
    const events = ["wheel", "touchmove", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, clear, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, clear));
  }, [picked]);

  return (
    // md+: clip (not hidden), so the contents column can stick.
    <div className="min-h-screen bg-neo-base max-md:overflow-x-hidden md:overflow-x-clip">
      <SEO {...routeSeo(path)} />
      <Navbar />
      <main>
        <SectionWrapper className="md:pt-28 max-md:pt-[4.5rem]">
          <h1 className="text-4xl lg:text-[2.75rem] md:leading-[1.1] max-md:text-[1.625rem] max-md:leading-tight font-bold text-neo-fg mb-2 max-md:mb-1">{title}</h1>
          <p className="text-sm text-neo-muted mb-6 max-md:mb-4">Last updated: {LEGAL_LAST_UPDATED}</p>

          <div className="md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
            {/* md+: contents list that follows the reader. */}
            <nav aria-label="On this page" className="max-md:hidden">
              <ol className="sticky top-28">
                {toc.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setPicked(i);
                        go(i);
                      }}
                      aria-current={i === current ? "location" : undefined}
                      className={cn(
                        "flex min-h-10 items-baseline gap-2.5 rounded-neo-inner px-3 py-2 text-[0.95rem] leading-snug transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-neo-focus",
                        i === current ? "font-semibold text-primary-dark shadow-neo-inset-sm" : "text-neo-muted hover:text-neo-fg",
                      )}
                    >
                      <span className="w-4 shrink-0 tabular-nums">{i + 1}</span>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="min-w-0">
              {/* Phones: plain text on the page, so lines are not squeezed by a card. */}
              <NeumorphicCard className="p-8 md:rounded-xl md:p-6 lg:p-8 max-md:p-0 max-sm:p-0 max-md:rounded-none max-sm:rounded-none max-md:shadow-none">
                {intro && <div className="text-neo-fg leading-relaxed mb-6 md:max-w-[44rem] md:text-lg md:leading-relaxed max-md:mb-5 max-md:text-[0.95rem] max-md:leading-normal">{intro}</div>}
                <div className="max-md:space-y-5 md:divide-y md:divide-neo-fg/10 md:border-t md:border-neo-fg/10">
                  {sections.map((s, i) => (
                    // xl: heading beside its text, which keeps lines short and uses the card's width.
                    <section
                      key={s.heading}
                      id={toc[i].id}
                      className="scroll-mt-28 outline-none md:py-6 md:last:pb-0 xl:grid xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-8"
                    >
                      <h2 className="text-xl font-semibold text-neo-fg mb-2 md:leading-snug max-md:mb-1 max-md:text-[1.0625rem] max-md:leading-snug">
                        {i + 1}. {s.heading}
                      </h2>
                      <div className="text-neo-fg/90 leading-relaxed space-y-3 md:max-w-[38rem] max-md:space-y-2 max-md:text-[0.95rem] max-md:leading-normal max-md:[&_ul]:pl-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_a]:text-neo-accent md:[&_a]:text-primary-dark [&_a]:underline">
                        {s.body}
                      </div>
                    </section>
                  ))}
                </div>
              </NeumorphicCard>

              <nav aria-label="Other policies" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm md:mt-6 md:text-base max-md:mt-4 max-md:gap-x-5 max-md:gap-y-0">
                {policyLinks
                  .filter((l) => l.to !== path)
                  .map((l) => (
                    <Link key={l.to} to={l.to} className="text-primary-dark hover:underline inline-flex min-h-11 items-center max-md:underline max-md:underline-offset-4">
                      {l.label}
                    </Link>
                  ))}
              </nav>
            </div>
          </div>
        </SectionWrapper>
      </main>
      <Footer />
    </div>
  );
};
