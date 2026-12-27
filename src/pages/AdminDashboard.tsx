import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { signOut } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import {
  BriefcaseBusiness,
  Compass,
  ExternalLink,
  GraduationCap,
  IndianRupee,
  LogOut,
  Mail,
  Menu,
  Mic,
  Newspaper,
  SpellCheck,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { AdminRecordsPanel } from "@/components/admin/AdminRecordsPanel";
import { Loading } from "@/components/admin/ui";
import { useFeed, type Feed } from "@/components/admin/useFeed";
import { BottomSheet } from "@/components/mobile/BottomSheet";
import { groupCompanies } from "@/shared/companyNames";
import { auth, db } from "@/lib/firebase";
import { cn } from "@/lib/utils";

// Each of these brings a heavy library (spreadsheets, the text editor), so they load when opened.
const AdminPaymentsPanel = lazy(() => import("@/components/admin/AdminPaymentsPanel").then((m) => ({ default: m.AdminPaymentsPanel })));
const AdminWebinarsPanel = lazy(() => import("@/components/admin/AdminWebinarsPanel").then((m) => ({ default: m.AdminWebinarsPanel })));
const AdminBlogsPanel = lazy(() => import("@/components/admin/AdminBlogsPanel").then((m) => ({ default: m.AdminBlogsPanel })));
const AdminTestsPanel = lazy(() => import("@/components/admin/AdminTestsPanel").then((m) => ({ default: m.AdminTestsPanel })));
const AdminClubPanel = lazy(() => import("@/components/admin/AdminClubPanel").then((m) => ({ default: m.AdminClubPanel })));

const GROUPS = [
  {
    label: "Enquiries",
    sections: [
      { id: "contact", label: "Contact requests", icon: Mail },
      { id: "lbfp", label: "LBFP enquiries", icon: GraduationCap },
      { id: "careers", label: "Career applications", icon: BriefcaseBusiness },
    ],
  },
  {
    label: "Manage",
    sections: [
      { id: "payments", label: "Payments", icon: IndianRupee },
      { id: "webinars", label: "Webinars", icon: Video },
      { id: "blogs", label: "Blog posts", icon: Newspaper },
      { id: "club", label: "CC Club", icon: Mic },
    ],
  },
  {
    label: "Test results",
    sections: [
      { id: "tests", label: "Grammar tests", icon: SpellCheck },
      { id: "leadership", label: "Leadership tests", icon: Compass },
    ],
  },
] as const satisfies readonly { label: string; sections: readonly { id: string; label: string; icon: LucideIcon }[] }[];

type SectionId = (typeof GROUPS)[number]["sections"][number]["id"];
const SECTIONS = GROUPS.flatMap((g): { id: SectionId; label: string; icon: LucideIcon }[] => [...g.sections]);

/** Number beside a section. "waiting" ones need the admin to do something, so they stand out. */
type Badge = { n: number; waiting?: boolean };

/** Blog posts and club accounts waiting for approval, kept up to date. */
const useWaiting = () => {
  const [waiting, setWaiting] = useState({ blogs: 0, club: 0 });
  useEffect(() => {
    const watch = (key: "blogs" | "club", name: string, field: string) =>
      onSnapshot(
        query(collection(db, name), where(field, "==", "pending")),
        (snap) => setWaiting((w) => ({ ...w, [key]: snap.size })),
        (err) => console.error(`Could not count waiting ${key}:`, err),
      );
    const stop = [watch("blogs", "blogs", "status"), watch("club", "cc_users", "approvalStatus")];
    return () => stop.forEach((unsubscribe) => unsubscribe());
  }, []);
  return waiting;
};

const SectionNav = ({
  current,
  badges,
  onPick,
  dark,
}: {
  current: SectionId;
  badges: Partial<Record<SectionId, Badge>>;
  onPick: (id: SectionId) => void;
  /** On the violet rail; otherwise on clay. */
  dark?: boolean;
}) => (
  <nav aria-label="Admin sections" className="space-y-5">
    {GROUPS.map((group) => (
      <div key={group.label}>
        <p className={cn("mb-1 px-3 text-sm", dark ? "text-[#B49FC6]" : "text-neo-muted")}>{group.label}</p>
        <ul className="space-y-0.5">
          {group.sections.map(({ id, label, icon: Icon }) => {
            const active = id === current;
            const badge = badges[id];
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => onPick(id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-neo-inner px-3 text-left text-[0.9375rem] font-medium outline-none transition-[color,background-color,box-shadow] duration-200",
                    dark ? "min-h-10" : "min-h-11 focus-visible:shadow-neo-focus",
                    dark
                      ? active
                        ? "admin-rail-well text-white"
                        : "hover:bg-white/[0.07] hover:text-white"
                      : active
                        ? "text-primary-dark neo-inset-sm"
                        : "text-neo-fg",
                  )}
                >
                  <Icon size={18} strokeWidth={1.9} aria-hidden="true" className={cn("shrink-0", active && dark && "text-neo-accent-light")} />
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  {badge && badge.n > 0 && (
                    <span
                      className={cn(
                        "shrink-0 text-sm tabular-nums",
                        badge.waiting
                          ? "rounded-full bg-neo-accent-light px-2 font-bold text-neo-accent-deep"
                          : dark
                            ? "text-[#B49FC6]"
                            : "text-neo-muted",
                      )}
                    >
                      {badge.n}
                      {badge.waiting && <span className="sr-only"> waiting for you</span>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </nav>
);

const FOOTER_LINK =
  "flex min-h-10 w-full items-center gap-3 rounded-neo-inner px-3 text-left text-[0.9375rem] font-medium outline-none transition-colors duration-200";

const AdminDashboard = () => {
  const [params, setParams] = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const { id: section, label } = SECTIONS.find((s) => s.id === params.get("section")) ?? SECTIONS[0];

  const contact = useFeed("contactRequests");
  const lbfp = useFeed("lbfpEnquiries");
  const careers = useFeed("careerApplications");
  const tests = useFeed("testResults");
  const leadership = useFeed("leadershipTestResults");
  const savedCompanies = useFeed("companyNames");
  const waiting = useWaiting();
  const companyBook = useMemo(
    () =>
      groupCompanies(
        tests.rows.filter((r) => r.testType !== "Leadership").map((r) => r.company),
        new Map(savedCompanies.rows.filter((r) => typeof r.name === "string" && r.name).map((r) => [r.id, r.name as string])),
      ),
    [tests.rows, savedCompanies.rows],
  );

  const count = (feed: Feed): Badge => ({ n: feed.rows.length });
  const badges: Partial<Record<SectionId, Badge>> = {
    contact: count(contact),
    lbfp: count(lbfp),
    careers: count(careers),
    blogs: { n: waiting.blogs, waiting: true },
    club: { n: waiting.club, waiting: true },
    tests: { n: tests.rows.filter((r) => r.testType !== "Leadership").length },
    leadership: count(leadership),
  };

  const pick = (id: SectionId) => {
    setMenuOpen(false);
    setParams({ section: id });
    window.scrollTo({ top: 0, behavior: "instant" });
    window.dispatchEvent(new Event("page-swapped"));
  };

  const logOut = () => void signOut(auth); // AdminRoute then shows the login page

  const panels: Record<SectionId, () => ReactNode> = {
    contact: () => <AdminRecordsPanel kind="contactRequests" feed={contact} />,
    lbfp: () => <AdminRecordsPanel kind="lbfpEnquiries" feed={lbfp} />,
    careers: () => <AdminRecordsPanel kind="careerApplications" feed={careers} />,
    payments: () => <AdminPaymentsPanel />,
    webinars: () => <AdminWebinarsPanel />,
    blogs: () => <AdminBlogsPanel />,
    club: () => <AdminClubPanel />,
    tests: () => <AdminTestsPanel feed={tests} companyBook={companyBook} />,
    leadership: () => <AdminRecordsPanel kind="leadershipTestResults" feed={leadership} companyName={companyBook.nameOf} />,
  };

  return (
    <div className="admin-scope min-h-screen lg:flex lg:gap-8 lg:p-4 lg:pr-8">
      <Helmet>
        <title>{`${label} | Admin`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      {/* Wide screens: the rail */}
      <aside
        data-lenis-prevent
        className="admin-rail sticky top-4 flex h-[calc(100dvh-2rem)] w-64 shrink-0 flex-col overflow-y-auto rounded-xl p-3 max-lg:hidden"
      >
        <div className="mb-5 flex items-center gap-3 px-2 pt-2">
          <img src="/logo.png" alt="" width={40} height={40} className="h-10 w-10 rounded-full" />
          <div>
            <p className="font-semibold leading-tight text-white">The Consistent Academy</p>
            <p className="text-sm text-[#B49FC6]">Admin</p>
          </div>
        </div>
        <SectionNav dark current={section} badges={badges} onPick={pick} />
        <div className="mt-auto pt-5">
          <Link to="/" className={cn(FOOTER_LINK, "hover:bg-white/[0.07] hover:text-white")}>
            <ExternalLink size={18} aria-hidden="true" /> View website
          </Link>
          <button type="button" onClick={logOut} className={cn(FOOTER_LINK, "hover:bg-white/[0.07] hover:text-white")}>
            <LogOut size={18} aria-hidden="true" /> Log out
          </button>
          <p className="truncate px-3 pt-2 text-sm text-[#B49FC6]" title={auth.currentUser?.email ?? undefined}>
            {auth.currentUser?.email}
          </p>
        </div>
      </aside>

      {/* Phones and tablets: one bar with the current section, and the same menu in a sheet */}
      <header className="admin-rail sticky top-0 z-30 flex h-14 items-center gap-3 px-4 lg:hidden">
        <img src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
        <p className="min-w-0 flex-1 truncate font-semibold text-white">Admin</p>
        <BottomSheet
          className="admin-scope"
          title="Admin"
          subtitle={auth.currentUser?.email}
          open={menuOpen}
          onOpenChange={setMenuOpen}
          trigger={
            <button type="button" className="admin-rail-well flex min-h-11 max-w-[70%] items-center gap-2.5 rounded-neo-inner px-3.5 font-medium text-white">
              <Menu size={18} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          }
        >
          <SectionNav current={section} badges={badges} onPick={pick} />
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link to="/" className={cn(FOOTER_LINK, "min-h-11 justify-center neo-surface-sm focus-visible:shadow-neo-focus")}>
              <ExternalLink size={18} aria-hidden="true" /> Website
            </Link>
            <button type="button" onClick={logOut} className={cn(FOOTER_LINK, "min-h-11 justify-center neo-surface-sm focus-visible:shadow-neo-focus")}>
              <LogOut size={18} aria-hidden="true" /> Log out
            </button>
          </div>
        </BottomSheet>
      </header>

      <main className="min-w-0 flex-1 pb-12 pt-6 max-lg:px-4 max-lg:pt-5 lg:pt-5">
        <div className="mx-auto max-w-[72rem]">
          <Suspense fallback={<Loading />}>{panels[section]()}</Suspense>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
