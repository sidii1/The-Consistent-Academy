/**
 * Test takers type their company by hand, so one company can arrive in many spellings. The sign-up forms
 * suggest the companies already known (`api/companies.ts`), and the admin panel groups what still differs
 * under one name when it reads the results.
 *
 * Grouped on their own: capitals, spaces, punctuation, "Pvt Ltd" and the like, and one-letter slips in
 * longer names. Anything less certain ("Acme Pune" next to "Acme") is only suggested to the admin,
 * whose choices are stored in `companyNames/{key}` and win over everything automatic.
 */

/** Dropped from the end of a name, however they are misspelt. Never the whole name. */
const ENDINGS = / (?:pvt|pvtltd|private|pte|pt|ltd|limited|lmt|lmtd|ld|llp|llc|inc|incorporated|plc|corp|corporation|co|company)$/;

const words = (typed: string): string[] => {
  let s = typed
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?/, "")
    .replace(/\.(?:com|co\.in|in|org|net|io)\/?$/, "")
    .replace(/\(\s*p\s*\)/g, " pvt ")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    // Also in the middle, as in "Acme Pvt Ltd Pune".
    .replace(/ (?:(?:pvt|private|pte) )?(?:ltd|limited|llp)(?= |$)/g, "")
    .replace(/ pvt(?= |$)/g, "");
  while (ENDINGS.test(s)) s = s.replace(ENDINGS, "");
  return s.split(" ");
};

/** The same for every spelling that differs only in form. Also the document id in `companyNames`. */
export const companyKey = (typed: string): string =>
  words(typed)
    .join("")
    .replace(/^(.{3,}?)(?:pvt|private)(?:ltd|limited)$/, "$1")
    .slice(0, 200);

const BLANK = new Set(["", "na", "none", "nil", "null", "notapplicable"]);

/** The name as typed, without "Pvt Ltd" and the like. */
const shortName = (typed: string): string => {
  const parts = typed.trim().split(/\s+/);
  const key = companyKey(typed);
  while (parts.length > 1 && companyKey(parts.slice(0, -1).join(" ")) === key) parts.pop();
  return parts.join(" ").replace(/[\s.,(-]+$/, "");
};

/** How many words start with a capital and go on in small letters. */
const capitalised = (typed: string) => typed.match(/\p{Lu}\p{Ll}/gu)?.length ?? 0;

/** Letters to add, drop, change or swap with a neighbour to get from one word to the other. */
const distance = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
};

/** The parts where one letter makes another company: numbers and very short words ("Unit 2", "Acme UK"). */
const fixedParts = (typed: string) => words(typed).filter((w) => w.length <= 2 || /\p{N}/u.test(w)).join(" ");

/** Close enough to be a slip of the finger. Short names are too risky. */
const isSlip = (one: string, two: string, letters: number, minLength: number) => {
  const [a, b] = [companyKey(one), companyKey(two)];
  return (
    Math.min(a.length, b.length) >= minLength &&
    Math.abs(a.length - b.length) <= letters &&
    fixedParts(one) === fixedParts(two) &&
    distance(a, b) <= letters
  );
};

export interface CompanySpelling {
  key: string;
  /** Most used way of typing it. */
  typed: string;
  /** Results with this key, in any spelling. */
  count: number;
}

export interface Company {
  /** Key of the name itself. */
  id: string;
  name: string;
  count: number;
  /** Most used first. Those saved by an admin stay listed when no result uses them (count 0). */
  spellings: CompanySpelling[];
  /** An admin decided on this name, or on one of its spellings. */
  confirmed: boolean;
  /** Name of a company this one may belong to. Only for companies no admin has decided on. */
  maybe?: string;
}

export interface CompanyBook {
  /** Companies with results, most results first. */
  companies: Company[];
  /** The company's one name; empty when none was given. */
  nameOf: (typed: unknown) => string;
}

/** `typed`: the company of every result. `saved`: the admin's choices, from key to name. */
export const groupCompanies = (typed: unknown[], saved: ReadonlyMap<string, string>): CompanyBook => {
  const uses = new Map<string, Map<string, number>>();
  for (const value of typed) {
    if (typeof value !== "string") continue;
    const key = companyKey(value);
    if (BLANK.has(key)) continue;
    const forms = uses.get(key) ?? new Map<string, number>();
    const form = value.trim();
    uses.set(key, forms.set(form, (forms.get(form) ?? 0) + 1));
  }

  const spelling = (key: string): CompanySpelling => {
    const forms = [...(uses.get(key) ?? [])].sort((a, b) => b[1] - a[1] || capitalised(b[0]) - capitalised(a[0]) || a[0].localeCompare(b[0]));
    return { key, typed: forms[0]?.[0] ?? key, count: forms.reduce((n, f) => n + f[1], 0) };
  };

  const groups = new Map<string, Company>();
  const home = new Map<string, Company>(); // by key
  const put = (s: CompanySpelling, id: string, name: string) => {
    const group = groups.get(id) ?? { id, name, count: 0, spellings: [], confirmed: false };
    group.count += s.count;
    group.spellings.push(s);
    if (saved.has(s.key)) group.confirmed = true;
    groups.set(id, group);
    home.set(s.key, group);
  };

  for (const [key, name] of saved) put(spelling(key), companyKey(name), name);
  // Most used first, so a misspelling joins the usual spelling and not the other way round.
  const open = [...uses.keys()].filter((k) => !saved.has(k)).map(spelling).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  const find = (value: string) => groups.get(companyKey(value)) ?? [...groups.values()].find((g) => isSlip(g.name, value, 1, 7));
  for (const s of open) {
    const group = find(s.typed);
    if (group) put(s, group.id, group.name);
    else {
      const name = shortName(s.typed);
      put(s, s.key, name === name.toLowerCase() ? name.replace(/^\p{L}/u, (c) => c.toUpperCase()) : name);
    }
  }

  const companies = [...groups.values()].filter((g) => g.count > 0).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  for (const g of companies) {
    g.spellings.sort((a, b) => b.count - a.count);
    if (g.confirmed) continue;
    const parts = words(g.name);
    const starts = parts.slice(1).map((_, i) => parts.slice(0, i + 1).join(""));
    g.maybe = companies.find((o) => o !== g && o.count >= g.count && ((o.id.length >= 4 && starts.includes(o.id)) || isSlip(o.name, g.name, 2, 10)))?.name;
  }

  return {
    companies,
    nameOf: (value) => {
      if (typeof value !== "string") return "";
      const key = companyKey(value);
      if (BLANK.has(key)) return "";
      return (home.get(key) ?? find(value))?.name ?? shortName(value);
    },
  };
};

/** Whole words of `typed` that spell out the company, as in "Acme Pune" for Acme. */
const beginsWith = (typed: string[], id: string) => typed.some((_, i) => typed.slice(0, i + 1).join("") === id);

/**
 * Companies to offer while someone types, best first. Anyone can ask, so it takes three letters, and a
 * name used by one person only, which may be a mistake or private, is offered only to who types all of it.
 */
export const suggestCompanies = ({ companies }: CompanyBook, typed: string): string[] => {
  const parts = words(typed);
  const q = companyKey(typed);
  if (q.length < 3) return [];

  const rank = ({ id, name, count, confirmed }: Company): number => {
    if (id === q) return 0;
    if (id.length >= 3 && beginsWith(parts, id)) return 1;
    if (count < 2 && !confirmed) return -1;
    if (id.startsWith(q)) return 1;
    const own = words(name);
    if (own.some((_, i) => own.slice(i).join("").startsWith(q))) return 2;
    return q.length >= 5 && [-1, 0, 1].some((n) => distance(q, id.slice(0, q.length + n)) <= 1) ? 3 : -1;
  };
  return companies
    .map((c) => ({ name: c.name, count: c.count, rank: rank(c) }))
    .filter((c) => c.rank >= 0)
    .sort((a, b) => a.rank - b.rank || b.count - a.count)
    .slice(0, 5)
    .map((c) => c.name);
};

/**
 * The company's one name when `typed` is only written differently ("ACME PVT. LTD"), or an admin has said
 * it is the same. A misspelling is not enough: it may be the real name of another company.
 */
export const officialCompany = ({ companies }: CompanyBook, typed: string): string | null => {
  const key = companyKey(typed);
  return companies.find((c) => c.id === key || (c.confirmed && c.spellings.some((s) => s.key === key)))?.name ?? null;
};
