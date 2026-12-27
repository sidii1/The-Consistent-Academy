import { useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { auth } from "@/lib/firebase";

type Access = "checking" | "admin" | "signed-out" | "denied";

/** Lets only accounts with the `admin` claim through, and follows signing out in any tab. */
const AdminRoute = ({ children }: { children: ReactNode }) => {
  const [access, setAccess] = useState<Access>("checking");

  // Firebase restores the session a moment after the page loads, so wait for its first answer.
  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) return setAccess("signed-out");
        try {
          const { claims } = await user.getIdTokenResult(true);
          if (!claims.admin) toast.error("This account has no admin access.");
          setAccess(claims.admin ? "admin" : "denied");
        } catch (err) {
          console.error("Could not check admin access:", err);
          toast.error("Could not check your access. Check your connection and reload the page.");
          setAccess("denied");
        }
      }),
    [],
  );

  if (access === "checking") return <div className="admin-scope min-h-screen" aria-busy="true" />;
  if (access === "signed-out") return <Navigate to="/login?redirect=admin" replace />;
  if (access === "denied") return <Navigate to="/" replace />;
  return children;
};

export default AdminRoute;
