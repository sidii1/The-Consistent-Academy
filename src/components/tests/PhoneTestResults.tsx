import { useState } from "react";
import { ArrowLeft, CheckCircle2, ChevronDown, CircleDashed, XCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import type { Question, TestData } from "@/lib/tests/testData";
import { answerExplanation, optionText, overallFeedback, sectionAdvice, sectionPriority } from "./testFeedback";

export interface TestResultsViewProps {
  testData: TestData;
  heading: string;
  subtitle: string;
  /** Replaces the usual "back to the tests" wording. */
  backLabel?: string;
  userAnswers: { [questionId: number]: string };
  allQuestions: Question[];
  score: { correct: number; total: number; percentage: number };
  level: string;
  /** Answered but wrong, grouped by section. */
  errorsBySection: { [section: string]: Question[] };
  showReview: boolean;
  onShowReview: (show: boolean) => void;
  onBackToSelection?: () => void;
}

/** Items of a long list shown before "Show all". */
const PREVIEW = 5;

const focusRing = "focus-visible:outline-none focus-visible:shadow-neo-focus";
const heading = "text-lg font-semibold leading-snug text-tone-ink";
const card = "rounded-3xl px-4 neo-surface";

const BackLink = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn("-ml-1 flex min-h-11 items-center gap-1.5 rounded-neo-inner px-1 text-sm font-semibold text-primary-dark", focusRing)}
  >
    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    {children}
  </button>
);

const ShowAll = ({ count, onClick }: { count: number; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn("flex min-h-12 w-full items-center justify-center gap-1.5 rounded-neo-inner text-sm font-semibold text-primary-dark", focusRing)}
  >
    Show all {count}
    <ChevronDown className="h-4 w-4" aria-hidden="true" />
  </button>
);

/** Grammar-test results below md: score first, then the answers; the AI review is its own view. */
export const PhoneTestResults = ({
  testData,
  heading: title,
  subtitle,
  backLabel,
  userAnswers,
  allQuestions,
  score,
  level,
  errorsBySection,
  showReview,
  onShowReview,
  onBackToSelection,
}: TestResultsViewProps) => {
  const items = allQuestions.map((question, i) => {
    const answer = userAnswers[question.id];
    return { question, number: i + 1, answer, isCorrect: answer === question.correctAnswer };
  });
  const toReview = items.filter((item) => !item.isCorrect);
  const mistakes = items.filter((item) => !item.isCorrect && item.answer !== undefined);
  const sections = Object.entries(errorsBySection);

  const [filter, setFilter] = useState<"review" | "all">(toReview.length > 0 ? "review" : "all");
  const [expanded, setExpanded] = useState(false);
  const [allMistakes, setAllMistakes] = useState(false);

  const openView = (review: boolean) => {
    onShowReview(review);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  if (showReview) {
    return (
      <div className="min-h-[100dvh] space-y-6 bg-neo-base px-5 pb-24 pt-16 text-neo-fg md:hidden">
        <div>
          <BackLink onClick={() => openView(false)}>Back to results</BackLink>
          <h1 className="text-[1.625rem] font-bold leading-tight tracking-tight">AI Performance Analysis</h1>
          <p className="mt-1 text-sm text-neo-muted">Personalized insights for {testData.title}</p>
          <p className="mt-3 text-[0.9375rem] leading-relaxed">
            {overallFeedback(score.percentage, sections.length, mistakes.length)}
          </p>
        </div>

        {sections.length > 0 && (
          <section>
            <h2 className={heading}>Where to focus</h2>
            <ul className={cn(card, "mt-3 divide-y divide-neo-fg/10")}>
              {sections.map(([section, questions]) => (
                <li key={section} className="py-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-semibold">{section}</h3>
                    <p className="shrink-0 text-[0.8125rem] text-neo-muted">{sectionPriority(questions.length)} priority</p>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-neo-muted [&_strong]:font-semibold [&_strong]:text-neo-fg">
                    {sectionAdvice(section, questions.length)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {mistakes.length > 0 && (
          <section>
            <h2 className={heading}>Your mistakes, explained</h2>
            <Accordion type="multiple" className={cn(card, "mt-3 divide-y divide-neo-fg/10")}>
              {(allMistakes ? mistakes : mistakes.slice(0, PREVIEW)).map(({ question, number, answer }) => (
                <AccordionItem key={question.id} value={String(question.id)} className="border-0">
                  <AccordionTrigger className={cn("gap-3 rounded-neo-inner py-3 text-left text-[0.9375rem] leading-snug hover:no-underline", focusRing)}>
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      <span className="text-neo-muted">{number}. </span>
                      {question.question}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-1 pb-4 text-sm leading-relaxed">
                    <p>Your answer: {optionText(question, answer)}</p>
                    <p className="font-semibold">Correct answer: {optionText(question, question.correctAnswer)}</p>
                    <p className="pt-1 text-neo-muted">{answerExplanation(question)}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
              {!allMistakes && mistakes.length > PREVIEW && (
                <div>
                  <ShowAll count={mistakes.length} onClick={() => setAllMistakes(true)} />
                </div>
              )}
            </Accordion>
          </section>
        )}

        <section>
          <h2 className={heading}>Personalized action plan</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-[0.9375rem] leading-relaxed text-neo-muted marker:text-primary-dark [&_strong]:font-semibold [&_strong]:text-neo-fg">
            {score.percentage < 60 && (
              <li><strong>Daily Practice:</strong> Dedicate 15-20 minutes daily to grammar exercises focusing on your weak areas</li>
            )}
            <li><strong>Review Mistakes:</strong> Revisit each incorrect answer and understand the underlying rule or concept</li>
            {sections.length > 0 && (
              <li><strong>Targeted Study:</strong> Focus on {sections[0][0]} as your primary improvement area</li>
            )}
            <li><strong>Read Actively:</strong> Read diverse content and note grammar patterns, new vocabulary, and sentence structures</li>
          </ul>
        </section>

        <NeumorphicButton variant="secondary" className="w-full text-[0.9375rem]" onClick={() => openView(false)}>
          Back to results
        </NeumorphicButton>
      </div>
    );
  }

  const listed = filter === "review" ? toReview : items;
  const visible = expanded ? listed : listed.slice(0, PREVIEW);

  return (
    <div className="min-h-[100dvh] bg-neo-base px-5 pb-24 pt-16 text-neo-fg md:hidden">
      {onBackToSelection && <BackLink onClick={onBackToSelection}>{backLabel ?? "All tests"}</BackLink>}
      <h1 className="text-[1.625rem] font-bold leading-tight tracking-tight">{title}</h1>
      <p className="mt-1 text-[0.9375rem] text-neo-muted">{subtitle}</p>

      <div className={cn(card, "mt-4 py-4")}>
        <div className="flex items-end justify-between gap-3">
          <p className="text-[2.75rem] font-bold leading-none tabular-nums text-primary-dark">{score.percentage}%</p>
          <p className="text-base font-semibold">{level} level</p>
        </div>
        <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full neo-inset-sm">
          <div className="h-full rounded-full bg-primary-dark" style={{ width: `${score.percentage}%` }} />
        </div>
        <p className="mt-3 text-sm text-neo-muted">
          <span className="font-semibold text-neo-fg">{score.correct} of {score.total}</span> correct,{" "}
          {Object.keys(userAnswers).length} attempted.{" "}
          {score.percentage >= 80
            ? "Excellent work! You have a strong grasp of grammar!"
            : score.percentage >= 60
              ? "Good job! Keep practicing to improve further!"
              : "Keep learning! Practice makes perfect!"}
        </p>
      </div>

      <NeumorphicButton className="mt-4 w-full rounded-neo-btn" onClick={() => openView(true)}>
        Get AI Review &amp; Insights
      </NeumorphicButton>

      <section className="mt-7">
        <h2 className={heading}>Answer review</h2>
        {toReview.length > 0 && (
          <div role="group" aria-label="Filter answers" className="mt-3 grid grid-cols-2 gap-1 rounded-neo-btn p-1 neo-inset-sm">
            {([["review", `To review (${toReview.length})`], ["all", `All (${items.length})`]] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => {
                  setFilter(key);
                  setExpanded(false);
                }}
                className={cn(
                  "min-h-11 rounded-neo-inner text-sm font-semibold",
                  filter === key ? "bg-neo-base text-primary-dark shadow-neo-flat-xs" : "text-neo-muted",
                  focusRing,
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <ol className={cn(card, "mt-3 divide-y divide-neo-fg/10")}>
          {visible.map(({ question, number, answer, isCorrect }) => {
            const [Icon, status, tone] = isCorrect
              ? ([CheckCircle2, "Correct", "text-neo-success-deep"] as const)
              : answer !== undefined
                ? ([XCircle, "Incorrect", "text-red-700"] as const)
                : ([CircleDashed, "Not answered", "text-neo-muted"] as const);
            return (
              <li key={question.id} className="py-3.5">
                <p className="flex items-center gap-1.5 text-[0.8125rem] text-neo-muted">
                  <Icon className={cn("h-4 w-4 shrink-0", tone)} aria-hidden="true" />
                  <span className={cn("font-semibold", tone)}>{status}</span>
                  <span className="ml-auto">Question {number}</span>
                </p>
                <p className="mt-1 text-[0.9375rem] font-medium leading-snug [overflow-wrap:anywhere]">{question.question}</p>
                <div className="mt-1.5 text-sm leading-relaxed">
                  {answer !== undefined && <p className="text-neo-muted">Your answer: {optionText(question, answer)}</p>}
                  {!isCorrect && <p className="font-semibold">Correct answer: {optionText(question, question.correctAnswer)}</p>}
                </div>
              </li>
            );
          })}
          {visible.length < listed.length && (
            <li>
              <ShowAll count={listed.length} onClick={() => setExpanded(true)} />
            </li>
          )}
        </ol>
      </section>

      {onBackToSelection && (
        <NeumorphicButton variant="secondary" className="mt-5 w-full text-[0.9375rem]" onClick={onBackToSelection}>
          {backLabel ?? "Back to test selection"}
        </NeumorphicButton>
      )}
    </div>
  );
};
