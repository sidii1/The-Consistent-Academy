/** What the sign-in screens (/login, /tests and the CC Club) share: Google, and errors in plain words. */
import { GoogleAuthProvider, sendPasswordResetEmail, signInWithPopup, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";

const MISMATCH =
  "That email and password don't match. If you have used Google here before, choose Continue with Google. Otherwise check them or reset your password.";
const NO_GOOGLE = "Google sign-in isn't available right now. Please use your email and password.";

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": MISMATCH,
  "auth/wrong-password": MISMATCH,
  "auth/user-not-found": MISMATCH,
  "auth/email-already-in-use": "This email already has an account. Log in instead.",
  "auth/weak-password": "Choose a password with at least 6 characters.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/missing-email": "Enter your email address first.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "Couldn't connect. Check your internet connection and try again.",
  "auth/user-disabled": "This account has been turned off. Please contact us.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/operation-not-allowed": NO_GOOGLE,
  "auth/unauthorized-domain": NO_GOOGLE,
  "auth/operation-not-supported-in-this-environment": NO_GOOGLE,
};

const codeOf = (error: unknown) => (error as { code?: string } | null)?.code ?? "";

export const authErrorMessage = (error: unknown) =>
  MESSAGES[codeOf(error)] ?? (error instanceof Error ? error.message : "Authentication failed");

/** Google refuses to sign anyone in inside the browsers built into these apps, so the button is left out there. */
export const googleAvailable = !/FBAN|FBAV|Instagram|LinkedInApp|; wv\)/.test(navigator.userAgent);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

/**
 * Opens Google's window; null when the visitor closes it. An existing account with the same email keeps
 * its id and everything stored under it, but Firebase drops its password if the email was never verified.
 */
export async function signInWithGoogle(): Promise<User | null> {
  try {
    return (await signInWithPopup(auth, provider)).user;
  } catch (error) {
    if (["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"].includes(codeOf(error))) return null;
    console.error("Google sign-in failed:", error);
    throw error;
  }
}

export const sendReset = (email: string) => sendPasswordResetEmail(auth, email.trim());
export const RESET_SENT = "If that email has an account, a link to reset the password is on its way.";
