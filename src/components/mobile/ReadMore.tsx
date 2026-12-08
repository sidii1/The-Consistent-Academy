import { ReactNode, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReadMoreProps {
  children: ReactNode;
  /** Lines shown while collapsed. */
  lines?: 2 | 3 | 4;
  moreLabel?: string;
  lessLabel?: string;
  className?: string;
  /** Only clamp below md; desktop always shows the full text. */
  mobileOnly?: boolean;
}

const CLAMP = { 2: "line-clamp-2", 3: "line-clamp-3", 4: "line-clamp-4" } as const;
const CLAMP_MOBILE = { 2: "max-md:line-clamp-2", 3: "max-md:line-clamp-3", 4: "max-md:line-clamp-4" } as const;

/** Clamped text with a 44px "Read more" disclosure (aria-expanded / aria-controls). */
export const ReadMore = ({
  children,
  lines = 3,
  moreLabel = "Read more",
  lessLabel = "Show less",
  className,
  mobileOnly = true,
}: ReadMoreProps) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <div id={id} className={cn(!open && (mobileOnly ? CLAMP_MOBILE[lines] : CLAMP[lines]))}>
        {children}
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-neo-btn px-1 text-sm font-semibold text-neo-accent-deep",
          "focus-visible:outline-none focus-visible:shadow-neo-focus",
          mobileOnly && "md:hidden",
        )}
      >
        {open ? lessLabel : moreLabel}
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")} aria-hidden="true" />
      </button>
    </div>
  );
};

export default ReadMore;
