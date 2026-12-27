import { ClayMain } from "@/components/ui/clay-main";
import React, { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  getIdTokenResult,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { companyToStore } from "@/lib/companies";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { AuthCard, type AuthField } from "@/components/auth/AuthCard";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const redirect = params.get("redirect") || "";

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
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // Save name + company to Firestore users collection
        await setDoc(doc(db, "users", uid), {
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
      if (tokenResult.claims.admin) {
        navigate(redirect === "blog" ? "/admin?section=blogs" : "/admin");
      } else {
        navigate(redirect ? `/${redirect}` : "/");
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Authentication failed";
      toast.error(msg);
    } finally {
      setIsLoading(false);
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
          isRegistering={isRegistering}
          values={values}
          onFieldChange={(f, v) => setters[f](v)}
          onSubmit={() => handleSubmit()}
          onSwitchMode={switchMode}
          isLoading={isLoading}
        />
      </ClayMain>
    </>
  );
};

export default Login;