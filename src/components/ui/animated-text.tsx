import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useInk } from "@/lib/clayMotion";

/**
 * The one eyebrow style: the small uppercase label above a section heading.
 * `primary-dark` (#5914D2) keeps the lavender cue and passes AA for small text on the
 * clay ground (~6.7:1) and on the purple-tinted section backgrounds (~5.9:1);
 * `text-neo-accent` is only ~3.7:1 there.
 */
export const EYEBROW_CLASS = "text-primary-dark text-sm max-md:text-xs font-semibold uppercase tracking-widest max-md:tracking-wider";

/** Section eyebrow. Spacing below defaults to mb-3. */
export const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn(EYEBROW_CLASS, "mb-3 max-md:mb-1.5", className)}>{children}</p>
);

/** Section or page heading. Its `.text-gradient` word fills with ink as it scrolls in. */
export const AnimatedHeading = ({ children, className, as: Tag = "h2" }: { children: ReactNode; className?: string; as?: "h1" | "h2" }) => {
  const ref = useInk<HTMLHeadingElement>();
  return (
    <Tag
      ref={ref}
      className={cn(
        "text-[1.625rem] leading-tight md:text-4xl md:leading-[1.1] lg:text-[2.75rem] lg:leading-[1.1] font-bold tracking-tight text-balance [word-spacing:0.08em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
};
