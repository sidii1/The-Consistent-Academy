import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuth } from "firebase-admin/auth";
import { adminDb } from "./firebaseAdmin.js";

/**
 * Checks the `Authorization: Bearer <Firebase ID token>` header for the `admin: true` claim.
 * Answers the request itself and returns false when the caller is not an admin.
 */
export const requireAdmin = async (req: VercelRequest, res: VercelResponse): Promise<boolean> => {
  const header = String(req.headers.authorization || "");
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    res.status(401).json({ error: "Not signed in." });
    return false;
  }
  try {
    adminDb(); // initialises the Admin app
    const decoded = await getAuth().verifyIdToken(token);
    if (decoded.admin === true) return true;
    res.status(403).json({ error: "Access denied." });
  } catch {
    res.status(401).json({ error: "Session expired. Please sign in again." });
  }
  return false;
};
