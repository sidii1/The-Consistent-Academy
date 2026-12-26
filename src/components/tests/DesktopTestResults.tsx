import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import type { TestResultsViewProps } from "./PhoneTestResults";
import { answerExplanation, optionText, overallFeedback, sectionAdvice, sectionPriority } from "./testFeedback";

const focusRing = "focus-visible:outline-none focus-visible:shadow-neo-focus";
const page = "mx-auto max-w-[64rem] pb-10 text-neo-fg max-md:hidden";
const columns = "mt-4 grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start";
const side = "space-y-5 lg:sticky lg:top-[6.5rem]";
const heading = "text-lg font-bold text-tone-ink";
/** Every other row is pressed into the card, which keeps long lists readable without lines. */
const row = "rounded-neo-btn px-4 py-3 odd:shadow-neo-inset-sm";

const BackLink = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn("-ml-1 flex min-h-10 items-center gap-1.5 rounded-neo-inner px-1 text-sm font-semibold text-primary-dark hover:underline", focusRing)}
  >
    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    {children}
  </button>
);

/** Grammar-test results from md up: the score stays beside the answers; the AI review is its own view. */
export const DesktopTestResults = ({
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
  // A long question page may have been scrolled; results start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const items = allQuestions.map((question, i) => {
    const answer = userAnswers[question.id];
    return { question, number: i + 1, answer, isCorrect: answer === question.correctAnswer };
  });
  const toReview = items.filter((item) => !item.isCorrect);
  const mistakes = toReview.filter((item) => item.answer !== undefined);
  const sections = Object.entries(errorsBySection);

  const [filter, setFilter] = useState<"review" | "all">("all");
  const listed = filter === "review" ? toReview : items;

  const openView = (review: boolean) => {
    onShowReview(review);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  if (showReview) {
    return (
      <div className={page}>
        <BackLink onClick={() => openView(false)}>Back to Results</BackLink>
        <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-tone-ink">AI Performance Analysis</h1>
        <p className="mt-0.5 text-neo-muted">Personalized insights for {testData.title}</p>

        <div className={columns}>
          <div className={side}>
            <section className="rounded-xl p-5 neo-surface">
              <h2 className={heading}>Overall Performance</h2>
              <p className="mt-1.5 text-[0.9375rem] leading-normal">
                {overallFeedback(score.percentage, sections.length, mistakes.length)}
              </p>
            </section>
            <section className="rounded-xl p-5 neo-surface">
              <h2 className={heading}>Personalized Action Plan</h2>
              <ul className="mt-2 space-y-2.5 text-sm leading-normal text-neo-muted [&_strong]:block [&_strong]:font-semibold [&_strong]:text-tone-learn">
                {score.percentage < 60 && (
                  <li><strong>Daily Practice</strong> Dedicate 15-20 minutes daily to grammar exercises focusing on your weak areas</li>
                )}
                <li><strong>Review Mistakes</strong> Revisit each incorrect answer and understand the underlying rule or concept</li>
                {sections.length > 0 && (
                  <li><strong>Targeted Study</strong> Focus on {sections[0][0]} as your primary improvement area</li>
                )}
                <li><strong>Read Actively</strong> Read diverse content and note grammar patterns, new vocabulary, and sentence structures</li>
              </ul>
            </section>
          </div>

          <div className="space-y-6">
            {sections.length > 0 && (
              <section>
                <h2 className={heading}>Area-Specific Insights</h2>
                <ul className="mt-2.5 space-y-1 rounded-xl p-3 neo-surface">
                  {sections.map(([section, questions]) => (
                    <li key={section} className={cn(row, "grid grid-cols-[9rem_minmax(0,1fr)] gap-5")}>
                      <div>
                        <h3 className="font-semibold text-tone-ink">{section}</h3>
                        <p className="text-sm text-neo-muted">{sectionPriority(questions.length)} priority</p>
                      </div>
                      <p className="max-w-[34rem] text-sm leading-normal text-neo-muted [&_strong]:font-semibold [&_strong]:text-neo-fg">
                        {sectionAdvice(section, questions.length)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {mistakes.length > 0 && (
              <section>
                <h2 className={heading}>Detailed Mistake Analysis</h2>
                <ol className="mt-2.5 space-y-1 rounded-xl p-3 neo-surface">
                  {mistakes.map(({ question, number, answer }) => (
                    <li key={question.id} className={cn(row, "grid gap-x-6 gap-y-1.5 lg:grid-cols-2")}>
                      <div>
                        <h3 className="text-[0.9375rem] font-semibold leading-snug [overflow-wrap:anywhere]">
                          <span className="text-neo-muted">{number}. </span>
                          {question.question}
                        </h3>
                        <p className="mt-1 text-sm text-neo-muted">Your answer: {optionText(question, answer)}</p>
                        <p className="text-sm font-semibold text-neo-success-deep">
                          Correct answer: {optionText(question, question.correctAnswer)}
                        </p>
                      </div>
                      <p className="text-sm leading-normal text-neo-muted">{answerExplanation(question)}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={page}>
      {onBackToSelection && <BackLink onClick={onBackToSelection}>{backLabel ?? "Back to Test Selection"}</BackLink>}
      <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-tone-ink">{title}</h1>
      <p className="mt-0.5 text-neo-muted">{subtitle}</p>

      <div className={columns}>
        <section aria-label="Your score" className={cn(side, "rounded-xl p-5 neo-surface")}>
          <div>
            <div className="flex items-end justify-between gap-3">
              <p className="text-[2.75rem] font-bold leading-none tabular-nums text-primary-dark">{score.percentage}%</p>
              <p className="font-semibold">{level} Level</p>
            </div>
            <div aria-hidden="true" className="mt-4 h-2.5 overflow-hidden rounded-full neo-inset-sm">
              <div className="h-full rounded-full bg-primary-dark" style={{ width: `${score.percentage}%` }} />
            </div>
            <dl className="mt-4 rounded-neo-btn px-4 py-2 text-[0.9375rem] neo-inset-sm">
              {([["Correct answers", score.correct], ["Attempted", Object.keys(userAnswers).length]] as const).map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between py-1">
                  <dt className="text-neo-muted">{label}</dt>
                  <dd className="font-semibold tabular-nums">{value} of {score.total}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[0.9375rem] font-medium leading-snug">
              {score.percentage >= 80
                ? "Excellent work! You have a strong grasp of grammar!"
                : score.percentage >= 60
                  ? "Good job! Keep practicing to improve further!"
                  : "Keep learning! Practice makes perfect!"}
            </p>
          </div>
          <NeumorphicButton className="w-full px-3 text-[0.9375rem]" onClick={() => openView(true)}>
            Get AI Review &amp; Insights
          </NeumorphicButton>
        </section>

        <section>
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-4">
            <h2 className={heading}>Answer Review</h2>
            {toReview.length > 0 && (
              <div role="group" aria-label="Filter answers" className="flex gap-1 rounded-neo-btn p-1 neo-inset-sm">
                {([["all", `All (${items.length})`], ["review", `To review (${toReview.length})`]] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                    className={cn(
                      "min-h-9 rounded-neo-inner px-4 text-sm font-semibold",
                      filter === key ? "bg-neo-base text-primary-dark shadow-neo-flat-xs" : "text-neo-muted hover:text-neo-fg",
                      focusRing,
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-2.5 rounded-xl p-3 neo-surface">
            <table className="w-full table-fixed border-separate border-spacing-0 text-left">
              <thead className="text-[0.8125rem] text-neo-muted">
                <tr>
                  <th scope="col" className="w-11 pb-2 pt-1 font-medium"><span className="sr-only">Number and result</span></th>
                  <th scope="col" className="pb-2 pr-5 pt-1 font-medium">Question</th>
                  <th scope="col" className="w-[25%] pb-2 pr-5 pt-1 font-medium">Your answer</th>
                  <th scope="col" className="w-[25%] pb-2 pr-3 pt-1 font-medium">Correct answer</th>
                </tr>
              </thead>
              <tbody className="align-top text-sm leading-snug">
                {listed.map(({ question, number, answer, isCorrect }) => {
                  const [Icon, status, tone] = isCorrect
                    ? ([CheckCircle2, "Correct", "text-neo-success-deep"] as const)
                    : answer !== undefined
                      ? ([XCircle, "Incorrect", "text-red-700"] as const)
                      : ([CircleDashed, "Not answered", "text-neo-muted"] as const);
                  return (
                    <tr key={question.id} className="rounded-neo-inner [overflow-wrap:anywhere] odd:shadow-neo-inset-sm">
                      <td className="py-2.5 pl-3 tabular-nums text-neo-muted">{number}</td>
                      <td className="py-2.5 pr-5 font-medium">{question.question}</td>
                      <td className={cn("py-2.5 pr-5", tone)}>
                        <span className="flex gap-1.5">
                          <Icon className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            <span className="sr-only">{status}: </span>
                            {answer !== undefined ? optionText(question, answer) : <span aria-hidden="true">Not answered</span>}
                          </span>
                        </span>
                      </td>
                      <td className={cn("py-2.5 pr-3", isCorrect ? "text-neo-muted" : "font-semibold")}>
                        {optionText(question, question.correctAnswer)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
