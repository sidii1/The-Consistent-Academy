import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { reveal } from "@/lib/device";

interface AnimatedTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}

export const AnimatedText = ({
  children,
  className,
  delay = 0,
  as: Component = "p",
}: AnimatedTextProps) => {
  return (
    <motion.div
      {...reveal({
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-50px" },
        transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] },
      })}
    >
      <Component className={cn(className)}>{children}</Component>
    </motion.div>
  );
};

/**
 * The one eyebrow style: the small uppercase label above a section heading.
 * `primary-dark` (#5914D2) keeps the lavender cue and passes AA for small text on the
 * clay ground (~6.7:1) and on the purple-tinted section backgrounds (~5.9:1);
 * `text-neo-accent` is only ~3.7:1 there.
 */
export const EYEBROW_CLASS = "text-primary-dark text-sm font-semibold uppercase tracking-widest";

/** Section eyebrow that reveals like AnimatedText. Spacing below defaults to mb-3. */
export const AnimatedEyebrow = ({ children, className, delay = 0 }: Omit<AnimatedTextProps, "as">) => (
  <AnimatedText className={cn(EYEBROW_CLASS, "mb-3", className)} delay={delay}>
    {children}
  </AnimatedText>
);

export const AnimatedHeading = ({
  children,
  className,
  delay = 0,
}: AnimatedTextProps) => {
  return (
    <motion.h2
      className={cn(
        "text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight",
        className
      )}
      {...reveal({
        initial: { opacity: 0, y: 40 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-50px" },
        transition: { duration: 0.8, delay, ease: [0.25, 0.46, 0.45, 0.94] },
      })}
    >
      {children}
    </motion.h2>
  );
};
