import { useMemo, useState } from "react";
import { saveAs } from "file-saver";
import { Building2, Download, Printer } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import type { CompanyBook } from "@/shared/companyNames";
import { CompanyNamesDialog } from "./CompanyNamesDialog";
import { dateText, dateTimeText } from "./format";
import { buildTestReport, companyOf, LEVELS, levelOf, percentOf, totalOf, type TestResultRecord } from "./testReport";
import { ButtonLink, Button, DataTable, DetailDialog, Empty, Facts, Figures, Filters, INPUT, LoadError, Loading, Panel, SearchField, Status, type Tone } from "./ui";
import type { Feed } from "./useFeed";

const LEVEL_TONE: Record<string, Tone> = { Advanced: "good", Intermediate: "waiting", Basic: "bad" };

const Level = ({ row }: { row: TestResultRecord }) => <Status tone={LEVEL_TONE[levelOf(row)] ?? "muted"}>{levelOf(row)}</Status>;

/** Admin > Grammar tests: results by company and level, with printable reports and an Excel export. */
export const AdminTestsPanel = ({ feed, companyBook }: { feed: Feed; companyBook: CompanyBook }) => {
  // Leadership attempts are stored in the same collection but have no score; they have their own section.
  const results = useMemo(
    () =>
      (feed.rows as TestResultRecord[])
        .filter((r) => r.testType !== "Leadership")
        .map((r) => ({ ...r, company: companyBook.nameOf(r.company), typedCompany: r.company?.trim() })),
    [feed.rows, companyBook],
  );
  const [query, setQuery] = useState("");
  const [pickedCompany, setCompany] = useState("");
  const [test, setTest] = useState("");
  const [level, setLevel] = useState("");
  const [shown, setShown] = useState(DataTable.PAGE);
  const [open, setOpen] = useState<TestResultRecord | null>(null);
  const [namesOpen, setNamesOpen] = useState(false);

  const options = (pick: (r: TestResultRecord) => string) =>
    Array.from(new Set(results.map(pick).filter(Boolean))).sort((a, b) => a.localeCompare(b));
  const companies = useMemo(() => options(companyOf), [results]); // eslint-disable-line react-hooks/exhaustive-deps
  // A company that was renamed or merged away is no longer a choice.
  const company = companies.includes(pickedCompany) ? pickedCompany : "";
  const tests = useMemo(() => options((r) => r.testType ?? ""), [results]); // eslint-disable-line react-hooks/exhaustive-deps

  const needle = query.trim().toLowerCase();
  const rows = results.filter(
    (r) =>
      (!company || companyOf(r) === company) &&
      (!test || r.testType === test) &&
      (!level || levelOf(r) === level) &&
      (!needle || `${r.name} ${r.email} ${r.company} ${r.typedCompany}`.toLowerCase().includes(needle)),
  );
  const scope = [company || "All companies", test, level, needle && `matching "${query.trim()}"`].filter(Boolean).join(", ");

  const print = (groupBy: "level" | "company") => {
    const win = window.open("", "_blank");
    if (!win) return toast.error("The report was blocked. Please allow pop-ups for this site.");
    win.document.write(buildTestReport(rows, { groupBy, scope }));
    win.document.close();
  };

  const exportXLSX = () => {
    const wb = XLSX.utils.book_new();
    const sheet = rows.map((r) => ({
      Name: r.name || "",
      Email: r.email || "",
      Company: companyOf(r),
      Test: r.testType || "",
      Score: r.score ?? 0,
      "Out of": totalOf(r),
      Percent: percentOf(r),
      Level: levelOf(r),
      Date: dateText(r.createdAt),
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet), "Test results");
    saveAs(
      new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `TCA_Test_Results_${(company || "All").replace(/[^\w-]+/g, "_")}_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  const select = (label: string, all: string, value: string, set: (v: string) => void, values: readonly string[]) => (
    <select
      aria-label={label}
      className={`${INPUT} md:max-w-[16rem] max-md:min-w-[9rem]`}
      value={value}
      onChange={(e) => {
        set(e.target.value);
        setShown(DataTable.PAGE);
      }}
    >
      <option value="">{all}</option>
      {values.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );

  return (
    <Panel
      title="Grammar tests"
      description="Reports and exports use whatever the filters below show."
      actions={
        <>
          <Button disabled={!companyBook.companies.length} onClick={() => setNamesOpen(true)}>
            <Building2 size={16} aria-hidden="true" /> Company names
          </Button>
          <Button disabled={!rows.length} onClick={() => print("level")}>
            <Printer size={16} aria-hidden="true" /> Print by level
          </Button>
          <Button disabled={!rows.length} onClick={() => print("company")}>
            <Printer size={16} aria-hidden="true" /> Print by company
          </Button>
          <Button variant="primary" disabled={!rows.length} onClick={exportXLSX}>
            <Download size={16} aria-hidden="true" /> Export to Excel
          </Button>
        </>
      }
    >
      <Filters>
        <SearchField value={query} onChange={setQuery} placeholder="Search name, email or company" />
        {select("Company", "All companies", company, setCompany, companies)}
        {select("Test", "All tests", test, setTest, tests)}
        {select("Level", "All levels", level, setLevel, LEVELS)}
      </Filters>

      {feed.state === "loading" ? (
        <Loading>Loading test results…</Loading>
      ) : feed.state === "error" ? (
        <LoadError>Test results could not be loaded. Reload the page to try again.</LoadError>
      ) : (
        <>
          <Figures
            items={[
              { label: "Results", value: rows.length },
              ...LEVELS.map((l) => ({ label: l, value: rows.filter((r) => levelOf(r) === l).length })),
              { label: "Average", value: rows.length ? `${Math.round(rows.reduce((s, r) => s + percentOf(r), 0) / rows.length)}%` : "0%" },
            ]}
          />
          {rows.length === 0 ? (
            <Empty>{results.length ? "No results match these filters." : "Nobody has taken a grammar test yet."}</Empty>
          ) : (
            <DataTable
              rows={rows}
              rowKey={(r) => r.id}
              onOpen={(r) => setOpen(r)}
              shown={shown}
              onShowMore={() => setShown((n) => n + DataTable.PAGE)}
              columns={[
                { label: "Name", cell: (r) => r.name || r.email || "No name" },
                { label: "Company", cell: (r) => <span className="text-neo-muted">{companyOf(r)}</span> },
                { label: "Test", cell: (r) => <span className="whitespace-nowrap text-neo-muted">{r.testType}</span>, wideOnly: true },
                {
                  label: "Score",
                  align: "right",
                  cell: (r) => (
                    <span className="whitespace-nowrap tabular-nums">
                      {r.score ?? 0}/{totalOf(r)} <span className="text-neo-muted">({percentOf(r)}%)</span>
                    </span>
                  ),
                },
                { label: "Level", cell: (r) => <Level row={r} /> },
                { label: "Date", cell: (r) => <span className="whitespace-nowrap text-neo-muted">{dateText(r.createdAt)}</span> },
              ]}
            />
          )}
        </>
      )}

      {namesOpen && <CompanyNamesDialog book={companyBook} onClose={() => setNamesOpen(false)} />}

      {open && (
        <DetailDialog
          title={open.name || "No name"}
          subtitle={open.testType}
          onClose={() => setOpen(null)}
          actions={open.email && <ButtonLink href={`mailto:${open.email}`}>Email {open.name || "them"}</ButtonLink>}
        >
          <Facts
            items={[
              { label: "Email", value: open.email },
              { label: "Company", value: companyOf(open) },
              { label: "Company as typed", value: open.typedCompany !== open.company && open.typedCompany },
              { label: "Score", value: `${open.score ?? 0} of ${totalOf(open)} (${percentOf(open)}%)` },
              { label: "Wrong answers", value: open.wrong },
              { label: "Level", value: <Level row={open} /> },
              { label: "Taken", value: dateTimeText(open.createdAt) },
            ]}
          />
        </DetailDialog>
      )}
    </Panel>
  );
};
