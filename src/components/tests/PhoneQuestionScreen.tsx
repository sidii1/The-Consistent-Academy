import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, Check, LayoutGrid } from "lucide-react";
import { BottomSheet } from "@/components/mobile";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export interface PhoneOption {
  value: string;
  label: string;
  /** Letter shown in the option's marker; without one the marker is an empty radio. */
  marker?: string;
}

interface PhoneQuestionScreenProps {
  /** Position of the current question, from 0. */
  index: number;
  /** One entry per question: has it been answered? */
  answered: boolean[];
  section?: string;
  hint?: string;
  question: string;
  options: PhoneOption[];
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
 * Full-height question screen for phones (below md), shared by the grammar and
 * leadership tests: slim header with progress, the question, native radio
 * options and a bottom action bar. It covers the floating chat button, but
 * drops under the navbar's menu while that is open.
 */
export const PhoneQuestionScreen = ({
  index,
  answered,
  section,
  hint,
  question,
  options,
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
}: PhoneQuestionScreenProps) => {
  const isMobile = useIsMobile();
  const uid = useId();
  const [gridOpen, setGridOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);

  const total = answered.length;
  const answeredCount = answered.filter(Boolean).length;
  const firstBlank = answered.indexOf(false);
  const isLast = index === total - 1;

  // Lifts fixed page furniture (chat button) above the action bar.
  useEffect(() => {
    document.body.dataset.stickyCta = "true";
    return () => {
      delete document.body.dataset.stickyCta;
    };
  }, []);

  // Screen readers get the new question read out after Previous / Next / a jump.
  useEffect(() => {
    if (mounted.current && !confirmOpen) questionRef.current?.focus({ preventScroll: true });
    mounted.current = true;
  }, [index, confirmOpen]);

  /** Moving on by hand clears the "still unanswered" note. */
  const move = (go: () => void) => {
    onDismissWarning?.();
    go();
  };

  const jump = (i: number) => {
    setGridOpen(false);
    move(() => onJump(i));
  };

  return (
    <div className="fixed inset-0 z-[41] flex flex-col bg-neo-base pt-14 text-neo-fg md:hidden [body[data-menu-open=true]_&]:z-30">
      <div className="px-3 pb-2">
        <div className="flex items-center gap-1">
          {onExit && (
            <BottomSheet
              open={exitOpen}
              onOpenChange={(open) => (open && answeredCount === 0 ? onExit() : setExitOpen(open))}
              title="Leave this test?"
              subtitle={`Your ${answeredCount === 1 ? "answer" : `${answeredCount} answers`} will not be saved.`}
              trigger={
                <button
                  type="button"
                  aria-label="Leave the test"
                  className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-neo-btn text-neo-fg active:neo-inset-sm", focusRing)}
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              }
              footer={
                <div className="grid grid-cols-2 gap-3">
                  <NeumorphicButton variant="secondary" className="px-2 text-[0.9375rem]" onClick={onExit}>
                    Leave test
                  </NeumorphicButton>
                  <NeumorphicButton className="rounded-neo-btn px-2 text-[0.9375rem]" onClick={() => setExitOpen(false)}>
                    Keep going
                  </NeumorphicButton>
                </div>
              }
            >
              {null}
            </BottomSheet>
          )}

          <p className="flex-1 text-base font-semibold tabular-nums">
            Question {index + 1} <span className="font-normal text-neo-muted">of {total}</span>
          </p>

          <BottomSheet
            open={gridOpen}
            onOpenChange={setGridOpen}
            title="Questions"
            subtitle={`${answeredCount} of ${total} answered`}
            trigger={
              <button
                type="button"
                className={cn(
                  "mr-1 flex h-11 items-center gap-1.5 rounded-neo-btn px-3 text-sm font-semibold text-primary-dark neo-surface-sm active:neo-inset-sm",
                  focusRing,
                )}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                Questions
              </button>
            }
            footer={
              <div className="flex gap-3">
                {firstBlank !== -1 && (
                  <NeumorphicButton variant="secondary" className="flex-1 px-2 text-[0.9375rem]" onClick={() => jump(firstBlank)}>
                    First blank
                  </NeumorphicButton>
                )}
                {(allowBlank || firstBlank === -1) && (
                  <NeumorphicButton
                    className="flex-1 rounded-neo-btn px-2 text-[0.9375rem]"
                    onClick={() => {
                      setGridOpen(false);
                      onFinish();
                    }}
                  >
                    Finish
                  </NeumorphicButton>
                )}
              </div>
            }
          >
            <ul className="grid grid-cols-6 gap-2.5 px-1 pb-2">
              {answered.map((done, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={`Question ${i + 1}, ${done ? "answered" : "not answered"}`}
                    className={cn(
                      "flex h-11 w-full items-center justify-center rounded-neo-inner text-[0.9375rem] font-semibold tabular-nums",
                      done ? "bg-primary-dark text-white" : "text-neo-fg neo-inset-sm",
                      i === index && "outline outline-2 outline-offset-2 outline-neo-fg",
                      "focus-visible:shadow-neo-focus",
                    )}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ul>
            <div aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 px-1 pt-2 text-[0.8125rem] text-neo-muted">
              <span className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded bg-primary-dark" />Answered</span>
              <span className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded neo-inset-sm" />Not answered</span>
              <span className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded outline outline-2 -outline-offset-2 outline-neo-fg" />Current</span>
            </div>
          </BottomSheet>
        </div>

        <div aria-hidden="true" className="mx-2 mt-2 h-1.5 overflow-hidden rounded-full neo-inset-sm">
          <div
            className="h-full w-full origin-left bg-primary-dark transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: `scaleX(${(index + 1) / total})` }}
          />
        </div>
      </div>

      <div key={index} className="min-h-0 flex-1 overflow-y-auto overscroll-contain animate-in fade-in-0 duration-200 motion-reduce:animate-none">
        <div className="flex min-h-full flex-col px-5 pt-3 [@media(max-height:700px)]:pt-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <p className="min-w-0">
              <span className="font-semibold">{section}</span>
              {hint && <span className="block text-neo-muted">{hint}</span>}
            </p>
            <p className="shrink-0 tabular-nums text-neo-muted">{answeredCount} answered</p>
          </div>

          <div className="flex flex-1 items-center py-5 [@media(max-height:700px)]:py-3">
            <h2
              ref={questionRef}
              id={`${uid}-question`}
              tabIndex={-1}
              className="text-[1.3125rem] font-semibold leading-[1.35] outline-none [overflow-wrap:anywhere]"
            >
              {question}
            </h2>
          </div>

          <div role="radiogroup" aria-labelledby={`${uid}-question`} className={options.length > 4 ? "space-y-2" : "space-y-2.5"}>
            {options.map((option) => {
              const isSelected = selected === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    "relative flex min-h-[3.25rem] cursor-pointer items-center gap-3 rounded-neo-btn px-3.5 py-2.5 text-base leading-snug transition-shadow duration-150",
                    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-neo-accent-deep",
                    isSelected ? "bg-primary-dark/[0.07] ring-2 ring-inset ring-primary-dark" : "bg-neo-base shadow-neo-flat-xs",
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
                  <span className="min-w-0">{option.label}</span>
                </label>
              );
            })}
          </div>

          {/* One row that always takes its space, so picking an answer never moves the options. */}
          <div className="my-1 flex h-11 shrink-0 items-center text-sm font-medium">
            {warning ? (
              <p role="alert" className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {warning}
              </p>
            ) : (
              selected !== undefined && (
                <button
                  type="button"
                  onClick={onClear}
                  className={cn("-ml-1 h-11 rounded-neo-inner px-1 text-neo-muted underline underline-offset-4", focusRing)}
                >
                  Clear selection
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div className="relative bg-neo-base px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_14px_rgb(163_177_198/0.35)]">
        <div className="grid grid-cols-[1fr_1.6fr] gap-3">
          <NeumorphicButton variant="secondary" className="h-12 px-2 max-sm:h-12 max-sm:px-2" onClick={() => move(onPrevious)} disabled={index === 0}>
            Previous
          </NeumorphicButton>
          <NeumorphicButton className="h-12 rounded-neo-btn px-2 max-sm:h-12 max-sm:px-2" onClick={isLast ? onFinish : () => move(onNext)}>
            {isLast ? "Finish" : "Next"}
          </NeumorphicButton>
        </div>
      </div>

      <BottomSheet
        open={isMobile && confirmOpen}
        onOpenChange={(open) => !open && onConfirmClose()}
        title="Ready to submit?"
        subtitle={`${answeredCount} of ${total} questions answered`}
        trigger={<button type="button" hidden />}
        footer={
          <div className="grid grid-cols-2 gap-3">
            <NeumorphicButton variant="secondary" className="px-2 text-[0.9375rem] max-sm:px-2" onClick={onConfirmClose}>
              Review answers
            </NeumorphicButton>
            <NeumorphicButton className="rounded-neo-btn px-2 text-[0.9375rem] max-sm:px-2" onClick={onSubmit}>
              {submitLabel}
            </NeumorphicButton>
          </div>
        }
      >
        {answeredCount < total && (
          <p className="flex items-center gap-2 text-[0.9375rem] font-medium text-red-800">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {total - answeredCount} question{total - answeredCount === 1 ? "" : "s"} still unanswered
          </p>
        )}
      </BottomSheet>
    </div>
  );
};
