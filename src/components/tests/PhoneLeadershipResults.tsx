import { ReactNode } from "react";
import { ReadMore } from "@/components/mobile";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import { leadershipStyleDescriptions } from "@/lib/tests/leadershipTestData";
import type { LeadershipResultsViewProps } from "./LeadershipResults";
import { StylePhotos } from "./StylePhotos";

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1.5 pl-5 marker:text-primary-dark">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

const Row = ({ value, title, children }: { value: string; title: string; children: ReactNode }) => (
  <AccordionItem value={value} className="border-0">
    <AccordionTrigger className="min-h-[3.25rem] gap-3 rounded-neo-inner py-2.5 text-left text-base font-semibold text-tone-ink hover:no-underline focus-visible:shadow-neo-focus focus-visible:outline-none">
      {title}
    </AccordionTrigger>
    <AccordionContent className="pb-4 text-[0.9375rem] leading-normal text-neo-muted">{children}</AccordionContent>
  </AccordionItem>
);

/** Leadership results below md: the style and scores first, everything else in one accordion card. */
export const PhoneLeadershipResults = ({
  name,
  overline,
  note,
  styles,
  scoreRows,
  scoreNote,
  backLabel,
  onRetry,
  onBackToSelection,
}: LeadershipResultsViewProps) => {
  const dominant = styles && leadershipStyleDescriptions[styles.dominant];
  const secondary = styles && leadershipStyleDescriptions[styles.secondary];

  return (
    <div className="min-h-[100dvh] bg-neo-base px-5 pb-24 pt-[4.5rem] text-neo-fg md:hidden">
      <h1>
        <span className="block text-[0.9375rem] text-neo-muted">{overline}</span>
        <span className="block text-[1.625rem] font-bold leading-tight tracking-tight">{name}</span>
      </h1>

      {styles && dominant && (
        <>
          <StylePhotos style={styles.dominant} layout="feature" className="mt-3 h-[11.75rem]" />
          <ReadMore lines={4} className="mt-3 text-[0.9375rem] leading-normal">
            {dominant.description}
          </ReadMore>
        </>
      )}

      <div className="mt-2 rounded-3xl p-4 neo-surface">
        {styles && (
          <dl className="mb-3 space-y-2 border-b border-neo-fg/10 pb-3 text-[0.9375rem]">
            {scoreRows
              .filter((r) => r.highlighted)
              .map((r) => (
                <div key={r.style} className="flex items-baseline justify-between gap-3">
                  <dt className="text-neo-muted">
                    {r.style === styles.dominant ? "Main" : styles.secondaryLabel.replace(" main style", "").replace(" style", "")}:{" "}
                    <span className="font-semibold text-neo-fg">{r.name}</span>
                  </dt>
                  <dd className="text-lg font-bold tabular-nums text-primary-dark">{r.score}</dd>
                </div>
              ))}
          </dl>
        )}
        <p className="text-sm text-neo-muted">
          <span className="font-semibold text-neo-fg">{note.label}.</span> {note.message}
        </p>
      </div>

      <Accordion
        type="single"
        collapsible
        defaultValue={styles ? "strengths" : "scores"}
        className="mt-4 divide-y divide-neo-fg/10 rounded-3xl px-4 neo-surface"
      >
        {dominant && (
          <>
            <Row value="strengths" title="Key strengths">
              <Bullets items={dominant.strengths} />
            </Row>
            <Row value="limits" title="Areas to watch">
              <Bullets items={dominant.limitations} />
            </Row>
            <Row value="growth" title="Growth recommendations">
              <Bullets items={dominant.growthSuggestions} />
            </Row>
          </>
        )}
        {styles && secondary && (
          <Row value="secondary" title={`${styles.secondaryLabel}: ${secondary.name}`}>
            <StylePhotos style={styles.secondary} layout="row" className="mb-3 h-20" />
            {styles.secondaryNote && <p className="mb-2 text-neo-fg">{styles.secondaryNote}</p>}
            <p>{secondary.description}</p>
            <h3 className="mb-1.5 mt-3 font-semibold text-tone-ink">Key strengths</h3>
            <Bullets items={secondary.strengths.slice(0, 3)} />
            <h3 className="mb-1.5 mt-3 font-semibold text-tone-ink">Development tips</h3>
            <Bullets items={secondary.growthSuggestions.slice(0, 2)} />
          </Row>
        )}
        <Row value="scores" title={`All ${scoreRows.length} scores`}>
          <ol className="space-y-2.5">
            {scoreRows.map((r) => (
              <li key={r.style}>
                <div className={cn("flex justify-between gap-3 text-sm", r.highlighted && "font-semibold text-neo-fg")}>
                  <span>{r.name}</span>
                  <span className="tabular-nums">{r.score}</span>
                </div>
                <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full neo-inset-sm">
                  <div
                    className={cn("h-full rounded-full", r.highlighted ? "bg-primary-dark" : "bg-neo-accent-mid/60")}
                    style={{ width: `${r.share}%` }}
                  />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm">{scoreNote}</p>
        </Row>
      </Accordion>

      <div className="mt-5 space-y-3">
        {onBackToSelection && (
          <NeumorphicButton className="w-full rounded-neo-btn" onClick={onBackToSelection}>
            {backLabel ?? "Explore more tests"}
          </NeumorphicButton>
        )}
        <NeumorphicButton variant="secondary" className="w-full" onClick={onRetry}>
          Retake assessment
        </NeumorphicButton>
      </div>
    </div>
  );
};
