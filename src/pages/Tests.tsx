import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { doc, setDoc } from "firebase/firestore";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";
import { toast } from "sonner";

import { db, auth } from "@/lib/firebase";
import { companyToStore } from "@/lib/companies";
import { saveTestResult } from "@/lib/saveTestResult"; // ← single source of truth
import { authErrorMessage, RESET_SENT, sendReset, signInWithGoogle } from "@/lib/signIn";
import { ensureProfile, updateProfileDetails } from "@/lib/testAccount";
import { kidsTestData, adultsTestData } from "@/lib/tests/testData";
import { leadershipTestData } from "@/lib/tests/leadershipTestData";
import { SCORING_VERSION } from "@/lib/tests/leadershipScoring";
import { Navbar } from "@/components/layout/Navbar";
import { AuthCard, type AuthField } from "@/components/auth/AuthCard";
import { useEmailSignUp } from "@/components/auth/useEmailSignUp";
import { TestSelection, type TestKey } from "@/components/tests/TestSelection";
import { TestAccount } from "@/components/tests/TestAccount";
import TestInterface from "@/components/tests/TestInterface";
import LeadershipTestInterface from "@/components/tests/LeadershipTestInterface";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";

const reportUnsaved = (error: unknown) => {
  console.error("❌ Failed to save test result:", error);
  toast.error("This result couldn't be saved to your account.");
};

const Tests = () => {
  // Undefined until Firebase has restored the session of a returning visitor.
  const [user, setUser] = useState<User | null | undefined>(undefined);

  // Auth form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [authError, setAuthError] = useState("");
  const signingIn = useRef(false);
  const { signUp, step: codeStep } = useEmailSignUp((problem) => {
    setAuthError(problem ?? "");
    if (!problem) toast.success("We sent you a new code.");
  });
  const [isLoading, setIsLoading] = useState(false);

  /** Signed in, but the profile has no company yet: after Google, or an account made in the CC Club. */
  const [unfinished, setUnfinished] = useState(false);

  const [selectedTest, setSelectedTest] = useState<TestKey | null>(null);

  // The account lives in the URL (?view=account&attempt=…), so the browser's back button works in it.
  const [params, setParams] = useSearchParams();
  const showAccount = params.get("view") === "account";
  const attemptId = params.get("attempt");

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  /** Loads the profile, and asks for the company when it is missing. */
  const checkProfile = useCallback(async (account: User) => {
    try {
      const profile = await ensureProfile(account);
      if (profile.company) return;
      setName(profile.name);
      setCompany("");
      setUnfinished(true);
    } catch (err) {
      console.error("❌ Failed to load profile:", err);
    }
  }, []);

  // Returning visitors too, in case they left before answering. Never while signing in: the profile is being written then.
  useEffect(() => {
    setUnfinished(false);
    if (user && !signingIn.current) void checkProfile(user);
  }, [user, checkProfile]);

  // Opening the account or an attempt, and coming back, start at the top.
  const firstView = useRef(true);
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [showAccount, attemptId]);

  const openAccount = (attempt?: string | null) =>
    setParams(attempt ? { view: "account", attempt } : { view: "account" });

  const startTest = (test: TestKey) => {
    setSelectedTest(test);
    if (showAccount) setParams({});
  };

  const handleSignOut = () => {
    setPassword("");
    setSelectedTest(null);
    if (showAccount) setParams({}, { replace: true });
    void signOut(auth);
  };

  const handleAuth = async () => {
    if (!email || !password) {
      setAuthError("Please enter both email and password");
      return;
    }
    if (isRegister && !name.trim()) {
      setAuthError("Please enter your full name");
      return;
    }
    if (isRegister && !company.trim()) {
      setAuthError("Please enter your company name");
      return;
    }

    setIsLoading(true);
    signingIn.current = true;
    setAuthError("");

    // onAuthStateChanged moves the page on once Firebase has signed the visitor in.
    try {
      if (isRegister) {
        const storedCompany = companyToStore(company);
        const account = await signUp(email, password);
        if (!account) return; // a code was sent; the card asks for it now
        await setDoc(doc(db, "users", account.uid), {
          name: name.trim(),
          company: await storedCompany,
          email: email.toLowerCase().trim(),
          createdAt: new Date(),
        }).catch((err) => {
          console.error("❌ Failed to save profile:", err);
          toast.error("Your account is ready, but your name wasn't saved. Add it in My account.");
        });
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        await checkProfile(cred.user);
      }
    } catch (error: unknown) {
      setAuthError(authErrorMessage(error));
    } finally {
      signingIn.current = false;
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    setIsLoading(true);
    signingIn.current = true;
    setAuthError("");
    try {
      const account = await signInWithGoogle();
      if (account) await checkProfile(account);
    } catch (error: unknown) {
      setAuthError(authErrorMessage(error));
    } finally {
      signingIn.current = false;
      setIsLoading(false);
    }
  };

  const finishProfile = async () => {
    if (!user) return;
    if (!name.trim() || !company.trim()) {
      setAuthError(name.trim() ? "Please enter your company name" : "Please enter your full name");
      return;
    }
    setIsLoading(true);
    setAuthError("");
    try {
      await updateProfileDetails(user.uid, { name, company });
      setUnfinished(false);
    } catch (err) {
      console.error("❌ Failed to save profile:", err);
      setAuthError("Your details couldn't be saved. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setAuthError("Enter your email address first, then choose Forgot password.");
      return;
    }
    setAuthError("");
    try {
      await sendReset(email);
      toast.success(RESET_SENT);
    } catch (error: unknown) {
      setAuthError(authErrorMessage(error));
    }
  };

  const switchMode = () => {
    setIsRegister((p) => !p);
    setAuthError("");
    setName("");
    setCompany("");
  };

  /* ── Test interfaces ── */
  if (selectedTest && user) {
    if (selectedTest === "leadership") {
      return (
        <div className="min-h-screen bg-neo-base px-4 pt-[6.5rem] max-md:min-h-0 max-md:p-0">
          <LeadershipTestInterface
            testData={leadershipTestData}
            onBackToSelection={() => setSelectedTest(null)}
            onTestComplete={({ scores, dominantStyle, secondaryStyle, confidence, answers }) =>
              void saveTestResult({
                testType: "Leadership",
                dominantStyle,
                secondaryStyle,
                scores,
                confidence,
                answers,
                scoringVersion: SCORING_VERSION,
                score: 0,
                totalQuestions: 60,
                percentage: 0,
              }).catch(reportUnsaved)
            }
          />
        </div>
      );
    }

    const testData = selectedTest === "kids" ? kidsTestData : adultsTestData;
    return (
      <div className="min-h-screen bg-neo-base px-4 pt-[6.5rem] max-md:min-h-0 max-md:p-0">
        <TestInterface
          testData={testData}
          onBackToSelection={() => setSelectedTest(null)}
          onTestComplete={({ attempted, correct, wrong, answers }) =>
            void saveTestResult({
              testType: selectedTest === "kids" ? "Kids Grammar" : "Adults Grammar",
              score: correct,
              totalQuestions: attempted, // ← was "total", now matches rule + admin dashboard
              wrong,
              percentage: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
              // The questions are stored with the answers, so editing the test later can't change an old review.
              questions: testData.sections.flatMap((s) => s.questions),
              answers,
            }).catch(reportUnsaved)
          }
        />
      </div>
    );
  }

  if (user && showAccount) {
    return (
      <>
        <SEO {...routeSeo("/tests")} />
        <TestAccount
          user={user}
          attemptId={attemptId}
          onOpenAttempt={openAccount}
          onBack={() => setParams({})}
          onStart={startTest}
          onSignOut={handleSignOut}
        />
      </>
    );
  }

  const authSetters: Record<AuthField, (v: string) => void> = {
    name: setName,
    company: setCompany,
    email: setEmail,
    password: setPassword,
  };

  // Signing in ends on the next screen only once the profile is known.
  const ready = user && !isLoading && !unfinished;

  return (
    <>
      <SEO 
        {...routeSeo("/tests")}
      />
      <Navbar />
      {/* Signed out: same centred neo shell as /login so the two sign-in screens match. */}
      <main
        aria-busy={user === undefined || undefined}
        className={
          ready
            ? "min-h-screen bg-neo-base px-4 pb-8 pt-[6.5rem] max-md:px-5 max-md:pb-6 max-md:pt-[4.5rem]"
            : "min-h-screen bg-neo-base overflow-x-hidden flex items-center justify-center px-4 pt-[6.5rem] pb-4 max-md:min-h-[100dvh] max-md:pb-6 max-md:pt-[4.5rem]"
        }
      >
        <div className="mx-auto w-full max-w-[78rem]">
          {user === undefined ? null : !ready ? (
            /* ── Auth Screen ── */
            <AuthCard
              isRegistering={isRegister || unfinished}
              codeStep={unfinished ? undefined : codeStep}
              finishingAs={unfinished ? user?.email ?? user?.displayName ?? "you" : undefined}
              values={{ name, company, email, password }}
              onFieldChange={(f, v) => authSetters[f](v)}
              onSubmit={unfinished ? finishProfile : handleAuth}
              onSwitchMode={unfinished ? handleSignOut : switchMode}
              onGoogle={handleGoogle}
              onForgotPassword={handleForgotPassword}
              isLoading={isLoading}
              error={authError}
              className="md:space-y-4 md:p-6 md:pb-3 md:[&_input]:min-h-11 md:[&_input]:py-2"
            />
          ) : (
            /* ── Test Selection Screen ── */
            <TestSelection
              onSelect={startTest}
              onOpenAccount={() => openAccount()}
              onSignOut={handleSignOut}
            />
          )}
        </div>
      </main>
    </>
  );
};

export default Tests;
