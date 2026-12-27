import { useEffect, useMemo, useState, type ReactNode } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { dateText, dateTimeText, webUrl } from "./format";
import { ButtonLink, DataTable, DetailDialog, Empty, Facts, Filters, LoadError, Loading, Panel, SearchField, type Column } from "./ui";
import type { Feed, FeedRecord } from "./useFeed";

const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");

interface RecordsConfig {
  title: string;
  description: string;
  empty: string;
  /** Columns between the name and the date. */
  columns: { key: string; label: string; wideOnly?: boolean }[];
  /** What the details show, in order. `link` fields open in a new tab. */
  fields: { key: string; label: string; link?: boolean }[];
}

const CONFIG = {
  contactRequests: {
    title: "Contact requests",
    description: "Messages sent from the Contact page.",
    empty: "No contact requests yet.",
    columns: [
      { key: "course", label: "Course" },
      { key: "message", label: "Message" },
    ],
    fields: [
      { key: "message", label: "Message" },
      { key: "course", label: "Course" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
    ],
  },
  lbfpEnquiries: {
    title: "LBFP enquiries",
    description: "Leadership Bento Forward Program enquiries.",
    empty: "No LBFP enquiries yet.",
    columns: [
      { key: "city", label: "City" },
      { key: "message", label: "Message" },
    ],
    fields: [
      { key: "offering", label: "Programme" },
      { key: "mode", label: "Mode" },
      { key: "preferredDate", label: "Preferred dates" },
      { key: "message", label: "Message" },
      { key: "background", label: "Background" },
      { key: "city", label: "City" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "emailStatus", label: "Confirmation email" },
    ],
  },
  careerApplications: {
    title: "Career applications",
    description: "Applications sent from the Careers page.",
    empty: "No career applications yet.",
    columns: [
      { key: "role", label: "Role" },
      { key: "experience", label: "Experience", wideOnly: true },
    ],
    fields: [
      { key: "role", label: "Role" },
      { key: "experience", label: "Experience" },
      { key: "resumeLink", label: "Resume", link: true },
      { key: "message", label: "Message" },
      { key: "email", label: "Email" },
      { key: "contact", label: "Phone" },
    ],
  },
  leadershipTestResults: {
    title: "Leadership tests",
    description: "Results of the leadership style assessment.",
    empty: "Nobody has taken the leadership test yet.",
    columns: [
      { key: "company", label: "Company", wideOnly: true },
      { key: "dominantStyle", label: "Main style" },
      { key: "secondaryStyle", label: "Second style", wideOnly: true },
    ],
    fields: [
      { key: "dominantStyle", label: "Main style" },
      { key: "secondaryStyle", label: "Second style" },
      { key: "confidence", label: "Confidence" },
      { key: "company", label: "Company" },
      { key: "email", label: "Email" },
    ],
  },
} satisfies Record<string, RecordsConfig>;

export type RecordsKind = keyof typeof CONFIG;

/** Leadership results hold only the account id; the name is in the test account. */
const useAccounts = (wanted: boolean) => {
  const [accounts, setAccounts] = useState<Map<string, FeedRecord>>(new Map());
  useEffect(() => {
    if (!wanted) return;
    let cancelled = false;
    getDocs(collection(db, "users"))
      .then((snap) => !cancelled && setAccounts(new Map(snap.docs.map((d) => [d.id, { ...d.data(), id: d.id }]))))
      .catch((err) => console.error("Could not load test accounts:", err));
    return () => {
      cancelled = true;
    };
  }, [wanted]);
  return accounts;
};

/** A list of form submissions or results, newest first, with readable details. */
export const AdminRecordsPanel = ({ kind, feed, companyName = text }: {
  kind: RecordsKind;
  feed: Feed;
  /** Turns a typed company into its one name. */
  companyName?: (typed: unknown) => string;
}) => {
  const config: RecordsConfig = CONFIG[kind];
  const accounts = useAccounts(kind === "leadershipTestResults");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(DataTable.PAGE);
  const [open, setOpen] = useState<FeedRecord | null>(null);

  const all = useMemo(
    () =>
      feed.rows.map((r) => {
        const account = accounts.get(text(r.userId));
        return account ? { name: account.name, email: account.email, company: companyName(account.company), ...r } : r;
      }),
    [feed.rows, accounts, companyName],
  );
  const needle = query.trim().toLowerCase();
  const rows = needle
    ? all.filter((r) => ["name", ...config.fields.map((f) => f.key)].some((k) => text(r[k]).toLowerCase().includes(needle)))
    : all;

  const nameOf = (r: FeedRecord) => text(r.name) || text(r.email) || "No name";
  const columns: Column<FeedRecord>[] = [
    { label: "Name", cell: nameOf },
    ...config.columns.map((c) => ({
      label: c.label,
      wideOnly: c.wideOnly,
      cell: (r: FeedRecord) => <span className="line-clamp-2 max-w-[26rem] text-neo-muted">{text(r[c.key])}</span>,
    })),
    { label: "Date", cell: (r) => <span className="whitespace-nowrap text-neo-muted">{dateText(r.createdAt)}</span> },
  ];

  const fieldValue = (r: FeedRecord, { key, link }: RecordsConfig["fields"][number]): ReactNode => {
    const value = text(r[key]);
    const href = link && webUrl(value);
    return href ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-primary-dark underline underline-offset-2">
        {value}
      </a>
    ) : (
      value
    );
  };
  const phone = open && (text(open.phone) || text(open.contact));

  return (
    <Panel title={config.title} description={config.description}>
      {feed.state === "loading" ? (
        <Loading />
      ) : feed.state === "error" ? (
        <LoadError>{config.title} could not be loaded. Reload the page to try again.</LoadError>
      ) : all.length === 0 ? (
        <Empty>{config.empty}</Empty>
      ) : (
        <>
          <Filters>
            <SearchField value={query} onChange={setQuery} placeholder={`Search ${config.title.toLowerCase().replace("lbfp", "LBFP")}`} />
            <p className="text-sm text-neo-muted" role="status">
              {rows.length} of {all.length}
            </p>
          </Filters>
          {rows.length === 0 ? (
            <Empty>Nothing matches your search.</Empty>
          ) : (
            <DataTable rows={rows} columns={columns} rowKey={(r) => r.id} onOpen={(r) => setOpen(r)} shown={shown} onShowMore={() => setShown((n) => n + DataTable.PAGE)} />
          )}
        </>
      )}

      {open && (
        <DetailDialog
          title={nameOf(open)}
          subtitle={dateTimeText(open.createdAt)}
          onClose={() => setOpen(null)}
          actions={
            (text(open.email) || phone) && (
              <>
                {text(open.email) && <ButtonLink href={`mailto:${text(open.email)}`}>Reply by email</ButtonLink>}
                {phone && <ButtonLink href={`tel:${phone.replace(/[^\d+]/g, "")}`}>Call {phone}</ButtonLink>}
              </>
            )
          }
        >
          <Facts items={config.fields.map((f) => ({ label: f.label, value: fieldValue(open, f) }))} />
        </DetailDialog>
      )}
    </Panel>
  );
};
