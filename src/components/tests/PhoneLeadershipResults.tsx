import { ReactNode } from "react";
import { ReadMore } from "@/components/mobile";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import { leadershipStyleDescriptions, type LeadershipStyle, type LeadershipTestData } from "@/lib/tests/leadershipTestData";

export interface LeadershipResultsViewProps {
  testData: LeadershipTestData;
  scores: Record<LeadershipStyle, number>;
  /** Highest score first. */
  sortedStyles: LeadershipStyle[];
  dominantStyle: LeadershipStyle;
  secondaryStyle: LeadershipStyle;
  confidence?: { label: string; message: string };
  /** The small line above the style's name. */
  overline: string;
  /** Replaces the usual "explore more tests" wording. */
  backLabel?: string;
  imageFor: (style: LeadershipStyle) => string;
  onRetry: () => void;
  onBackToSelection?: () => void;
}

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
  testData,
  scores,
  sortedStyles,
  dominantStyle,
  secondaryStyle,
  confidence,
  overline,
  backLabel,
  imageFor,
  onRetry,
  onBackToSelection,
}: LeadershipResultsViewProps) => {
  const dominant = leadershipStyleDescriptions[dominantStyle];
  const secondary = leadershipStyleDescriptions[secondaryStyle];
  const maxScore = scores[sortedStyles[0]];

  return (
    <div className="min-h-[100dvh] bg-neo-base px-5 pb-24 pt-[4.5rem] text-neo-fg md:hidden">
      <div className="flex items-center gap-4">
        <h1 className="min-w-0 flex-1">
          <span className="block text-[0.9375rem] text-neo-muted">{overline}</span>
          <span className="block text-[1.625rem] font-bold leading-tight tracking-tight">{dominant.name}</span>
        </h1>
        <img
          src={imageFor(dominantStyle)}
          alt=""
          className="h-20 w-24 shrink-0 rounded-neo-btn object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>

      <ReadMore lines={4} className="mt-3 text-[0.9375rem] leading-normal">
        {dominant.description}
      </ReadMore>

      <div className="mt-2 rounded-3xl p-4 neo-surface">
        <dl className="space-y-2 text-[0.9375rem]">
          {([["Dominant", dominantStyle], ["Secondary", secondaryStyle]] as const).map(([label, style]) => (
            <div key={label} className="flex items-baseline justify-between gap-3">
              <dt className="text-neo-muted">
                {label}: <span className="font-semibold text-neo-fg">{leadershipStyleDescriptions[style].name}</span>
              </dt>
              <dd className="text-lg font-bold tabular-nums text-primary-dark">{scores[style]}</dd>
            </div>
          ))}
        </dl>
        {confidence && (
          <p className="mt-3 border-t border-neo-fg/10 pt-3 text-sm text-neo-muted">
            <span className="font-semibold text-neo-fg">{confidence.label}.</span> {confidence.message}
          </p>
        )}
      </div>

      <Accordion type="single" collapsible defaultValue="strengths" className="mt-4 divide-y divide-neo-fg/10 rounded-3xl px-4 neo-surface">
        <Row value="strengths" title="Key strengths">
          <Bullets items={dominant.strengths} />
        </Row>
        <Row value="limits" title="Areas to watch">
          <Bullets items={dominant.limitations} />
        </Row>
        <Row value="growth" title="Growth recommendations">
          <Bullets items={dominant.growthSuggestions} />
        </Row>
        <Row value="secondary" title={`Secondary style: ${secondary.name}`}>
          <p>{secondary.description}</p>
          <h3 className="mb-1.5 mt-3 font-semibold text-tone-ink">Key strengths</h3>
          <Bullets items={secondary.strengths.slice(0, 3)} />
          <h3 className="mb-1.5 mt-3 font-semibold text-tone-ink">Development tips</h3>
          <Bullets items={secondary.growthSuggestions.slice(0, 2)} />
        </Row>
        <Row value="scores" title={`All ${sortedStyles.length} scores`}>
          <ol className="space-y-2.5">
            {sortedStyles.map((style, i) => (
              <li key={style}>
                <div className={cn("flex justify-between gap-3 text-sm", i < 2 && "font-semibold text-neo-fg")}>
                  <span>{leadershipStyleDescriptions[style].name}</span>
                  <span className="tabular-nums">{scores[style]}</span>
                </div>
                <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full neo-inset-sm">
                  <div
                    className={cn("h-full rounded-full", i < 2 ? "bg-primary-dark" : "bg-neo-accent-mid/60")}
                    style={{ width: maxScore > 0 ? `${Math.max(0, (scores[style] / maxScore) * 100)}%` : 0 }}
                  />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm">Based on {testData.totalQuestions} questions.</p>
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
