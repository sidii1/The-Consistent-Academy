import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import type { PhoneOption } from "./PhoneQuestionScreen";

interface DesktopQuestionScreenProps {
  title: string;
  /** Position of the current question, from 0. */
  index: number;
  /** One entry per question: has it been answered? */
  answered: boolean[];
  section?: string;
  hint?: string;
  question: string;
  options: PhoneOption[];
  /** "scale" lays the options out side by side, for agree / disagree answers. */
  layout?: "list" | "scale";
  selected?: string;
  onSelect: (value: string) => void;
  onClear: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  /** Finish was pressed; the parent either opens the confirmation or shows a warning. */
  onFinish: () => void;
  /** The test can be submitted with questions left blank. */
  allowBlank?: boolean;
  warning?: string;
  onDismissWarning?: () => void;
  onExit?: () => void;
  confirmOpen: boolean;
  onConfirmClose: () => void;
  onSubmit: () => void;
  submitLabel: string;
}

const focusRing = "focus-visible:outline-none focus-visible:shadow-neo-focus";

/**
 * Question screen from md up, shared by the grammar and leadership tests: the
 * question with native radio options, beside a panel that shows progress and
 * jumps to any question. The confirmation takes the question's place, so the
 * panel stays usable for going back to an answer. Sized so a normal question
 * fits a 650px tall window without scrolling.
 */
export const DesktopQuestionScreen = ({
  title,
  index,
  answered,
  section,
  hint,
  question,
  options,
  layout = "list",
  selected,
  onSelect,
  onClear,
  onPrevious,
  onNext,
  onJump,
  onFinish,
  allowBlank = false,
  warning,
  onDismissWarning,
  onExit,
  confirmOpen,
  onConfirmClose,
  onSubmit,
  submitLabel,
}: DesktopQuestionScreenProps) => {
  const uid = useId();
  const [exitOpen, setExitOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);

  const total = answered.length;
  const answeredCount = answered.filter(Boolean).length;
  const left = total - answeredCount;
  const firstBlank = answered.indexOf(false);
  const isLast = index === total - 1;
  const manyQuestions = total > 40;
  const canFinish = allowBlank || left === 0;
  // Answers of up to about two lines sit two by two; anything longer gets the full width.
  const twoAcross = options.every((option) => option.label.length <= 64);

  // Keyboard and screen reader users land on the new question (or the confirmation).
  useEffect(() => {
    if (mounted.current) headingRef.current?.focus({ preventScroll: true });
    mounted.current = true;
  }, [index, confirmOpen]);

  /** Moving on by hand clears the "still unanswered" note. */
  const move = (go: () => void) => {
    onDismissWarning?.();
    go();
  };

  const jump = (i: number) => {
    if (confirmOpen) onConfirmClose();
    move(() => onJump(i));
  };

  const leave = () => (answeredCount === 0 ? onExit?.() : setExitOpen(true));

  return (
    <div className="mx-auto max-w-[64rem] pb-7 text-neo-fg max-md:hidden">
      <div className="flex min-h-10 items-center justify-between gap-6">
        <h1 className="text-xl font-bold tracking-tight text-tone-ink">{title}</h1>
        {onExit && (
          <button
            type="button"
            onClick={leave}
            className={cn("flex min-h-10 items-center gap-1.5 rounded-neo-inner px-2 text-sm font-semibold text-primary-dark hover:underline", focusRing)}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Leave the test
          </button>
        )}
      </div>

      {/* Side by side the two cards share one height, so Next stays put from question to question. */}
      <div className={cn("mt-2 grid gap-5", manyQuestions ? "lg:grid-cols-[minmax(0,1fr)_18.5rem]" : "lg:grid-cols-[minmax(0,1fr)_17rem]")}>
        <div className="flex flex-col rounded-xl p-6 neo-surface">
          {confirmOpen ? (
            <div className="my-auto max-w-lg">
              <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight text-tone-ink outline-none">
                Ready to Submit?
              </h2>
              <p className="mt-1.5 text-neo-muted">
                You have answered <span className="font-semibold text-neo-fg">{answeredCount}</span> out of{" "}
                <span className="font-semibold text-neo-fg">{total}</span> questions.
              </p>
              {left > 0 && (
                <p className="mt-2 flex items-center gap-2 text-[0.9375rem] font-medium text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {left} question{left === 1 ? "" : "s"} still unanswered
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-4">
                <NeumorphicButton onClick={onSubmit} className="px-7 text-[0.9375rem]">{submitLabel}</NeumorphicButton>
                <NeumorphicButton variant="secondary" onClick={onConfirmClose} className="px-7 text-[0.9375rem]">
                  Review Answers
                </NeumorphicButton>
              </div>
            </div>
          ) : (
            <>
              <p className={cn("text-sm", layout === "scale" && "mt-auto")}>
                <span className="font-semibold text-tone-learn">{section}</span>
                {hint && <span className="text-neo-muted">{section && " · "}{hint}</span>}
              </p>

              <div key={index} className={cn(layout === "scale" && "mb-auto")}>
                <h2
                  ref={headingRef}
                  id={`${uid}-question`}
                  tabIndex={-1}
                  className="mt-1.5 text-xl font-semibold leading-snug text-tone-ink outline-none [overflow-wrap:anywhere]"
                >
                  {question}
                </h2>

                <div
                  role="radiogroup"
                  aria-labelledby={`${uid}-question`}
                  className={cn("mt-4 grid gap-3", layout === "scale" ? "grid-cols-5" : twoAcross && "grid-cols-2")}
                >
                  {options.map((option) => {
                    const isSelected = selected === option.value;
                    return (
                      <label
                        key={option.value}
                        className={cn(
                          "relative flex cursor-pointer items-center rounded-neo-btn font-medium leading-snug transition-[box-shadow,transform] duration-150",
                          layout === "scale"
                            ? "min-h-28 flex-col justify-center gap-2.5 px-2 py-3 text-center text-[0.9375rem]"
                            : "min-h-11 gap-3 px-3 py-2 text-base",
                          "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-neo-accent-deep",
                          isSelected
                            ? "bg-primary-dark/[0.06] text-primary-dark shadow-neo-inset"
                            : "bg-neo-base shadow-neo-flat-xs hover:-translate-y-0.5 hover:shadow-neo-flat-sm motion-reduce:hover:translate-y-0",
                        )}
                      >
                        <input
                          type="radio"
                          name={`${uid}-${index}`}
                          value={option.value}
                          checked={isSelected}
                          onChange={() => onSelect(option.value)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                            isSelected ? "bg-primary-dark text-white" : "text-neo-muted neo-inset-sm",
                          )}
                        >
                          {isSelected ? <Check className="h-4 w-4" strokeWidth={3} /> : option.marker}
                        </span>
                        <span className="min-w-0 [overflow-wrap:anywhere]">{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* The note and the clear link sit between the buttons, so neither ever moves them. */}
              <div className="mt-auto flex items-center justify-between gap-4 pt-[1.125rem]">
                <NeumorphicButton variant="secondary" onClick={() => move(onPrevious)} disabled={index === 0} className="shrink-0 px-6 text-[0.9375rem]">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </NeumorphicButton>
                {warning ? (
                  <p role="alert" className="flex items-center gap-2 text-sm font-medium leading-snug text-red-800">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {warning}
                  </p>
                ) : (
                  selected !== undefined && (
                    <button
                      type="button"
                      onClick={onClear}
                      className={cn("h-11 rounded-neo-inner px-2 text-sm font-medium text-neo-muted underline underline-offset-4 hover:text-neo-fg", focusRing)}
                    >
                      Clear selection
                    </button>
                  )
                )}
                <NeumorphicButton onClick={isLast ? onFinish : () => move(onNext)} className="min-w-32 shrink-0 px-6 text-[0.9375rem]">
                  {isLast ? "Finish" : "Next"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </NeumorphicButton>
              </div>
            </>
          )}
        </div>

        <aside aria-label="Your progress" className="flex flex-col rounded-xl p-4 neo-surface">
          <div className="lg:block md:max-lg:flex md:max-lg:items-baseline md:max-lg:justify-between">
            <p className="font-semibold tabular-nums">
              Question {index + 1} <span className="font-normal text-neo-muted">of {total}</span>
            </p>
            <p className="text-[0.8125rem] tabular-nums text-neo-muted">
              {answeredCount} answered, {left} remaining
            </p>
          </div>
          <div aria-hidden="true" className="mt-2 h-2 shrink-0 overflow-hidden rounded-full neo-inset-sm">
            <div
              className="h-full w-full origin-left rounded-full bg-primary-dark transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${answeredCount / total})` }}
            />
          </div>

          {/* Keys on the clay: raised until answered, then pressed in. The current one is violet. */}
          <ul className={cn("mt-3.5 grid gap-1.5 md:max-lg:grid-cols-[repeat(15,minmax(0,1fr))]", manyQuestions ? "lg:grid-cols-8 lg:gap-[0.3125rem]" : "lg:grid-cols-7")}>
            {answered.map((done, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`Question ${i + 1}, ${done ? "answered" : "not answered"}`}
                  className={cn(
                    "flex h-8 w-full items-center justify-center rounded-[0.5rem] text-[0.8125rem] font-semibold tabular-nums",
                    manyQuestions && "lg:h-7",
                    i === index
                      ? "bg-primary-dark text-white shadow-neo-flat-xs"
                      : done
                        ? "bg-primary-dark/[0.12] text-primary-dark shadow-neo-inset-sm"
                        : "bg-neo-base text-neo-muted shadow-[2px_2px_4px_rgb(163_177_198/0.6),-2px_-2px_4px_rgba(255,255,255,0.6)] hover:text-primary-dark",
                    focusRing,
                  )}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ul>

          {!confirmOpen && (
            // The height is held on wide screens: the link comes and goes with every answer.
            <div className={cn("mt-auto flex flex-wrap items-center gap-x-4 pt-3.5 lg:flex-col lg:flex-nowrap lg:items-start", canFinish ? "lg:min-h-[5.625rem]" : "lg:min-h-[4.125rem]")}>
              {canFinish ? (
                <NeumorphicButton variant="secondary" className="px-6 text-[0.9375rem] lg:w-full lg:px-4" onClick={onFinish}>
                  {left === 0 ? submitLabel : "Finish and submit"}
                </NeumorphicButton>
              ) : (
                <p className="text-sm text-neo-muted">Answer {left} more to submit.</p>
              )}
              {left > 0 && answeredCount > 0 && firstBlank !== index && (
                <button
                  type="button"
                  onClick={() => jump(firstBlank)}
                  className={cn("min-h-8 rounded-neo-inner text-sm font-semibold text-primary-dark hover:underline", focusRing)}
                >
                  Go to the first blank
                </button>
              )}
            </div>
          )}
        </aside>
      </div>

      <Dialog open={exitOpen} onOpenChange={setExitOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle className="text-xl font-bold text-tone-ink">Leave this test?</DialogTitle>
          <DialogDescription className="text-base text-neo-muted">
            Your {answeredCount === 1 ? "answer" : `${answeredCount} answers`} will not be saved.
          </DialogDescription>
          <div className="mt-2 flex gap-3">
            <NeumorphicButton onClick={() => setExitOpen(false)}>Keep going</NeumorphicButton>
            <NeumorphicButton variant="secondary" onClick={onExit}>
              Leave test
            </NeumorphicButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
