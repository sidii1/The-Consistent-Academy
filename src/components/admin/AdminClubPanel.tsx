import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, ExternalLink, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  APPROVAL_REQUIRED_ROLES,
  LEVEL_NAMES,
  approveMember,
  deleteCCUser,
  evaluateCCSpeech,
  getAllCCUsers,
  getCCSpeeches,
  getCCUser,
  getPendingApprovals,
  getSpeechDisplayStatus,
  updateCCUser,
  type CCRole,
  type CCSpeech,
  type CCUser,
  type SpeechStatus,
} from "@/lib/ccClub";
import { cn } from "@/lib/utils";
import { errorText, webUrl } from "./format";
import { Button, Empty, INPUT, LoadError, Loading, Panel, SearchField, Sheet, Status, type Tone } from "./ui";

const ROLES: CCRole[] = ["Student", "President", "Vice President", "Team Leader", "Event Team", "Trainer"];

const SPEECH_TONE: Record<SpeechStatus, Tone> = {
  "Not Started": "muted",
  "Pending Review": "waiting",
  "Well Done": "good",
  Redo: "bad",
};

const SPEECH_LABEL: Record<SpeechStatus, string> = {
  "Not Started": "Not started",
  "Pending Review": "Waiting for review",
  "Well Done": "Well done",
  Redo: "Redo requested",
};

const isPending = (u: CCUser) => u.approvalStatus === "pending";

/** The President(s) of the same college that giving `member` the role would replace. */
const currentPresidents = (users: CCUser[], member: CCUser) =>
  users.filter((u) => u.college === member.college && u.club_role === "President" && u.uid !== member.uid && !isPending(u));

const confirmReplacing = (presidents: CCUser[], member: CCUser) =>
  presidents.length === 0 ||
  window.confirm(
    `${presidents.map((p) => p.name).join(" and ")} is President of ${member.college} now. Making ${member.name} President changes them to Student. Continue?`,
  );

/** Points field with its own save button. Remounted (by key) when the stored points change. */
const PointsForm = ({ member, onSaved }: { member: CCUser; onSaved: (points: number) => void }) => {
  const [value, setValue] = useState(String(member.total_points ?? 0));
  const [saving, setSaving] = useState(false);
  const changed = value.trim() !== String(member.total_points ?? 0);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || !changed) return;
    const points = Number(value);
    if (value.trim() === "" || !Number.isSafeInteger(points) || points < 0) {
      toast.error("Points must be a whole number, 0 or more.");
      return;
    }
    setSaving(true);
    try {
      await updateCCUser(member.uid, { total_points: points });
      toast.success(`${member.name} now has ${points} points.`);
      onSaved(points);
    } catch (err) {
      console.error(err);
      toast.error("Could not save the points.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate className="flex items-end gap-2.5">
      <label className="block w-28">
        <span className="mb-1.5 block text-sm font-medium text-neo-muted">Points</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={value}
          disabled={saving}
          onChange={(e) => setValue(e.target.value)}
          className={INPUT}
        />
      </label>
      {changed && (
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
      )}
    </form>
  );
};

/** One submitted speech: status, recording, and the verdict while it can still be given. */
const SpeechRow = ({
  speech,
  busy,
  onEvaluate,
}: {
  speech: CCSpeech;
  busy: boolean;
  onEvaluate: (verdict: "Well Done" | "Redo", notes: string) => void;
}) => {
  const [notes, setNotes] = useState(speech.evaluator_notes ?? "");
  const status = getSpeechDisplayStatus(speech);
  const open = status === "Pending Review" || status === "Redo";
  const recording = webUrl(speech.submission_url);

  return (
    <li className="py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-semibold text-tone-ink">
            {speech.speech_number}. {speech.title}
          </p>
          <Status tone={SPEECH_TONE[status]}>{SPEECH_LABEL[status]}</Status>
        </div>
        {recording && (
          <a
            href={recording}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded text-sm font-semibold text-primary-dark underline-offset-2 outline-none hover:underline focus-visible:shadow-neo-focus max-md:min-h-11"
          >
            <span>
              Watch<span className="max-md:sr-only"> recording</span>
            </span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>
      {open ? (
        <div className="mt-2.5 flex flex-wrap gap-2.5">
          <input
            type="text"
            aria-label={`Feedback for ${speech.title}`}
            placeholder="Feedback for the member (optional)"
            value={notes}
            disabled={busy}
            onChange={(e) => setNotes(e.target.value)}
            className={cn(INPUT, "min-w-[12rem] flex-1 max-md:w-full max-md:flex-none")}
          />
          <Button disabled={busy} onClick={() => onEvaluate("Well Done", notes.trim())} className="max-md:flex-1">
            <Check size={16} aria-hidden="true" /> Well done
          </Button>
          <Button variant="danger" disabled={busy} onClick={() => onEvaluate("Redo", notes.trim())} className="max-md:flex-1">
            <RotateCcw size={16} aria-hidden="true" /> Redo
          </Button>
        </div>
      ) : (
        speech.evaluator_notes && <p className="mt-1.5 text-sm leading-snug text-neo-muted">{speech.evaluator_notes}</p>
      )}
    </li>
  );
};

type Load = "loading" | "ready" | "error";

/** Admin > CC Club: role approvals, members, points and speech reviews. */
export const AdminClubPanel = () => {
  const [users, setUsers] = useState<CCUser[]>([]);
  const [usersLoad, setUsersLoad] = useState<Load>("loading");
  const [pending, setPending] = useState<CCUser[]>([]);
  const [pendingFailed, setPendingFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [speeches, setSpeeches] = useState<CCSpeech[]>([]);
  const [speechesLoad, setSpeechesLoad] = useState<Load>("loading");
  /** What is being saved: "approve:uid", "role", "delete" or a speech id. One at a time. */
  const [busy, setBusy] = useState<string | null>(null);
  /** The member picked last, so replies for an earlier one are dropped. */
  const current = useRef<string | null>(null);

  const selected = users.find((u) => u.uid === selectedId) ?? null;

  const patchUser = (uid: string, patch: Partial<CCUser>) =>
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, ...patch } : u)));

  const loadUsers = useCallback(async () => {
    setUsersLoad("loading");
    try {
      const list = await getAllCCUsers();
      setUsers(list.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "")));
      setUsersLoad("ready");
    } catch (err) {
      console.error(err);
      setUsersLoad("error");
    }
  }, []);

  const loadPending = useCallback(async () => {
    setPendingFailed(false);
    try {
      setPending(await getPendingApprovals());
    } catch (err) {
      console.error(err);
      setPendingFailed(true);
    }
  }, []);

  useEffect(() => {
    loadUsers();
    loadPending();
  }, [loadUsers, loadPending]);

  const loadSpeeches = async (uid: string) => {
    current.current = uid;
    setSpeeches([]);
    setSpeechesLoad("loading");
    try {
      const list = await getCCSpeeches(uid);
      if (current.current !== uid) return;
      setSpeeches(list);
      setSpeechesLoad("ready");
    } catch (err) {
      console.error(err);
      if (current.current === uid) setSpeechesLoad("error");
    }
  };

  const select = (uid: string | null) => {
    setSelectedId(uid);
    if (uid) loadSpeeches(uid);
    else current.current = null;
  };

  /** Runs one change at a time and reports a failure. */
  const run = async (key: string, action: () => Promise<void>, failure: string) => {
    if (busy) return;
    setBusy(key);
    try {
      await action();
    } catch (err) {
      console.error(err);
      toast.error(errorText(err, failure));
    } finally {
      setBusy(null);
    }
  };

  const approve = (member: CCUser) => {
    if (member.club_role === "President" && !confirmReplacing(currentPresidents(users, member), member)) return;
    run(
      `approve:${member.uid}`,
      async () => {
        await approveMember(member.uid);
        // approveMember also demotes the college's previous President.
        const replaced = member.club_role === "President" ? currentPresidents(users, member).map((u) => u.uid) : [];
        setUsers((prev) =>
          prev.map((u) =>
            u.uid === member.uid
              ? { ...u, approvalStatus: "approved" }
              : replaced.includes(u.uid)
                ? { ...u, club_role: "Student" }
                : u,
          ),
        );
        setPending((prev) => prev.filter((u) => u.uid !== member.uid));
        toast.success(`${member.name} is approved as ${member.club_role}.`);
      },
      "Could not approve this member.",
    );
  };

  const changeRole = (member: CCUser, role: CCRole) => {
    if (role === member.club_role) return;
    const replaced = role === "President" ? currentPresidents(users, member) : [];
    if (!confirmReplacing(replaced, member)) return;
    run(
      "role",
      async () => {
        for (const p of replaced) {
          await updateCCUser(p.uid, { club_role: "Student" });
          patchUser(p.uid, { club_role: "Student" });
        }
        const badge = `${role} Badge`;
        const badges = member.badges ?? [];
        const patch: Partial<CCUser> = {
          club_role: role,
          badges: role === "Student" || badges.includes(badge) ? badges : [...badges, badge],
          // An admin choosing the role is the approval; without it the member would stay locked out.
          ...((APPROVAL_REQUIRED_ROLES.includes(role) || isPending(member)) && { approvalStatus: "approved" as const }),
        };
        await updateCCUser(member.uid, patch);
        patchUser(member.uid, patch);
        setPending((prev) => prev.filter((u) => u.uid !== member.uid));
        toast.success(`${member.name} is now ${role}.`);
      },
      "Could not change the role.",
    );
  };

  const remove = (member: CCUser) => {
    if (!window.confirm(`Delete the club profile of ${member.name}? This cannot be undone.`)) return;
    run(
      "delete",
      async () => {
        await deleteCCUser(member.uid);
        select(null);
        setUsers((prev) => prev.filter((u) => u.uid !== member.uid));
        setPending((prev) => prev.filter((u) => u.uid !== member.uid));
        toast.success(`${member.name}'s profile is deleted.`);
      },
      "Could not delete the profile.",
    );
  };

  const evaluate = (member: CCUser, speech: CCSpeech, verdict: "Well Done" | "Redo", notes: string) =>
    run(
      speech.speech_id,
      async () => {
        const score = verdict === "Well Done" ? 10 : 0;
        await evaluateCCSpeech(member.uid, speech.speech_id, verdict, score, notes);
        if (current.current === member.uid) {
          setSpeeches((prev) =>
            prev.map((s) =>
              s.speech_id === speech.speech_id
                ? { ...s, status: verdict, workflowState: verdict === "Well Done" ? "evaluated" : "needs_redo", score, evaluator_notes: notes }
                : s,
            ),
          );
        }
        toast.success(verdict === "Well Done" ? "Marked as well done." : "Sent back for a redo.");
        // Approving the last speech of a level moves the member up.
        const fresh = await getCCUser(member.uid).catch(() => null);
        if (fresh) {
          patchUser(member.uid, fresh);
          if (fresh.current_level > member.current_level) toast.success(`${member.name} reached level ${fresh.current_level}.`);
        }
      },
      "Could not save the review.",
    );

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return needle
      ? users.filter((u) => `${u.name} ${u.email} ${u.college} ${u.club_role}`.toLowerCase().includes(needle))
      : users;
  }, [users, search]);

  const levels = useMemo(
    () =>
      [1, 2, 3, 4].map((level) => {
        const all = speeches.filter((s) => s.level === level);
        const started = all.filter((s) => getSpeechDisplayStatus(s) !== "Not Started");
        return { level, started, notStarted: all.length - started.length };
      }),
    [speeches],
  );

  return (
    <Panel title="CC Club" description="Approve roles, manage members and points, and review speeches.">
      {pendingFailed ? (
        <div className="mb-5">
          <LoadError onRetry={loadPending}>Could not check for role approvals.</LoadError>
        </div>
      ) : (
        pending.length > 0 && (
          <Sheet className="mb-5">
            <h2 className="text-lg font-semibold text-tone-ink">Waiting for approval ({pending.length})</h2>
            <ul className="mt-1 divide-y divide-[var(--admin-line)]">
              {pending.map((u) => (
                <li key={u.uid} className="flex items-center justify-between gap-4 py-3 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-neo-fg">
                      {u.name} <span className="font-medium text-tone-price">wants to be {u.club_role}</span>
                    </p>
                    <p className="break-words text-sm text-neo-muted">
                      {u.email}, {u.college}
                    </p>
                  </div>
                  <Button variant="primary" disabled={busy !== null} onClick={() => approve(u)}>
                    {busy === `approve:${u.uid}` ? "Approving…" : "Approve"}
                  </Button>
                </li>
              ))}
            </ul>
          </Sheet>
        )
      )}

      {usersLoad === "loading" ? (
        <Loading>Loading members…</Loading>
      ) : usersLoad === "error" ? (
        <LoadError onRetry={loadUsers}>Could not load the club members.</LoadError>
      ) : users.length === 0 ? (
        <Empty>No club members yet.</Empty>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div className={cn(selected && "max-lg:hidden")}>
            <SearchField value={search} onChange={setSearch} placeholder="Search members" />
            <p className="mb-2 mt-3 text-sm text-neo-muted">
              {visible.length === users.length ? `${users.length} ${users.length === 1 ? "member" : "members"}` : `${visible.length} of ${users.length} members`}
            </p>
            {visible.length === 0 ? (
              <Empty>No member matches this search.</Empty>
            ) : (
              <ul
                data-lenis-prevent
                className="divide-y divide-[var(--admin-line)] rounded-neo-btn px-1.5 py-1.5 neo-surface lg:max-h-[calc(100dvh-15rem)] lg:overflow-y-auto"
              >
                {visible.map((u) => (
                  <li key={u.uid}>
                    <button
                      type="button"
                      onClick={() => select(u.uid)}
                      aria-current={u.uid === selectedId || undefined}
                      className={cn(
                        "block w-full rounded-neo-inner px-3 py-2.5 text-left outline-none transition-[background-color,box-shadow] duration-150 focus-visible:shadow-neo-focus",
                        u.uid === selectedId ? "neo-inset-sm" : "hover:bg-white/45",
                      )}
                    >
                      <span className={cn("block font-semibold", u.uid === selectedId ? "text-primary-dark" : "text-tone-ink")}>{u.name}</span>
                      <span className="block text-sm text-neo-muted">
                        {u.club_role}, level {u.current_level}, {u.total_points ?? 0} points
                      </span>
                      {isPending(u) && <Status tone="waiting">Approval pending</Status>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {selected ? (
            <div className="min-w-0">
              <Button variant="quiet" onClick={() => select(null)} className="mb-3 lg:hidden">
                <ArrowLeft size={16} aria-hidden="true" /> Back to members
              </Button>
              <Sheet>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold leading-tight text-tone-ink">{selected.name}</h2>
                    <p className="mt-1 break-words text-sm text-neo-muted">
                      {selected.email}, {selected.college}
                    </p>
                    <p className="mt-1 text-sm font-medium text-tone-learn">
                      Level {selected.current_level}: {LEVEL_NAMES[selected.current_level] ?? "Unknown"}
                    </p>
                    {isPending(selected) && <Status tone="waiting">Approval pending</Status>}
                  </div>
                  <Button variant="danger" disabled={busy !== null} onClick={() => remove(selected)}>
                    <Trash2 size={16} aria-hidden="true" /> {busy === "delete" ? "Deleting…" : "Delete profile"}
                  </Button>
                </div>
                <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
                  <label className="block w-48 max-md:w-full">
                    <span className="mb-1.5 block text-sm font-medium text-neo-muted">{busy === "role" ? "Role (saving…)" : "Role"}</span>
                    {/* Shows the stored role, so a refused or failed change falls back by itself. */}
                    <select
                      value={selected.club_role}
                      disabled={busy !== null}
                      onChange={(e) => changeRole(selected, e.target.value as CCRole)}
                      className={INPUT}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </label>
                  <PointsForm
                    key={`${selected.uid}:${selected.total_points}`}
                    member={selected}
                    onSaved={(total_points) => patchUser(selected.uid, { total_points })}
                  />
                </div>
              </Sheet>

              <h2 className="mb-3 mt-6 text-lg font-semibold text-tone-ink">Speeches</h2>
              {speechesLoad === "loading" ? (
                <Loading>Loading speeches…</Loading>
              ) : speechesLoad === "error" ? (
                <LoadError onRetry={() => loadSpeeches(selected.uid)}>Could not load the speeches.</LoadError>
              ) : (
                <div className="space-y-4">
                  {levels.map(({ level, started, notStarted }) => (
                    <Sheet key={level} className={cn(started.length === 0 && "py-3.5 max-md:py-3.5")}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <h3 className="font-semibold text-tone-learn">
                          Level {level}: {LEVEL_NAMES[level]}
                        </h3>
                        {notStarted > 0 && <p className="text-sm text-neo-muted">{notStarted} not started</p>}
                      </div>
                      {started.length > 0 && (
                        <ul className="mt-3 divide-y divide-[var(--admin-line)]">
                          {started.map((s) => (
                            <SpeechRow
                              key={`${selected.uid}:${s.speech_id}`}
                              speech={s}
                              busy={busy !== null}
                              onEvaluate={(verdict, notes) => evaluate(selected, s, verdict, notes)}
                            />
                          ))}
                        </ul>
                      )}
                    </Sheet>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="max-lg:hidden">
              <Empty>Pick a member to see their speeches, role and points.</Empty>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
};
