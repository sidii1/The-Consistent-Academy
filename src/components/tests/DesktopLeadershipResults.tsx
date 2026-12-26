import { useEffect } from "react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import { leadershipStyleDescriptions } from "@/lib/tests/leadershipTestData";
import type { LeadershipResultsViewProps } from "./PhoneLeadershipResults";

const heading = "text-lg font-bold leading-snug text-tone-ink";

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-normal marker:text-primary-dark">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/** Leadership results from md up: the style, what it means in three columns, then all scores beside the secondary style. */
export const DesktopLeadershipResults = ({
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
  // A long question page may have been scrolled; results start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const dominant = leadershipStyleDescriptions[dominantStyle];
  const secondary = leadershipStyleDescriptions[secondaryStyle];
  const maxScore = scores[sortedStyles[0]];

  return (
    <div className="mx-auto max-w-[64rem] space-y-6 pb-10 text-neo-fg max-md:hidden">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-8 pt-1">
        <div>
          <h1>
            <span className="block text-[0.9375rem] text-neo-muted">{overline}</span>
            <span className="block text-[1.875rem] font-bold leading-tight tracking-tight text-tone-ink">{dominant.name}</span>
          </h1>
          <p className="mt-2 max-w-[42rem] leading-normal">{dominant.description}</p>
          {confidence && (
            <p className="mt-2 max-w-[42rem] text-sm text-neo-muted">
              <span className="font-semibold text-neo-fg">{confidence.label}.</span> {confidence.message}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-4">
            {onBackToSelection && <NeumorphicButton className="px-7 text-[0.9375rem]" onClick={onBackToSelection}>{backLabel ?? "Explore More Tests"}</NeumorphicButton>}
            <NeumorphicButton variant="secondary" className="px-7 text-[0.9375rem]" onClick={onRetry}>
              Retake Assessment
            </NeumorphicButton>
          </div>
        </div>
        <div className="neo-frame h-[12.5rem] w-[13.75rem] neo-surface [--frame-r:24px] [--frame-pad:7px]">
          <img
            src={imageFor(dominantStyle)}
            alt=""
            width={206}
            height={186}
            className="h-full w-full object-cover object-top"
            onError={(e) => {
              e.currentTarget.parentElement!.style.display = "none";
            }}
          />
        </div>
      </div>

      <section aria-label={`About the ${dominant.name} style`} className="grid gap-6 lg:grid-cols-3">
        {([
          ["Key Strengths", dominant.strengths],
          ["Areas to Watch", dominant.limitations],
          ["Growth Recommendations", dominant.growthSuggestions],
        ] as const).map(([title, items]) => (
          <div key={title} className="rounded-xl p-5 neo-surface">
            <h2 className={heading}>{title}</h2>
            <Bullets items={items} />
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col rounded-xl p-5 neo-surface">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className={heading}>Complete Score Breakdown</h2>
            <p className="text-[0.8125rem] text-neo-muted">
              {sortedStyles.length} leadership styles, {testData.totalQuestions} questions
            </p>
          </div>
          <ol className="mt-4 flex flex-1 flex-col justify-between gap-2.5">
            {sortedStyles.map((style, i) => (
              <li key={style} className="grid grid-cols-[10.75rem_minmax(0,1fr)_1.75rem] items-center gap-3 text-sm">
                <span className={cn(i < 2 ? "font-semibold text-tone-ink" : "text-neo-muted")}>
                  {leadershipStyleDescriptions[style].name}
                </span>
                <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full neo-inset-sm">
                  <span
                    className={cn("block h-full rounded-full", i < 2 ? "bg-primary-dark" : "bg-neo-accent-mid/60")}
                    style={{ width: maxScore > 0 ? `${Math.max(0, (scores[style] / maxScore) * 100)}%` : 0 }}
                  />
                </span>
                <span className={cn("text-right tabular-nums", i < 2 && "font-semibold text-primary-dark")}>{scores[style]}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl p-5 neo-surface">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-neo-muted">Secondary style</p>
              <h2 className={heading}>{secondary.name}</h2>
            </div>
            <img
              src={imageFor(secondaryStyle)}
              alt=""
              width={92}
              height={68}
              className="h-[4.25rem] w-[5.75rem] shrink-0 rounded-neo-btn object-cover object-top"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <p className="mt-2 text-sm leading-normal text-neo-muted">{secondary.description}</p>
          <h3 className="mt-3.5 text-[0.9375rem] font-semibold text-tone-ink">Key Strengths</h3>
          <Bullets items={secondary.strengths.slice(0, 3)} />
          <h3 className="mt-3.5 text-[0.9375rem] font-semibold text-tone-ink">Development Tips</h3>
          <Bullets items={secondary.growthSuggestions.slice(0, 2)} />
        </section>
      </div>
    </div>
  );
};
