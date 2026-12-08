import { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface BottomSheetProps {
  /** The control that opens the sheet (rendered asChild, so pass a button). */
  trigger: ReactNode;
  title: ReactNode;
  /** Short line under the title (role, duration…). */
  subtitle?: ReactNode;
  children: ReactNode;
  /** Actions pinned to the bottom of the sheet. */
  footer?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Clay-styled bottom sheet on Radix Dialog: focus is trapped inside, Escape or
 * a tap outside closes it, and focus returns to the trigger. Used to show full
 * details on phones without making the page itself longer.
 */
export const BottomSheet = ({ trigger, title, subtitle, children, footer, open, onOpenChange }: BottomSheetProps) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-neo-fg/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
      <Dialog.Content
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-neo-card bg-neo-base text-neo-fg outline-none",
          "data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300",
          "data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=closed]:duration-200",
          "motion-reduce:animate-none md:left-1/2 md:max-w-lg md:-translate-x-1/2",
        )}
      >
        <div aria-hidden="true" className="mx-auto mt-3 h-1.5 w-12 rounded-full neo-inset-sm" />
        <div className="flex items-start justify-between gap-3 px-6 pt-3">
          <div className="min-w-0">
            <Dialog.Title className="font-display text-xl font-bold leading-tight text-neo-fg">{title}</Dialog.Title>
            {subtitle ? (
              <Dialog.Description className="mt-1 text-sm text-neo-muted">{subtitle}</Dialog.Description>
            ) : (
              <Dialog.Description className="sr-only">Details</Dialog.Description>
            )}
          </div>
          <Dialog.Close
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full neo-surface-sm text-neo-fg active:neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus"
            aria-label="Close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Dialog.Close>
        </div>
        <div className={cn("overflow-y-auto overscroll-contain px-6 pt-4", footer ? "pb-4" : "pb-[max(1.5rem,env(safe-area-inset-bottom))]")}>
          {children}
        </div>
        {footer && (
          <div className="flex flex-col gap-3 px-6 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{footer}</div>
        )}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

export default BottomSheet;
