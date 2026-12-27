import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin.js";
import { groupCompanies, officialCompany, suggestCompanies, type CompanyBook } from "../../src/shared/companyNames.js";

/** Accounts are read in full this often; in between only new ones are, so colleagues signing up together see each other's company. */
const FULL_MS = 10 * 60_000;
const NEW_MS = 15_000;
/** New accounts carry the time of the visitor's device, which may run behind. */
const CLOCK_SLACK_MS = 10 * 60_000;

const typed = new Map<string, unknown>(); // by account id
let book: CompanyBook | undefined;
let fullAt = 0;
let checkedAt = 0;
let loading: Promise<void> | undefined;

const load = async () => {
  const now = Date.now();
  const full = now - fullAt > FULL_MS;
  const users = adminDb().collection("users");
  const [accounts, saved] = await Promise.all([
    (full ? users : users.where("createdAt", ">", Timestamp.fromMillis(checkedAt - CLOCK_SLACK_MS))).select("company").get(),
    adminDb().collection("companyNames").get(),
  ]);
  if (full) {
    typed.clear();
    fullAt = now;
  }
  for (const d of accounts.docs) typed.set(d.id, d.get("company"));
  book = groupCompanies([...typed.values()], new Map(saved.docs.map((d) => [d.id, String(d.get("name"))])));
  checkedAt = now;
};

/**
 * Names for the company field of the sign-up forms: `names` to choose from, and `match`, the company's one
 * name when `q` is just another way of writing it. The list of companies itself is never given out; see
 * suggestCompanies().
 */
export const lookUpCompany = async (q: string) => {
  if (!book || Date.now() - checkedAt > NEW_MS) {
    loading ??= load().finally(() => {
      loading = undefined;
    });
    await loading;
  }
  return { names: suggestCompanies(book!, q), match: officialCompany(book!, q) };
};
