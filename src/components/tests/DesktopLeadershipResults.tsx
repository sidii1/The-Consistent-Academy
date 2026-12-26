import { useEffect } from "react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import { leadershipStyleDescriptions } from "@/lib/tests/leadershipTestData";
import type { LeadershipResultsViewProps } from "./LeadershipResults";
import { StylePhotos } from "./StylePhotos";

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
  // A long question page may have been scrolled; results start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const dominant = styles && leadershipStyleDescriptions[styles.dominant];
  const secondary = styles && leadershipStyleDescriptions[styles.secondary];

  return (
    <div className="mx-auto max-w-[64rem] space-y-6 pb-10 text-neo-fg max-md:hidden">
      <div className={cn("grid items-center gap-x-8 gap-y-5 pt-1", styles && "lg:grid-cols-[minmax(0,1fr)_30rem]")}>
        <div>
          <h1>
            <span className="block text-[0.9375rem] text-neo-muted">{overline}</span>
            <span className="block text-[1.875rem] font-bold leading-tight tracking-tight text-tone-ink">{name}</span>
          </h1>
          {dominant && <p className="mt-2 max-w-[42rem] leading-normal">{dominant.description}</p>}
          <p className="mt-2 max-w-[42rem] text-sm text-neo-muted">
            <span className="font-semibold text-neo-fg">{note.label}.</span> {note.message}
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            {onBackToSelection && <NeumorphicButton className="px-7 text-[0.9375rem]" onClick={onBackToSelection}>{backLabel ?? "Explore More Tests"}</NeumorphicButton>}
            <NeumorphicButton variant="secondary" className="px-7 text-[0.9375rem]" onClick={onRetry}>
              Retake Assessment
            </NeumorphicButton>
          </div>
        </div>
        {styles && <StylePhotos style={styles.dominant} layout="feature" className="h-[17rem] max-lg:order-first max-lg:h-[20rem]" />}
      </div>

      {dominant && (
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
      )}

      <div className={cn("grid gap-6", styles && "lg:grid-cols-2")}>
        <section className="flex flex-col rounded-xl p-5 neo-surface">
          <h2 className={heading}>Complete Score Breakdown</h2>
          <p className="text-[0.8125rem] text-neo-muted">{scoreNote}</p>
          <ol className="mt-4 flex flex-1 flex-col justify-between gap-2.5">
            {scoreRows.map(({ style, name: styleName, score, share, highlighted }) => (
              <li key={style} className="grid grid-cols-[10.75rem_minmax(0,1fr)_1.75rem] items-center gap-3 text-sm">
                <span className={cn(highlighted ? "font-semibold text-tone-ink" : "text-neo-muted")}>{styleName}</span>
                <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full neo-inset-sm">
                  <span
                    className={cn("block h-full rounded-full", highlighted ? "bg-primary-dark" : "bg-neo-accent-mid/60")}
                    style={{ width: `${share}%` }}
                  />
                </span>
                <span className={cn("text-right tabular-nums", highlighted && "font-semibold text-primary-dark")}>{score}</span>
              </li>
            ))}
          </ol>
        </section>

        {styles && secondary && (
          <section className="rounded-xl p-5 neo-surface">
            <StylePhotos style={styles.secondary} layout="row" className="mb-4 h-[7.5rem]" />
            <p className="text-sm text-neo-muted">{styles.secondaryLabel}</p>
            <h2 className={heading}>{secondary.name}</h2>
            {styles.secondaryNote && <p className="text-sm text-neo-fg">{styles.secondaryNote}</p>}
            <p className="mt-2 text-sm leading-normal text-neo-muted">{secondary.description}</p>
            <h3 className="mt-3.5 text-[0.9375rem] font-semibold text-tone-ink">Key Strengths</h3>
            <Bullets items={secondary.strengths.slice(0, 3)} />
            <h3 className="mt-3.5 text-[0.9375rem] font-semibold text-tone-ink">Development Tips</h3>
            <Bullets items={secondary.growthSuggestions.slice(0, 2)} />
          </section>
        )}
      </div>
    </div>
  );
};
