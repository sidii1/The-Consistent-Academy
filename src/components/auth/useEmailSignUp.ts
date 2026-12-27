import { useEffect, useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";

/** Wait before another code can be asked for; the server insists on it (`PAUSE_MS` in api/_lib/emailCodes.ts). */
const RESEND_SECONDS = 45;

const post = async <T,>(body: object): Promise<T> => {
  const res = await fetch("/api/account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error("Couldn't connect. Check your internet connection and try again.");
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
};

export interface CodeStep {
  /** The address the code went to. */
  email: string;
  value: string;
  onChange: (value: string) => void;
  onResend: () => void;
  /** Seconds until another code can be sent; 0 when it can. */
  resendIn: number;
  /** Back to the form, to correct the email address. */
  onBack: () => void;
}

/**
 * Signing up with an email address: the first `signUp` emails a code and returns null, the next one, with
 * the code typed in, creates the account. When the server can't send codes the first one creates it.
 * `step` is what to show while the code is awaited.
 */
export const useEmailSignUp = (onResendResult: (error?: string) => void) => {
  const [email, setEmail] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [resendIn, setResendIn] = useState(0);
  /** Address of the last code, still good after going back to correct something else. */
  const [lastSent, setLastSent] = useState<string | null>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const reset = () => {
    setEmail(null);
    setValue("");
  };

  const requestCode = async (address: string) => {
    const { needed } = await post<{ needed: boolean }>({ action: "code", email: address });
    if (needed) {
      setResendIn(RESEND_SECONDS);
      setLastSent(address);
    }
    return needed;
  };

  const signUp = async (typedEmail: string, password: string): Promise<User | null> => {
    const address = typedEmail.trim().toLowerCase();
    if (email === null) {
      if (password.length < 6) throw new Error("Choose a password with at least 6 characters.");
      if ((address === lastSent && resendIn > 0) || (await requestCode(address))) {
        setEmail(address);
        return null;
      }
      return (await createUserWithEmailAndPassword(auth, address, password)).user;
    }
    if (value.length !== 6) throw new Error("Enter the 6-digit code from the email.");
    await post({ action: "create", email, password, code: value });
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    reset();
    return user;
  };

  const onResend = async () => {
    if (!email) return;
    try {
      // When it can't be sent any more, going back and submitting again signs up without a code.
      if (await requestCode(email)) onResendResult();
      else {
        reset();
        onResendResult("We can't send codes right now. Submit the form again to sign up without one.");
      }
    } catch (err) {
      onResendResult((err as Error).message);
    }
  };

  const step: CodeStep | undefined =
    email === null
      ? undefined
      : {
          email,
          value,
          onChange: (v) => setValue(v.replace(/\D/g, "").slice(0, 6)),
          onResend: () => void onResend(),
          resendIn,
          onBack: reset,
        };
  return { signUp, step, reset };
};
