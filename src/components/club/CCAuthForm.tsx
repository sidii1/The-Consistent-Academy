import React, { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  type User as Account,
} from "firebase/auth";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useEmailSignUp } from "@/components/auth/useEmailSignUp";
import { auth } from "@/lib/firebase";
import { authErrorMessage, googleAvailable, signInWithGoogle } from "@/lib/signIn";
import { createCCUser, getCCUser, APPROVAL_REQUIRED_ROLES, type CCRole } from "@/lib/ccClub";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, Building2, Shield, Eye, EyeOff, Mic2 } from "lucide-react";

const ROLES: CCRole[] = [
  "Student",
  "President",
  "Vice President",
  "Team Leader",
  "Event Team",
  "Trainer",
];

const COLLEGES = ["iFEEL"];

interface FieldProps {
  label: string;
  /** id of the control this label names (labels must be programmatically associated). */
  htmlFor: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ label, htmlFor, icon, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
    <label
      htmlFor={htmlFor}
      style={{
        fontSize: "0.78rem",
        fontWeight: 600,
        color: "var(--cc-text-muted)",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }}
    >
      {icon} {label}
    </label>
    {children}
  </div>
);

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "12px",
  background: "var(--cc-surface-inset)",
  boxShadow: "var(--cc-neu-inset-sm)",
  border: "none",
  color: "var(--cc-text)",
  fontSize: "1rem", // ≥16px stops iOS Safari zooming the page on focus
  outline: "none",
  transition: "box-shadow 250ms cubic-bezier(0.16, 1, 0.3, 1)",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const footerButton: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--cc-accent-bright)",
  fontWeight: 600,
  cursor: "pointer",
  fontSize: "0.78rem",
  display: "inline-flex",
  alignItems: "center",
  minHeight: "44px",
  padding: "0 6px",
  borderRadius: "8px",
};

interface CCAuthFormProps {
  /** Called once a brand-new profile has been written, so the page can move on without a reload. */
  onSignedUp?: () => void | Promise<void>;
  /** Signed in (with Google, or for the tests) but not a member yet: only the club details are asked. */
  account?: Account | null;
}

const CCAuthForm: React.FC<CCAuthFormProps> = ({ onSignedUp, account }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("iFEEL");
  const [role, setRole] = useState<CCRole>("Student");

  const { signUp, step: codeStep, reset: leaveCode } = useEmailSignUp((problem) => {
    if (problem) toast.error(problem);
    else toast.success("We sent you a new code.");
  });

  // The page learns about a new account while its profile is still being written; that is not "joining" yet.
  const joining = isLoading ? null : account;
  const showDetails = !isLogin || !!joining;
  useEffect(() => {
    if (account?.displayName) setName((n) => n || account.displayName!);
  }, [account]);

  /** Writes the member's profile. */
  const createProfile = async (uid: string, address: string) => {
    await createCCUser(uid, {
      name: name.trim(),
      email: address.trim().toLowerCase(),
      college: college,
      club_role: role,
      current_level: 1,
      total_points: 0,
      badges: role !== "Student" ? [`${role} Badge`] : [],
      // Roles with review powers can't be self-assigned — an admin has to approve them.
      ...(APPROVAL_REQUIRED_ROLES.includes(role) ? { approvalStatus: "pending" as const } : {}),
    });
  };

  const welcome = async () => {
    if (APPROVAL_REQUIRED_ROLES.includes(role)) {
      toast.success(`${role} account created. An admin will approve it soon.`);
    } else {
      toast.success(`Welcome to CC Club, ${name.trim()}!`);
    }
    // onAuthStateChanged fires before the profile exists, so tell the page to re-read it.
    await onSignedUp?.();
  };

  const handleGoogle = async () => {
    setIsLoading(true);
    try {
      const user = await signInWithGoogle();
      if (!user) return;
      // Members go straight in (ClubPage follows the sign-in); anyone else is asked for the club details here.
      const member = await getCCUser(user.uid);
      if (member) toast.success(`Welcome back, ${member.name}!`);
    } catch (err: unknown) {
      toast.error(authErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoin = async (member: Account) => {
    if (!name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    setIsLoading(true);
    try {
      await createProfile(member.uid, member.email ?? "");
      await welcome();
    } catch (err) {
      console.error("Could not create the club profile:", err);
      toast.error("Your club profile couldn't be saved. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (joining) return handleJoin(joining);

    if (!email || !password) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (!isLogin && !name.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        // Login flow
        await signInWithEmailAndPassword(auth, email, password);
        const uid = auth.currentUser!.uid;
        const ccUser = await getCCUser(uid);
        if (!ccUser) {
          toast.info("You're signed in. Add your club details to join.");
          return;
        }
        toast.success(`Welcome back, ${ccUser.name}!`);
        // onAuthStateChanged in ClubPage will handle the redirect
      } else {
        // Signup flow
        const created = await signUp(email, password);
        if (!created) return; // a code was sent; the card asks for it now
        try {
          await createProfile(created.uid, email);
        } catch (profileErr) {
          // Don't leave an orphaned login with no profile (it would block both sign-in and sign-up).
          await created.delete().catch(() => undefined);
          throw profileErr;
        }
        await welcome();
      }
    } catch (err: unknown) {
      toast.error(authErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      id="cc-auth-section"
      className="cc-auth-section"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "4rem 1.5rem",
        background: "var(--cc-bg)",
      }}
    >
      <div
        style={{ width: "100%", maxWidth: "460px" }}
      >
        {/* Card — neumorphic extruded surface */}
        <div
          className="cc-auth-card"
          style={{
            borderRadius: "24px",
            padding: "2.5rem",
            background: "var(--cc-bg)",
            boxShadow: "var(--cc-neu-lg)",
          }}
        >
          {/* Header */}
          <div className="max-md:!mb-4" style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div
              className="cc-auth-icon"
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "16px",
                background: "var(--cc-bg)",
                boxShadow: "var(--cc-neu-md), var(--cc-glow-purple-sm)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1rem",
              }}
            >
              <Mic2 size={26} color="var(--cc-accent)" strokeWidth={2.5} />
            </div>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                color: "var(--cc-text)",
                marginBottom: "4px",
              }}
            >
              {codeStep ? "Check Your Email" : showDetails ? "Join CC Club" : "Welcome Back"}
            </h2>
            <p style={{ color: "var(--cc-text-muted)", fontSize: "0.88rem", overflowWrap: "anywhere" }}>
              {codeStep
                ? `We sent a 6-digit code to ${codeStep.email}. It may take a minute, and it can land in spam.`
                : joining
                ? `Signed in as ${joining.email}`
                : isLogin
                ? "Sign in to access your dashboard"
                : "Create your account to get started"}
            </p>
          </div>

          {!joining && !codeStep && (
            <>
              {googleAvailable && (
                <>
                  <GoogleButton onClick={() => void handleGoogle()} disabled={isLoading} className="cc-btn-google" />
                  <p style={{ textAlign: "center", fontSize: "0.85rem", color: "var(--cc-text-muted)", margin: "0.9rem 0" }}>or use your email</p>
                </>
              )}

              {/* Toggle tabs — inset well */}
              <div
                style={{
                  display: "flex",
                  borderRadius: "12px",
                  padding: "4px",
                  marginBottom: "1.75rem",
                  gap: "4px",
                  background: "var(--cc-surface-inset)",
                  boxShadow: "var(--cc-neu-inset-sm)",
                }}
              >
                {(["Sign In", "Sign Up"] as const).map((tab) => {
                  const active = (tab === "Sign In") === isLogin;
                  return (
                    <button
                      key={tab}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setIsLogin(tab === "Sign In")}
                      style={{
                        flex: 1,
                        minHeight: "44px",
                        padding: "9px",
                        borderRadius: "9px",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        transition: "background 200ms ease, color 200ms ease, box-shadow 200ms ease",
                        background: active ? "var(--cc-grad-accent)" : "transparent",
                        color: active ? "#F0EDFF" : "var(--cc-text-muted)",
                        boxShadow: active ? "var(--cc-neu-sm)" : "none",
                      }}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            <AnimatePresence mode="wait">
              {showDetails && !codeStep && (
                <motion.div
                  key="signup-extra"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ overflow: "hidden", display: "flex", flexDirection: "column", gap: "1.1rem" }}
                >
                  {/* Name */}
                  <Field label="Full Name" htmlFor="cc-auth-name" icon={<User size={13} />}>
                    <input
                      id="cc-auth-name"
                      autoComplete="name"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-md), var(--cc-glow-purple-sm)")}
                      onBlur={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-sm)")}
                    />
                  </Field>

                  {/* College */}
                  <Field label="College" htmlFor="cc-auth-college" icon={<Building2 size={13} />}>
                    <select
                      id="cc-auth-college"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      style={{ ...inputStyle, cursor: "pointer" }}
                      onFocus={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-md), var(--cc-glow-purple-sm)")}
                      onBlur={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-sm)")}
                    >
                      {COLLEGES.map((c) => (
                        <option key={c} value={c} style={{ background: "var(--cc-bg)" }}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>

                  {/* Role */}
                  <Field label="Role" htmlFor="cc-auth-role" icon={<Shield size={13} />}>
                    <select
                      id="cc-auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as CCRole)}
                      style={{ ...inputStyle, cursor: "pointer" }}
                      onFocus={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-md), var(--cc-glow-purple-sm)")}
                      onBlur={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-sm)")}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r} style={{ background: "var(--cc-bg)" }}>
                          {r} {r === "Student" ? "(Default)" : ""}
                        </option>
                      ))}
                    </select>
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>

            {codeStep && (
              <Field label="Your code" htmlFor="cc-auth-code" icon={<Mail size={13} />}>
                <input
                  id="cc-auth-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  placeholder="000000"
                  value={codeStep.value}
                  onChange={(e) => codeStep.onChange(e.target.value)}
                  style={{ ...inputStyle, textAlign: "center", fontSize: "1.5rem", fontWeight: 700, letterSpacing: "0.35em" }}
                  onFocus={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-md), var(--cc-glow-purple-sm)")}
                  onBlur={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-sm)")}
                />
              </Field>
            )}

            {!joining && !codeStep && (<>
            {/* Email */}
            <Field label="Email" htmlFor="cc-auth-email" icon={<Mail size={13} />}>
              <input
                id="cc-auth-email"
                autoComplete="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                onFocus={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-md), var(--cc-glow-purple-sm)")}
                onBlur={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-sm)")}
              />
            </Field>

            {/* Password */}
            <Field label="Password" htmlFor="cc-auth-password" icon={<Lock size={13} />}>
              <div style={{ position: "relative" }}>
                <input
                  id="cc-auth-password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: "52px" }}
                  onFocus={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-md), var(--cc-glow-purple-sm)")}
                  onBlur={(e) => (e.target.style.boxShadow = "var(--cc-neu-inset-sm)")}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((p) => !p)}
                  style={{
                    position: "absolute",
                    right: "2px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "44px",
                    height: "44px",
                    background: "none",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    color: "var(--cc-text-faint)",
                    padding: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
            </Field>

            </>)}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="cc-btn-primary"
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "12px",
                fontSize: "0.95rem",
                marginTop: "0.5rem",
              }}
            >
              {isLoading
                ? "Please wait..."
                : joining
                ? "Join CC Club →"
                : isLogin
                ? "Sign In →"
                : "Create Account →"}
            </button>
          </form>

          {/* Footer note */}
          <p style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--cc-text-faint)", marginTop: "1.25rem" }}>
            {codeStep ? "No email yet?" : joining ? "Not you?" : isLogin ? "Not a member?" : "Already a member?"}{" "}
            <button
              type="button"
              onClick={() => (codeStep ? codeStep.onResend() : joining ? void auth.signOut() : setIsLogin(!isLogin))}
              disabled={isLoading || !!codeStep?.resendIn}
              style={footerButton}
            >
              {codeStep
                ? codeStep.resendIn > 0 ? `New code in ${codeStep.resendIn}s` : "Send a new code"
                : joining ? "Use another account" : isLogin ? "Sign Up" : "Sign In"}
            </button>
            {codeStep && (
              <button type="button" onClick={leaveCode} disabled={isLoading} style={footerButton}>
                Change details
              </button>
            )}
          </p>
        </div>
      </div>
    </section>
  );
};

export default CCAuthForm;
