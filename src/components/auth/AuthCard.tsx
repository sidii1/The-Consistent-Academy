import React, { useId } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Mail, Lock, LogIn, UserPlus, User, Building2, Loader2 } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";
import { googleAvailable } from "@/lib/signIn";
import { CompanyField } from "./CompanyField";
import { GoogleButton } from "./GoogleButton";
import type { CodeStep } from "./useEmailSignUp";

/**
 * Shared email/password sign-in + registration card (light neumorphic system).
 * Used by /login and the /tests sign-in gate so both screens look and read the same.
 * Purely presentational: the parent owns state and the Firebase calls.
 */

export type AuthField = "name" | "company" | "email" | "password";

export interface AuthCardProps {
  isRegistering: boolean;
  values: Record<AuthField, string>;
  onFieldChange: (field: AuthField, value: string) => void;
  onSubmit: () => void;
  onSwitchMode: () => void;
  /** Shows "Continue with Google" above the form. */
  onGoogle?: () => void;
  /**
   * Signed in, but the name or company is still missing (Google doesn't know the company): asks only for
   * those. Use with `isRegistering`; `onSwitchMode` then leaves this account.
   */
  finishingAs?: string;
  /** A code was emailed to check the address: asks for that instead of the fields. */
  codeStep?: CodeStep;
  /** Shows "Forgot password?" beside the password field when signing in. */
  onForgotPassword?: () => void;
  isLoading?: boolean;
  /** Inline error (announced to screen readers). Omit if the parent reports errors another way. */
  error?: string;
  className?: string;
}

// Carved into the surface; focus = accent ring, never a border (docs/DESIGN_REFERENCE.md › Community Blog).
const fieldClass =
  "w-full min-h-12 px-5 py-3 rounded-neo-btn bg-neo-base neo-inset text-base text-neo-fg placeholder:text-neo-placeholder outline-none transition-shadow duration-200 focus-visible:shadow-neo-focus";

const labelClass = "text-sm font-semibold text-neo-fg flex items-center gap-2";

export const AuthCard: React.FC<AuthCardProps> = ({
  isRegistering,
  values,
  onFieldChange,
  onSubmit,
  onSwitchMode,
  onGoogle,
  finishingAs,
  codeStep,
  onForgotPassword,
  isLoading = false,
  error,
  className,
}) => {
  const uid = useId();
  const id = (f: AuthField) => `${uid}-${f}`;
  const errorId = `${uid}-error`;
  const reduceMotion = useReducedMotion();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) onSubmit();
  };

  const field = (
    f: AuthField,
    label: string,
    icon: React.ReactNode,
    props: React.InputHTMLAttributes<HTMLInputElement>,
    aside?: React.ReactNode,
  ) => {
    const shared = {
      id: id(f),
      name: f,
      value: values[f],
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorId : undefined,
      className: fieldClass,
      ...props,
    };
    return (
      <div className="space-y-2 max-md:space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={id(f)} className={labelClass}>
            {icon}
            {label}
          </label>
          {aside}
        </div>
        {f === "company" ? (
          <CompanyField {...shared} value={values.company} onChange={(v) => onFieldChange(f, v)} />
        ) : (
          <input {...shared} onChange={(e) => onFieldChange(f, e.target.value)} />
        )}
      </div>
    );
  };

  const status = isLoading && (
    <>
      <Loader2 className="w-4 h-4 motion-safe:animate-spin" aria-hidden="true" />
      Please wait...
    </>
  );
  const textButton =
    "inline-flex min-h-11 items-center rounded-neo-inner px-1 text-sm font-semibold text-neo-accent-deep underline-offset-4 hover:underline focus-visible:outline-none focus-visible:shadow-neo-focus disabled:text-neo-muted disabled:no-underline";
  const formClass = cn("w-full max-w-md mx-auto neo-surface rounded-neo-card p-8 space-y-5 max-md:space-y-3.5 max-md:rounded-3xl max-md:p-5", className);
  const errorNote = error && (
    <p id={errorId} role="alert" className="rounded-neo-inner neo-inset-sm px-4 py-3 text-sm font-medium text-red-700">
      {error}
    </p>
  );

  if (codeStep)
    return (
      <form onSubmit={handleSubmit} noValidate aria-busy={isLoading || undefined} className={formClass}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neo-fg max-md:text-2xl max-md:leading-tight">Check Your Email</h1>
          <p className="mt-1 text-sm text-neo-muted [overflow-wrap:anywhere]">
            We sent a 6-digit code to <span className="font-semibold text-neo-fg">{codeStep.email}</span>. It may take a minute, and it can land in spam.
          </p>
        </div>
        <div className="space-y-2">
          <label htmlFor={`${uid}-code`} className={labelClass}>Your code</label>
          <input
            id={`${uid}-code`}
            value={codeStep.value}
            onChange={(e) => codeStep.onChange(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            placeholder="000000"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(fieldClass, "text-center text-2xl font-bold tabular-nums tracking-[0.35em]")}
          />
        </div>
        {errorNote}
        <NeumorphicButton type="submit" variant="primary" disabled={isLoading} className="w-full">
          {status || "Create Account"}
        </NeumorphicButton>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <button type="button" onClick={codeStep.onBack} disabled={isLoading} className={textButton}>Change details</button>
          <button type="button" onClick={codeStep.onResend} disabled={isLoading || codeStep.resendIn > 0} className={cn(textButton, "tabular-nums")}>
            {codeStep.resendIn > 0 ? `New code in ${codeStep.resendIn}s` : "Send a new code"}
          </button>
        </div>
      </form>
    );

  const iconClass = "w-4 h-4 text-neo-accent-mid";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isLoading || undefined}
      className={formClass}
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neo-fg max-md:text-2xl max-md:leading-tight">
          {finishingAs ? "One Last Thing" : isRegistering ? "Create Account" : "Welcome Back"}
        </h1>
        <p className="text-neo-muted text-sm mt-1 max-md:mt-0.5 [overflow-wrap:anywhere]">
          {finishingAs ? `Signed in as ${finishingAs}` : isRegistering ? "Register to get started" : "Sign in to continue"}
        </p>
      </div>

      {onGoogle && googleAvailable && !finishingAs && (
        <div className="space-y-3">
          <GoogleButton
            onClick={onGoogle}
            disabled={isLoading}
            className="rounded-neo-btn text-neo-fg neo-surface-sm transition-shadow duration-200 focus-visible:shadow-neo-focus active:shadow-neo-inset-sm md:min-h-11"
          />
          <p className="text-center text-sm text-neo-muted">or use your email</p>
        </div>
      )}

      <AnimatePresence initial={false}>
        {isRegistering && (
          <motion.div
            key="register-fields"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, overflow: "hidden" }}
            // Open again at the end, or the list of companies would be cut off.
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto", transitionEnd: { overflow: "visible" } }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, overflow: "hidden" }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            // Padding gives the inset fields' shadows room inside the clipped wrapper.
            // (py-2 is cancelled out by !mt-3 / !-mb-2 so the vertical rhythm stays at space-y-5.)
            className="space-y-5 -mx-3 px-3 py-2 !mt-3 !-mb-2 max-md:space-y-3.5 max-md:!mt-1.5"
          >
            {field("name", "Full Name", <User className={iconClass} aria-hidden="true" />, {
              type: "text",
              placeholder: "Enter your full name",
              autoComplete: "name",
              required: true,
            })}
            {field("company", "Company / Organisation", <Building2 className={iconClass} aria-hidden="true" />, {
              required: true,
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {!finishingAs && field("email", "Email Address", <Mail className={iconClass} aria-hidden="true" />, {
        type: "email",
        placeholder: "Enter your email",
        autoComplete: "email",
        inputMode: "email",
        required: true,
      })}
      {!finishingAs && field("password", "Password", <Lock className={iconClass} aria-hidden="true" />, {
        type: "password",
        placeholder: "Enter your password",
        autoComplete: isRegistering ? "new-password" : "current-password",
        required: true,
      }, !isRegistering && onForgotPassword && (
        <button
          type="button"
          onClick={onForgotPassword}
          className="-my-3 inline-flex min-h-11 items-center rounded-neo-inner px-1 text-sm font-semibold text-neo-accent-deep underline-offset-4 hover:underline focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          Forgot password?
        </button>
      ))}

      {errorNote}

      <NeumorphicButton type="submit" variant="primary" disabled={isLoading} className="w-full">
        {isLoading ? (
          status
        ) : finishingAs ? (
          "Continue"
        ) : isRegistering ? (
          <>
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            Create Account
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4" aria-hidden="true" />
            Login
          </>
        )}
      </NeumorphicButton>

      <p className="text-center text-sm text-neo-muted">
        {finishingAs ? "Not you?" : isRegistering ? "Already have an account?" : "Don't have an account?"}{" "}
        <button
          type="button"
          onClick={onSwitchMode}
          className="inline-flex items-center min-h-11 px-2 -mx-2 rounded-neo-inner font-semibold text-neo-accent-deep underline-offset-4 transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          {finishingAs ? "Use another account" : isRegistering ? "Login" : "Register"}
        </button>
      </p>
    </form>
  );
};

export default AuthCard;
