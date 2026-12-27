import { ClayMain } from "@/components/ui/clay-main";
import React, { useState } from "react";
import {
  signInWithEmailAndPassword,
  getIdTokenResult,
  signOut,
  type User,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { companyToStore } from "@/lib/companies";
import { authErrorMessage, RESET_SENT, sendReset, signInWithGoogle } from "@/lib/signIn";
import { ensureProfile, updateProfileDetails } from "@/lib/testAccount";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { AuthCard, type AuthField } from "@/components/auth/AuthCard";
import { useEmailSignUp } from "@/components/auth/useEmailSignUp";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  /** Signed in with Google, company still to be asked. */
  const [unfinished, setUnfinished] = useState<User | null>(null);
  const { signUp, step: codeStep } = useEmailSignUp((problem) => {
    if (problem) toast.error(problem);
    else toast.success("We sent you a new code.");
  });
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const redirect = params.get("redirect") || "";

  const goOn = (isAdmin: boolean) => {
    if (isAdmin) navigate(redirect === "blog" ? "/admin?section=blogs" : "/admin");
    else navigate(redirect ? `/${redirect}` : "/");
  };

  // The shared AuthCard handles the form submit event; this keeps the original handler logic.
  const handleSubmit = async () => {
    if (!email || !password) {
      toast.error("Please enter both email and password");
      return;
    }
    if (isRegistering && !name.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    if (isRegistering && !company.trim()) {
      toast.error("Please enter your company name");
      return;
    }

    setIsLoading(true);
    try {
      if (isRegistering) {
        const storedCompany = companyToStore(company);
        const account = await signUp(email, password);
        if (!account) return; // a code was sent; the card asks for it now

        // Save name + company to Firestore users collection
        await setDoc(doc(db, "users", account.uid), {
          name: name.trim(),
          company: await storedCompany,
          email: email.toLowerCase().trim(),
          createdAt: new Date(),
        });

        toast.success("Account created successfully!");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success("Logged in successfully!");
      }

      const tokenResult = await getIdTokenResult(auth.currentUser!, true);
      goOn(!!tokenResult.claims.admin);
    } catch (error: unknown) {
      toast.error(authErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    setIsLoading(true);
    try {
      const user = await signInWithGoogle();
      if (!user) return;
      const { claims } = await getIdTokenResult(user, true);
      if (!claims.admin) {
        // Missing details never keep anyone out: without a profile they can be added later in My account.
        const profile = await ensureProfile(user).catch((err) => console.error("Failed to load profile:", err));
        if (profile && !profile.company) {
          setName(profile.name);
          setCompany("");
          setUnfinished(user);
          return;
        }
      }
      toast.success("Logged in successfully!");
      goOn(!!claims.admin);
    } catch (error: unknown) {
      toast.error(authErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const finishProfile = async () => {
    if (!unfinished) return;
    if (!name.trim() || !company.trim()) {
      toast.error(name.trim() ? "Please enter your company name" : "Please enter your full name");
      return;
    }
    setIsLoading(true);
    try {
      await updateProfileDetails(unfinished.uid, { name, company });
      goOn(false);
    } catch (err) {
      console.error("Failed to save profile:", err);
      toast.error("Your details couldn't be saved. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const leaveAccount = () => {
    setUnfinished(null);
    setIsRegistering(false);
    void signOut(auth);
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error("Enter your email address first, then choose Forgot password.");
      return;
    }
    try {
      await sendReset(email);
      toast.success(RESET_SENT);
    } catch (error: unknown) {
      toast.error(authErrorMessage(error));
    }
  };

  const switchMode = () => {
    setIsRegistering((prev) => !prev);
    setName("");
    setCompany("");
  };

  const values = { name, company, email, password };
  const setters: Record<AuthField, (v: string) => void> = {
    name: setName,
    company: setCompany,
    email: setEmail,
    password: setPassword,
  };

  return (
    <>
      <Navbar />
      <ClayMain className="min-h-screen bg-neo-base overflow-x-hidden flex items-center justify-center px-4 pt-28 pb-16 max-md:pb-24">
        <AuthCard
          isRegistering={isRegistering || !!unfinished}
          codeStep={unfinished ? undefined : codeStep}
          finishingAs={unfinished ? unfinished.email ?? "you" : undefined}
          values={values}
          onFieldChange={(f, v) => setters[f](v)}
          onSubmit={() => void (unfinished ? finishProfile() : handleSubmit())}
          onSwitchMode={unfinished ? leaveAccount : switchMode}
          onGoogle={() => void handleGoogle()}
          onForgotPassword={() => void handleForgotPassword()}
          isLoading={isLoading}
        />
      </ClayMain>
    </>
  );
};

export default Login;