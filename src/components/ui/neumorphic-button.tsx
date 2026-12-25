
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";

const MotionLink = motion.create(Link);

/** Pixel values of the rounded-* classes callers use (tailwind.config.ts borderRadius). */
const RADIUS_PX: Record<string, string> = {
  "rounded-none": "0px",
  "rounded-sm": "16px",
  "rounded-md": "18px",
  "rounded-lg": "20px",
  "rounded-xl": "24px",
  "rounded-2xl": "28px",
  "rounded-3xl": "36px",
  "rounded-neo-inner": "12px",
  "rounded-neo-btn": "16px",
  "rounded-neo-card": "32px",
  "rounded-full": "9999px",
};

/** Last rounded-* class in className wins (as with tailwind-merge); default is the pill. */
const outerRadius = (className?: string) => {
  const tokens = (className ?? "").split(/\s+/).filter((t) => /^rounded(-|$)/.test(t));
  const last = tokens[tokens.length - 1];
  if (!last) return "9999px";
  const arbitrary = last.match(/^rounded-\[(.+)\]$/);
  return arbitrary ? arbitrary[1] : RADIUS_PX[last] ?? "9999px";
};

interface NeumorphicButtonProps {
  children: ReactNode;
  variant?: "primary" | "vermilion" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  /** Render as a router link (one interactive element, full hit area) instead of a button. */
  to?: string;
  /** Render as a link to another site; opens in a new tab. */
  href?: string;
  "aria-label"?: string;
}

export const NeumorphicButton = ({
  children,
  variant = "primary",
  size = "md",
  className,
  onClick,
  type = "button",
  disabled = false,
  to,
  href,
  "aria-label": ariaLabel,
}: NeumorphicButtonProps) => {
  const reduceMotion = useReducedMotion();
  // The outer radius comes from a rounded-* class (default pill, callers may pass a
  // squarer one); mirror it into --nb-r so the inner highlight can derive its radius.
  const radiusVars = { "--nb-r": outerRadius(className), "--nb-inset": "5px" } as CSSProperties;
  const base =
    "relative font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden focus-visible:outline-none";

  // The glossy pill: shape, gloss geometry and motion. Colours come from the variant.
  const glossy = cn(
    "text-white",
    "rounded-full",
    "transition-shadow duration-200 active:translate-y-1 motion-reduce:active:translate-y-0",
    "focus-visible:shadow-neo-focus",
    "before:content-[''] before:absolute before:-left-[15%] before:-right-[15%] before:-top-full before:bottom-[25%] before:rounded-[50%] before:transition-transform before:duration-200 hover:before:-translate-y-[5%]",
    // Inner gloss: inset by --nb-inset on top/left/right and rounded to (outer radius − inset),
    // so it stays concentric with the button whatever rounded-* class the caller passes.
    "after:content-[''] after:absolute after:left-[var(--nb-inset)] after:right-[var(--nb-inset)] after:top-[var(--nb-inset)] after:bottom-[40%] after:rounded-t-[max(0px,calc(var(--nb-r)_-_var(--nb-inset)))] after:shadow-[inset_0_10px_8px_-10px_rgba(255,255,255,0.5)] after:transition-[transform,opacity] after:duration-200 hover:after:translate-y-[5%] hover:after:opacity-45",
  );

  const variants = {
    primary: cn(
      glossy,
      "bg-[#42106F]",
      "shadow-[inset_0_0.3rem_0.9rem_rgba(224,190,255,0.4),inset_0_-0.1rem_0.3rem_rgba(20,5,35,0.8),inset_0_-0.4rem_0.9rem_rgba(190,130,255,0.5),0_3rem_3rem_rgba(80,20,140,0.35),0_1rem_1rem_-0.6rem_rgba(20,5,40,0.85)]",
      "hover:shadow-[inset_0_0.3rem_0.5rem_rgba(255,255,255,0.5),inset_0_-0.1rem_0.3rem_rgba(20,5,35,0.8),inset_0_-0.4rem_0.9rem_rgba(196,145,255,0.7),0_3rem_3rem_rgba(120,30,190,0.35),0_1rem_1rem_-0.6rem_rgba(20,5,40,0.85),0_0_32px_rgba(168,85,247,0.28)]",
      // Phones: the 96px-deep glow ran past the section and was cut off by the next one's
      // background; this one stays within ~22px of the button.
      "max-md:shadow-[inset_0_0.3rem_0.9rem_rgba(224,190,255,0.4),inset_0_-0.1rem_0.3rem_rgba(20,5,35,0.8),inset_0_-0.4rem_0.9rem_rgba(190,130,255,0.5),0_0.4rem_0.9rem_-0.15rem_rgba(80,20,140,0.4)]",
      "before:bg-[rgba(192,132,252,0.22)]",
      "after:bg-[linear-gradient(180deg,rgba(255,255,255,0.38)_0%,rgba(168,85,247,0)_50%)]",
    ),

    // SneakyPandas' vermilion on the same glossy pill, with a tighter glow (tech-partner card only).
    vermilion: cn(
      glossy,
      "bg-[#B8261E]",
      "shadow-[inset_0_0.3rem_0.9rem_rgba(247,239,226,0.4),inset_0_-0.1rem_0.3rem_rgba(45,8,5,0.8),inset_0_-0.4rem_0.9rem_rgba(242,164,147,0.5),0_1.25rem_1.75rem_rgba(216,50,42,0.18),0_1rem_1rem_-0.6rem_rgba(45,8,5,0.85)]",
      "hover:shadow-[inset_0_0.3rem_0.5rem_rgba(255,255,255,0.5),inset_0_-0.1rem_0.3rem_rgba(45,8,5,0.8),inset_0_-0.4rem_0.9rem_rgba(242,164,147,0.7),0_1.25rem_1.75rem_rgba(216,50,42,0.22),0_1rem_1rem_-0.6rem_rgba(45,8,5,0.85)]",
      "max-md:shadow-[inset_0_0.3rem_0.9rem_rgba(247,239,226,0.4),inset_0_-0.1rem_0.3rem_rgba(45,8,5,0.8),inset_0_-0.4rem_0.9rem_rgba(242,164,147,0.5),0_0.4rem_0.9rem_-0.15rem_rgba(120,20,15,0.35)]",
      "before:bg-[rgba(216,50,42,0.45)]",
      "after:bg-[linear-gradient(180deg,rgba(255,255,255,0.38)_0%,rgba(216,50,42,0)_50%)]",
    ),

    secondary: cn(
      "neo-surface transition-shadow duration-200",
      "text-[#42106F]",
      "rounded-neo-btn",
      "focus-visible:shadow-neo-focus",
    ),

    ghost: cn(
      "bg-transparent text-neo-muted",
      "rounded-neo-btn",
      "transition-[color,background-color,box-shadow] duration-200 hover:bg-neo-base hover:shadow-neo-flat-sm hover:text-neo-fg",
      "focus-visible:shadow-neo-focus",
    ),
  };

  // max-sm: overrides keep long labels from clipping on phones (they may wrap
  // onto two centred lines instead); ≥640px sizing is unchanged.
  const sizes = {
    sm: "h-9 px-6 py-2 text-sm max-md:h-11",
    md: "h-11 px-9 py-2.5 text-base max-sm:h-auto max-sm:min-h-11 max-sm:px-6 max-sm:leading-snug",
    lg: "h-12 px-12 py-3 text-lg max-sm:h-auto max-sm:min-h-11 max-sm:px-7 max-sm:text-[0.95rem] max-sm:leading-snug",
  };

  const hover = !disabled && !reduceMotion
    ? { scale: 1.02, y: -2, transition: { type: "spring" as const, stiffness: 400, damping: 20 } }
    : undefined;
  const tap = !disabled && !reduceMotion
    ? { scale: 0.98, y: 0.5, transition: { type: "spring" as const, stiffness: 600, damping: 25 } }
    : undefined;
  const content = (
    <span className={cn("relative z-10 flex items-center justify-center gap-2.5 max-sm:text-center", (variant === "primary" || variant === "vermilion") && "text-white")}>
      {children}
    </span>
  );

  if (to) {
    return (
      <MotionLink
        to={to}
        aria-label={ariaLabel}
        className={cn(base, "inline-flex items-center justify-center", variants[variant], sizes[size], className)}
        style={radiusVars}
        whileHover={hover}
        whileTap={tap}
        onClick={onClick}
      >
        {content}
      </MotionLink>
    );
  }

  if (href) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener"
        aria-label={ariaLabel}
        className={cn(base, "inline-flex items-center justify-center", variants[variant], sizes[size], className)}
        style={radiusVars}
        whileHover={hover}
        whileTap={tap}
        onClick={onClick}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(base, variants[variant], sizes[size], className)}
      style={radiusVars}
      whileHover={hover}
      whileTap={tap}
      onClick={onClick}
    >
      {content}
    </motion.button>
  );
};
