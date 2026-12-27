/** Printable HTML reports of grammar test results. */
import { dateText } from "./format";

export interface TestResultRecord {
  id: string;
  name?: string;
  email?: string;
  /** The one name of the company; in the database it is whatever was typed. */
  company?: string;
  typedCompany?: string;
  testType?: string;
  score?: number;
  totalQuestions?: number;
  /** Older name of totalQuestions. */
  total?: number;
  wrong?: number;
  percentage?: number;
  level?: string;
  createdAt?: unknown;
}

export const LEVELS = ["Advanced", "Intermediate", "Basic"] as const;

export const totalOf = (r: TestResultRecord) => r.totalQuestions || r.total || 0;

export const percentOf = (r: TestResultRecord): number =>
  r.percentage ?? (totalOf(r) ? Math.round(((r.score ?? 0) / totalOf(r)) * 100) : 0);

export const levelOf = (r: TestResultRecord): string => {
  if (r.level) return r.level;
  const pct = percentOf(r);
  return pct >= 75 ? "Advanced" : pct >= 45 ? "Intermediate" : "Basic";
};

export const companyOf = (r: TestResultRecord) => r.company?.trim() || "Unknown";

/** Names and companies are typed by test takers, and the report runs with the admin's session. */
const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const COLOR: Record<string, string> = { Advanced: "#15803d", Intermediate: "#b45309", Basic: "#b91c1c" };

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Fredoka,'Segoe UI',sans-serif;font-size:12px;color:#2A2559;background:#fff;padding:32px 40px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  header{display:flex;justify-content:space-between;border-bottom:3px solid #391B49;padding-bottom:18px;margin-bottom:24px}
  h1{font-size:26px;line-height:1.1}
  header p{font-size:13px;color:#5C6370;margin-top:4px}
  .meta{text-align:right;color:#5C6370;line-height:1.8}
  .figures{display:flex;gap:36px;margin-bottom:26px}
  .figures dt{color:#5C6370}.figures dd{font-size:22px;font-weight:700}
  section{margin-bottom:28px;page-break-inside:auto}
  h2{display:flex;justify-content:space-between;color:#fff;background:#391B49;padding:8px 14px;border-radius:8px 8px 0 0;font-size:14px}
  h2 span{font-weight:400;font-size:12px}
  table{width:100%;border-collapse:collapse;border:1px solid #D3CCE6}
  th{padding:7px 10px;text-align:left;font-weight:500;color:#5C6370;border-bottom:1px solid #D3CCE6;white-space:nowrap}
  td{padding:7px 10px;border-bottom:1px solid #E9E5F4}
  tr{page-break-inside:avoid}thead{display:table-header-group}
  .n{text-align:right;font-variant-numeric:tabular-nums}
  footer{margin-top:28px;display:flex;justify-content:space-between;color:#5C6370}
  @media print{body{padding:0}@page{margin:12mm;size:A4 landscape}}
`;

const table = (rows: TestResultRecord[]) => `
  <table>
    <thead><tr><th class="n">No.</th><th>Name</th><th>Email</th><th>Company</th><th>Test</th><th class="n">Score</th><th class="n">Percent</th><th>Level</th><th>Date</th></tr></thead>
    <tbody>${rows
      .map(
        (r, i) => `<tr>
          <td class="n">${i + 1}</td><td><b>${esc(r.name || "No name")}</b></td><td>${esc(r.email)}</td><td>${esc(companyOf(r))}</td><td>${esc(r.testType)}</td>
          <td class="n">${Number(r.score ?? 0)}/${Number(totalOf(r))}</td><td class="n">${Number(percentOf(r))}%</td>
          <td style="color:${COLOR[levelOf(r)] ?? "inherit"};font-weight:600">${esc(levelOf(r))}</td><td>${dateText(r.createdAt)}</td>
        </tr>`,
      )
      .join("")}</tbody>
  </table>`;

/** The report as a page that opens the print dialog by itself. */
export const buildTestReport = (rows: TestResultRecord[], { groupBy, scope }: { groupBy: "level" | "company"; scope: string }): string => {
  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const keyOf = groupBy === "level" ? levelOf : companyOf;
  const keys = groupBy === "level" ? [...LEVELS] : Array.from(new Set(rows.map(companyOf))).sort((a, b) => a.localeCompare(b));
  const sections = keys
    .map((key) => ({ key, items: rows.filter((r) => keyOf(r) === key) }))
    .filter(({ items }) => items.length > 0)
    .map(
      ({ key, items }) => `<section>
        <h2${groupBy === "level" ? ` style="background:${COLOR[key]}"` : ""}>${esc(key)}<span>${items.length} ${items.length === 1 ? "result" : "results"}</span></h2>
        ${table(items)}
      </section>`,
    )
    .join("");
  const title = groupBy === "level" ? "Test report by level" : "Test report by company";

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${title}: ${esc(scope)}</title><style>${STYLE}</style></head><body>
    <header>
      <div><h1>${title}</h1><p>${esc(scope)}</p></div>
      <div class="meta">The Consistent Academy<br/>${today}</div>
    </header>
    <dl class="figures">
      <div><dt>Results</dt><dd>${rows.length}</dd></div>
      ${LEVELS.map((l) => `<div><dt>${l}</dt><dd style="color:${COLOR[l]}">${rows.filter((r) => levelOf(r) === l).length}</dd></div>`).join("")}
    </dl>
    ${sections}
    <footer><b>Confidential</b><span>Printed on ${today}</span></footer>
    <script>onload=()=>document.fonts.ready.then(()=>print())</script>
  </body></html>`;
};
