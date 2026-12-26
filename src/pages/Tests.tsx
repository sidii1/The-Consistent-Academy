import { useEffect, useState } from "react";
import {
  doc,
  setDoc,
} from "firebase/firestore";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";

import { db, auth } from "@/lib/firebase";
import { saveTestResult } from "@/lib/saveTestResult"; // ← single source of truth
import { kidsTestData, adultsTestData } from "@/lib/tests/testData";
import { leadershipTestData } from "@/lib/tests/leadershipTestData";
import { Navbar } from "@/components/layout/Navbar";
import { AuthCard, type AuthField } from "@/components/auth/AuthCard";
import { TestSelection, type TestKey } from "@/components/tests/TestSelection";
import TestInterface from "@/components/tests/TestInterface";
import LeadershipTestInterface from "@/components/tests/LeadershipTestInterface";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";

const Tests = () => {
  const [user, setUser] = useState<User | null>(null);

  // Auth form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [selectedTest, setSelectedTest] = useState<TestKey | null>(null);

  useEffect(() => {
    signOut(auth);
  }, []);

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
    setAuthError("");

    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", cred.user.uid), {
          name: name.trim(),
          company: company.trim(),
          email: email.toLowerCase().trim(),
          createdAt: new Date(),
        });
        setUser(cred.user);
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        setUser(cred.user);
      }
    } catch (error: unknown) {
      setAuthError(error instanceof Error ? error.message : "Authentication failed");
    } finally {
      setIsLoading(false);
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
            onTestComplete={async ({ scores, dominantStyle, secondaryStyle }) => {
              try {
                await saveTestResult({
                  testType: "Leadership",
                  dominantStyle,
                  secondaryStyle,
                  scores,
                  score: 0,
                  totalQuestions: 60,
                  percentage: 0,
                });
              } catch (err) {
                console.error("❌ Failed to save leadership result:", err);
              }
            }}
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
          onTestComplete={async ({ attempted, correct, wrong }) => {
            try {
              await saveTestResult({
                testType: selectedTest === "kids" ? "Kids Grammar" : "Adults Grammar",
                score: correct,
                totalQuestions: attempted, // ← was "total", now matches rule + admin dashboard
                wrong,
                percentage: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
              });
            } catch (err) {
              console.error("❌ Failed to save test result:", err);
            }
          }}
        />
      </div>
    );
  }

  const authSetters: Record<AuthField, (v: string) => void> = {
    name: setName,
    company: setCompany,
    email: setEmail,
    password: setPassword,
  };

  return (
    <>
      <SEO 
        {...routeSeo("/tests")}
      />
      <Navbar />
      {/* Signed out: same centred neo shell as /login so the two sign-in screens match. */}
      <main
        className={
          user
            ? "min-h-screen bg-neo-base px-4 pb-8 pt-[6.5rem] max-md:px-5 max-md:pb-6 max-md:pt-[4.5rem]"
            : "min-h-screen bg-neo-base overflow-x-hidden flex items-center justify-center px-4 pt-[6.5rem] pb-4 max-md:min-h-[100dvh] max-md:pb-6 max-md:pt-[4.5rem]"
        }
      >
        <div className="mx-auto w-full max-w-[78rem]">
          {!user ? (
            /* ── Auth Screen ── */
            <AuthCard
              isRegistering={isRegister}
              values={{ name, company, email, password }}
              onFieldChange={(f, v) => authSetters[f](v)}
              onSubmit={handleAuth}
              onSwitchMode={switchMode}
              isLoading={isLoading}
              error={authError}
              className="md:space-y-4 md:p-6 md:pb-3 md:[&_input]:min-h-11 md:[&_input]:py-2"
            />
          ) : (
            /* ── Test Selection Screen ── */
            <TestSelection
              onSelect={setSelectedTest}
              onSignOut={() => { signOut(auth); setUser(null); }}
            />
          )}
        </div>
      </main>
    </>
  );
};

export default Tests;