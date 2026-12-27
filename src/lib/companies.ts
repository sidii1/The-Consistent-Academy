/** Company names for the sign-up and profile forms, from api/account.ts. */

interface CompanyLookup {
  /** Known companies that fit what is typed so far. */
  names: string[];
  /** The company's one name, when the text is just another way of writing it. */
  match: string | null;
}

export async function lookUpCompany(typed: string, signal?: AbortSignal): Promise<CompanyLookup> {
  const res = await fetch(`/api/account?company=${encodeURIComponent(typed.trim())}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** What to store for a typed company: "acme pvt. ltd" becomes "Acme" when that is known. Never fails and never takes long. */
export async function companyToStore(typed: string): Promise<string> {
  const own = typed.trim();
  if (!own) return own;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 3000);
  try {
    return (await lookUpCompany(own, stop.signal)).match ?? own;
  } catch (err) {
    console.warn("Could not look up the company; storing it as typed.", err);
    return own;
  } finally {
    clearTimeout(timer);
  }
}
