import {
  collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where, type DocumentData, type Timestamp,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { companyToStore } from "@/lib/companies";
import { db } from "@/lib/firebase";
import type { Question } from "@/lib/tests/testData";
import type { LeadershipStyle } from "@/lib/tests/leadershipTestData";
import { SCORING_VERSION, type LeadershipScores } from "@/lib/tests/leadershipScoring";

/**
 * Account data of the /tests section: the profile in `users/{uid}` and the attempts in `testResults`.
 * Both are readable only by their owner and admins (Firestore rules).
 */

export interface TestProfile {
  name: string;
  company: string;
  email: string;
}

/** Values of `testType` in `testResults`; the admin dashboard and its reports read them too. */
export type GrammarTestType = "Kids Grammar" | "Adults Grammar";

interface AttemptBase {
  id: string;
  /** Null for a result whose date was never stored. */
  date: Date | null;
}

export interface GrammarAttempt extends AttemptBase {
  testType: GrammarTestType;
  score: number;
  total: number;
  percentage: number;
  /** The questions as they were asked and the option letter picked for each. Absent on results saved before Dec 2026. */
  review?: { questions: Question[]; answers: Record<number, string> };
}

export interface LeadershipAttempt extends AttemptBase {
  testType: "Leadership";
  dominantStyle: LeadershipStyle;
  secondaryStyle: LeadershipStyle;
  scores: LeadershipScores;
  /** Scored the way the test is scored now. Older results use another scale and keep their stored styles. */
  current: boolean;
}

export type TestAttempt = GrammarAttempt | LeadershipAttempt;

export const isGrammar = (a: TestAttempt): a is GrammarAttempt => a.testType !== "Leadership";

/** The signed-in user's profile. Accounts made elsewhere (CC Club) get theirs on first use. */
export async function ensureProfile(user: User): Promise<TestProfile> {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const d = snap.data();
    return { name: d.name ?? "", company: d.company ?? "", email: d.email ?? user.email ?? "" };
  }
  const profile = { name: user.displayName ?? "", company: "", email: user.email ?? "" };
  await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
  return profile;
}

/** Saves the details and returns them as stored: the company gets its usual name when it is known. */
export async function updateProfileDetails(uid: string, { name, company }: Pick<TestProfile, "name" | "company">) {
  const details = { name: name.trim(), company: await companyToStore(company) };
  await setDoc(doc(db, "users", uid), { ...details, updatedAt: serverTimestamp() }, { merge: true });
  return details;
}

/** Every attempt of a user, newest first. Sorted here so the query needs no composite index. */
export async function getAttempts(uid: string): Promise<TestAttempt[]> {
  const snap = await getDocs(query(collection(db, "testResults"), where("userId", "==", uid)));
  return snap.docs
    .map((d) => toAttempt(d.id, d.data({ serverTimestamps: "estimate" })))
    .filter((a): a is TestAttempt => a !== null)
    .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
}

const GRAMMAR_TYPES: Record<string, GrammarTestType> = {
  "Kids Grammar": "Kids Grammar",
  kids: "Kids Grammar",
  "Adults Grammar": "Adults Grammar",
  adults: "Adults Grammar",
};

function toAttempt(id: string, d: DocumentData): TestAttempt | null {
  const date = (d.createdAt as Timestamp | undefined)?.toDate?.() ?? null;

  if (d.testType === "Leadership") {
    if (!d.scores || !d.dominantStyle || !d.secondaryStyle) return null;
    return {
      id, date, testType: "Leadership",
      dominantStyle: d.dominantStyle, secondaryStyle: d.secondaryStyle, scores: d.scores,
      current: d.scoringVersion === SCORING_VERSION,
    };
  }

  const testType = GRAMMAR_TYPES[d.testType];
  if (!testType) return null;
  const score = Number(d.score) || 0;
  const total = Number(d.totalQuestions ?? d.total) || 0;
  return {
    id, date, testType, score, total,
    percentage: d.percentage ?? (total > 0 ? Math.round((score / total) * 100) : 0),
    review: Array.isArray(d.questions) && d.answers ? { questions: d.questions, answers: d.answers } : undefined,
  };
}

export interface TopicScore {
  topic: string;
  correct: number;
  total: number;
  percentage: number;
}

/** Score per question topic of one attempt, in test order. Empty when its answers were not saved. */
export function topicScores(attempt: GrammarAttempt): TopicScore[] {
  if (!attempt.review) return [];
  const { questions, answers } = attempt.review;
  const topics = new Map<string, { correct: number; total: number }>();
  for (const q of questions) {
    const t = topics.get(q.section || "General") ?? { correct: 0, total: 0 };
    t.total += 1;
    if (answers[q.id] === q.correctAnswer) t.correct += 1;
    topics.set(q.section || "General", t);
  }
  return [...topics].map(([topic, t]) => ({ topic, ...t, percentage: Math.round((t.correct / t.total) * 100) }));
}
