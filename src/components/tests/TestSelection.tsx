import { ChevronDown, ListChecks, UserRound } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";

export type TestKey = "kids" | "adults" | "leadership";

interface TestSelectionProps {
  onSelect: (test: TestKey) => void;
  onOpenAccount: () => void;
  onSignOut: () => void;
}

const TESTS: { key: TestKey; name: string; audience: string; count: number; details: string[] }[] = [
  {
    key: "kids",
    name: "Kids Test",
    audience: "Age 5-17 years",
    count: 25,
    details: ["Basic grammar concepts", "Fill in the blanks, analogies, synonyms, and more", "Age-appropriate difficulty level"],
  },
  {
    key: "adults",
    name: "Adults Test",
    audience: "Advanced learners",
    count: 28,
    details: ["Advanced grammar", "Idioms, analogies, vocabulary, and sentence improvement", "Professional-level difficulty"],
  },
  {
    key: "leadership",
    name: "Leadership",
    audience: "Style assessment",
    count: 60,
    details: ["6 leadership dimensions", "Discover your dominant leadership style", "Psychometric self-assessment"],
  },
];

/** Phones: all three tests as rows of one card, details on request. */
const PhoneSelection = ({ onSelect, onOpenAccount, onSignOut }: TestSelectionProps) => (
  <div className="md:hidden">
    <h1 className="text-[1.625rem] font-bold leading-tight tracking-tight text-tone-ink">Choose Your Test</h1>
    <p className="mt-1 text-[0.9375rem] text-neo-muted">Select a test to begin your assessment</p>

    <NeumorphicButton variant="secondary" className="mt-4 w-full rounded-neo-btn text-[0.9375rem]" onClick={onOpenAccount}>
      <UserRound className="h-4 w-4" aria-hidden="true" />
      My account
    </NeumorphicButton>

    <ul className="mt-4 divide-y divide-neo-fg/10 rounded-3xl px-4 neo-surface">
      {TESTS.map(({ key, name, audience, count, details }) => (
        <li key={key} className="pb-1 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[1.0625rem] font-semibold leading-snug text-tone-ink">{name}</h2>
              <p className={cn("text-sm font-medium", key === "leadership" ? "text-tone-learn" : "text-tone-who")}>{audience}</p>
            </div>
            <NeumorphicButton
              onClick={() => onSelect(key)}
              aria-label={`Start ${name}`}
              className="shrink-0 rounded-neo-btn px-6 text-[0.9375rem] max-sm:px-6"
            >
              Start
            </NeumorphicButton>
          </div>
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-neo-inner text-sm text-neo-fg focus-visible:shadow-neo-focus focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-1.5 font-medium text-tone-learn">
                <ListChecks className="h-4 w-4" aria-hidden="true" />
                {count} questions
              </span>
              <span className="ml-auto flex items-center gap-1 font-semibold text-primary-dark">
                What it covers
                <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </span>
            </summary>
            <ul className="list-disc space-y-1 pb-3 pl-5 text-sm leading-relaxed text-neo-muted marker:text-primary-dark">
              {details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </details>
        </li>
      ))}
    </ul>

    <button
      type="button"
      onClick={onSignOut}
      className="mt-3 min-h-11 rounded-neo-inner px-2 text-sm font-medium text-neo-muted underline underline-offset-4 focus-visible:shadow-neo-focus focus-visible:outline-none"
    >
      Sign out
    </button>
  </div>
);

export const TestSelection = ({ onSelect, onOpenAccount, onSignOut }: TestSelectionProps) => (
  <>
    <PhoneSelection onSelect={onSelect} onOpenAccount={onOpenAccount} onSignOut={onSignOut} />

    <div className="mx-auto max-w-[64rem] text-neo-fg max-md:hidden">
      <div className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-[1.875rem] font-bold leading-tight tracking-tight text-tone-ink">Choose Your Test</h1>
          <p className="mt-0.5 text-neo-muted">Select a test to begin your assessment</p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-11 rounded-neo-inner px-2 text-sm font-medium text-neo-muted underline underline-offset-4 hover:text-neo-fg focus-visible:shadow-neo-focus focus-visible:outline-none"
          >
            Sign out
          </button>
          <NeumorphicButton variant="secondary" className="px-6 text-[0.9375rem]" onClick={onOpenAccount}>
            <UserRound className="h-4 w-4" aria-hidden="true" />
            My account
          </NeumorphicButton>
        </div>
      </div>

      <ul className="mt-5 grid grid-cols-3 gap-6 md:max-lg:gap-4">
        {TESTS.map(({ key, name, audience, count, details }) => (
          <li key={key} className="flex flex-col rounded-xl p-6 neo-surface md:max-lg:p-5">
            <h2 className="text-xl font-bold leading-snug text-tone-ink">{name}</h2>
            <p className={cn("text-[0.9375rem] font-medium", key === "leadership" ? "text-tone-learn" : "text-tone-who")}>{audience}</p>
            <p className="mt-3.5 flex items-baseline gap-1.5 self-start rounded-full px-4 py-2 text-[0.9375rem] neo-inset-sm">
              <span className="text-xl font-bold leading-none tabular-nums text-primary-dark">{count}</span>
              questions
            </p>
            <h3 className="mt-4 text-sm font-semibold">What it covers</h3>
            <ul className="mb-5 mt-1.5 list-disc space-y-1 pl-5 text-[0.9375rem] leading-normal text-neo-muted marker:text-primary-dark">
              {details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <NeumorphicButton onClick={() => onSelect(key)} className="mt-auto w-full px-4 text-[0.9375rem]">
              Start {name}
            </NeumorphicButton>
          </li>
        ))}
      </ul>
    </div>
  </>
);
