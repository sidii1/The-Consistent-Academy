import { useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Download, Link2Off, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn, uploadToCloudinary } from "@/lib/utils";
import {
  deleteWebinar,
  finishEmailSync,
  importSampleWebinars,
  listAllWebinars,
  saveWebinar,
  setWebinarPublished,
  type PaymentsState,
} from "@/lib/webinars";
import { formatINR } from "@/shared/pricing";
import {
  DEFAULT_JOIN_OPENS_MINUTES,
  DEFAULT_REMINDER_MINUTES,
  MAX_WEBINAR_PRICE,
  TIMEZONES,
  deriveSchedule,
  isPaidWebinar,
  joinOpensAt,
  reminderAt,
  webinarPhase,
  type AdminWebinar,
  type WebinarPhase,
} from "@/shared/webinar";

const empty = (): AdminWebinar => ({
  id: "",
  title: "",
  description: "",
  topic: "",
  speaker: { name: "", designation: "", bio: "", photo: "" },
  date: "",
  time: "",
  timezone: "IST",
  duration: "",
  platform: "Google Meet",
  audience: "",
  prerequisites: "",
  status: "registration_open",
  published: true,
  isSample: false,
  order: 100,
  price: 0,
  dateISO: "",
  startTime: "",
  endTime: "",
  tz: "Asia/Kolkata",
  joinOpensMinutes: DEFAULT_JOIN_OPENS_MINUTES,
  reminderMinutes: DEFAULT_REMINDER_MINUTES,
  meetingUrl: "",
  joinNote: "",
});

const JOIN_OPTIONS = [
  { value: 0, label: "At the start time" },
  { value: 5, label: "5 minutes before" },
  { value: 10, label: "10 minutes before" },
  { value: 15, label: "15 minutes before" },
  { value: 30, label: "30 minutes before" },
  { value: 60, label: "1 hour before" },
];

const REMINDER_OPTIONS = [
  { value: 60, label: "1 hour before" },
  { value: 3 * 60, label: "3 hours before" },
  { value: 24 * 60, label: "1 day before" },
  { value: 2 * 24 * 60, label: "2 days before" },
  { value: 7 * 24 * 60, label: "1 week before" },
];

const PHASE: Record<WebinarPhase, { label: string; className: string }> = {
  upcoming: { label: "Upcoming", className: "text-neo-success-deep" },
  live: { label: "Live now", className: "text-red-700" },
  completed: { label: "Completed", className: "text-neo-muted" },
};

const inputCls =
  "w-full min-h-11 px-4 py-2.5 rounded-neo-btn bg-neo-base neo-inset-sm text-base text-neo-fg md:text-[0.9375rem] placeholder:text-neo-placeholder outline-none focus-visible:shadow-neo-focus transition-shadow duration-200";

const iconButtonCls =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full neo-surface-sm text-neo-muted hover:text-neo-fg active:shadow-neo-inset-sm outline-none focus-visible:shadow-neo-focus transition-[color,box-shadow] duration-200 disabled:opacity-50";

const message = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);

/** The platform a meeting link belongs to, when the host is a known one. */
const platformOf = (url: string): string | null => {
  try {
    const host = new URL(url.trim()).hostname;
    if (host === "meet.google.com") return "Google Meet";
    if (host === "zoom.us" || host.endsWith(".zoom.us")) return "Zoom";
  } catch {
    /* not a full URL yet */
  }
  return null;
};

const failedText = (n: number) => `Emails for ${n} ${n === 1 ? "registrant" : "registrants"} could not be updated.`;

const Field = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
  <label className="block min-w-0">
    <span className="mb-1.5 block text-sm font-semibold text-neo-fg">
      {label}
      {required && <span className="text-primary-dark"> *</span>}
    </span>
    {children}
  </label>
);

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-4">
    <h3 className="text-lg font-semibold text-tone-ink">{title}</h3>
    {children}
  </section>
);

/** Inset track with a raised knob. */
const Switch = ({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className="inline-flex min-h-11 items-center gap-2.5 rounded-neo-btn text-sm font-medium text-neo-fg outline-none focus-visible:shadow-neo-focus disabled:opacity-50"
  >
    <span aria-hidden="true" className="relative block h-7 w-12 shrink-0 rounded-full neo-inset-sm">
      <span
        className={cn(
          "absolute left-1 top-1 h-5 w-5 rounded-full shadow-neo-flat-xs transition-[transform,background-color] duration-200 motion-reduce:transition-none",
          checked ? "translate-x-5 bg-primary" : "bg-neo-base",
        )}
      />
    </span>
    {checked ? "Published" : "Hidden"}
  </button>
);

/** Free or paid, and the fee. Remounted per webinar, so it can keep the typed fee while "Free" is chosen. */
const FeeFields = ({
  price,
  registrations,
  payments,
  onChange,
}: {
  price: number;
  registrations: number;
  payments: PaymentsState;
  onChange: (price: number) => void;
}) => {
  const [paid, setPaid] = useState(price > 0);
  const [amount, setAmount] = useState(price > 0 ? String(price) : "");
  const [startedFree] = useState(price === 0);

  return (
    <div className="space-y-3">
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <div role="radiogroup" aria-label="Registration fee" className="flex gap-1 rounded-neo-btn p-1 neo-inset-sm">
          {[false, true].map((option) => (
            <label
              key={String(option)}
              className={cn(
                "flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-neo-inner text-sm font-semibold transition-[color,box-shadow] duration-200 focus-within:shadow-neo-focus",
                paid === option ? "text-primary-dark shadow-neo-flat-xs" : "text-neo-muted hover:text-neo-fg",
              )}
            >
              <input
                type="radio"
                name="webinar-fee"
                className="sr-only"
                checked={paid === option}
                onChange={() => {
                  setPaid(option);
                  onChange(option ? Number(amount) || 0 : 0);
                }}
              />
              {option ? "Paid" : "Free"}
            </label>
          ))}
        </div>
        {paid && (
          <Field label="Fee in rupees (₹)" required>
            <input
              required
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_WEBINAR_PRICE}
              step={1}
              placeholder="499"
              className={inputCls}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                onChange(Number(e.target.value) || 0);
              }}
            />
          </Field>
        )}
      </div>
      {paid && (
        <p className="text-sm leading-relaxed text-neo-muted">
          Visitors see a “Pay &amp; Register” button and pay by UPI QR code. They are registered as soon as the payment is confirmed.
          {startedFree && registrations > 0 && " People who registered while it was free keep their place."}
        </p>
      )}
      {paid && payments !== "live" && (
        <p className="text-sm font-medium text-tone-price">
          {payments === "off"
            ? "Razorpay is not set up on this site, so nobody can pay yet."
            : "Razorpay is using test keys, so no real payments can be made yet."}
        </p>
      )}
    </div>
  );
};

/** What visitors and registrants will get, and when, for the values in the form. */
const ScheduleSummary = ({ webinar }: { webinar: AdminWebinar }) => {
  if (!webinar.dateISO || !webinar.startTime || !webinar.endTime) return null;
  const result = deriveSchedule(webinar);
  if (result.ok === false) {
    return (
      <p role="alert" className="rounded-neo-btn px-4 py-3 text-sm font-medium text-red-700 neo-inset-sm">
        {result.error}
      </p>
    );
  }

  const { schedule } = result;
  const timing = { ...webinar, startsAt: schedule.startsAt };
  const at = (ms: number) =>
    `${new Date(ms).toLocaleString("en-IN", {
      timeZone: webinar.tz,
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    })} ${schedule.timezone}`;
  const opens = at(joinOpensAt(timing));
  const over = Date.now() >= Date.parse(schedule.endsAt);

  return (
    <p className="rounded-neo-btn px-4 py-3 text-sm leading-relaxed text-neo-muted neo-inset-sm" aria-live="polite">
      <span className="font-semibold text-tone-when">
        {schedule.date}, {schedule.time} {schedule.timezone} ({schedule.duration}).
      </span>{" "}
      {over ? (
        "This time has passed, so the webinar is listed under Past and no emails go out."
      ) : (
        <>
          {reminderAt(timing) > Date.now()
            ? `The reminder email goes out ${at(reminderAt(timing))}. `
            : "The reminder time has already passed, so no reminder goes out. "}
          {webinar.meetingUrl.trim()
            ? `The link is shown on the page and emailed ${opens}.`
            : `No meeting link yet: visitors can register, and the link goes out as soon as you add it, but not before ${opens}.`}
        </>
      )}
    </p>
  );
};

/** Admin > Webinars: create, edit, publish/unpublish and delete the webinars shown on /webinars. */
export const AdminWebinarsPanel = () => {
  const [items, setItems] = useState<AdminWebinar[]>([]);
  const [payments, setPayments] = useState<PaymentsState>("live");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AdminWebinar | null>(null);
  const [saveStep, setSaveStep] = useState<"saving" | "emails" | null>(null);
  const [uploading, setUploading] = useState(false);
  /** Id of the list row an action is running on, or "import". */
  const [busy, setBusy] = useState<string | null>(null);
  // Blocks a second action before the disabled state has rendered.
  const running = useRef(false);
  const platformsId = useId();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { webinars, payments } = await listAllWebinars();
      setItems(webinars);
      setPayments(payments);
    } catch (err) {
      console.error(err);
      toast.error(message(err, "Could not load webinars."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || running.current) return;
    const check = deriveSchedule(editing);
    if (check.ok === false) {
      toast.error(check.error);
      return;
    }
    running.current = true;
    setSaveStep("saving");
    try {
      const { id, sync } = await saveWebinar(editing);
      // From here on it exists: saving again must update it, not create a second one.
      setEditing({ ...editing, id });
      setSaveStep("emails");
      const failed = await finishEmailSync(id, sync);
      if (failed) {
        toast.warning(`Webinar saved. ${failedText(failed)} Press save again to retry.`);
      } else {
        toast.success("Webinar saved");
        setEditing(null);
      }
      await load();
    } catch (err) {
      console.error(err);
      toast.error(message(err, "Save failed."));
    } finally {
      running.current = false;
      setSaveStep(null);
    }
  };

  /** Runs one list action at a time, then reloads the list. */
  const run = async (key: string, action: () => Promise<void>, fallback: string) => {
    if (running.current) return;
    running.current = true;
    setBusy(key);
    try {
      await action();
    } catch (err) {
      console.error(err);
      toast.error(message(err, fallback));
    } finally {
      await load();
      running.current = false;
      setBusy(null);
    }
  };

  const togglePublish = (w: AdminWebinar, published: boolean) =>
    run(
      w.id,
      async () => {
        const { sync } = await setWebinarPublished(w.id, published);
        const failed = await finishEmailSync(w.id, sync);
        if (failed) toast.warning(`${failedText(failed)} Open the webinar and save it to retry.`);
        else toast.success(published ? "Published" : "Hidden from the website");
      },
      "Update failed.",
    );

  const remove = (w: AdminWebinar) => {
    const n = w.registrations ?? 0;
    const registrations = n === 1 ? "its 1 registration" : n ? `its ${n} registrations` : "any registrations";
    const refunds = n && isPaidWebinar(w) ? " Payments are not refunded automatically: do that in Razorpay." : "";
    if (!window.confirm(`Delete "${w.title}"? This also deletes ${registrations} and cancels the scheduled emails. It cannot be undone.${refunds}`)) return;
    run(
      w.id,
      async () => {
        await deleteWebinar(w.id);
        toast.success("Deleted");
      },
      "Delete failed.",
    );
  };

  const importSamples = () =>
    run(
      "import",
      async () => {
        const n = await importSampleWebinars(new Set(items.map((i) => i.id)));
        toast.success(n ? `Imported ${n} sample ${n === 1 ? "webinar" : "webinars"}. Edit or delete them as needed.` : "Samples are already imported.");
      },
      "Import failed.",
    );

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const photo = await uploadToCloudinary(file, "tca_blogs");
      setEditing((prev) => prev && { ...prev, speaker: { ...prev.speaker, photo } });
    } catch (err) {
      console.error(err);
      toast.error("Photo upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (editing) {
    const set = (patch: Partial<AdminWebinar>) => setEditing((prev) => prev && { ...prev, ...patch });
    const setSpeaker = (patch: Partial<AdminWebinar["speaker"]>) =>
      setEditing((prev) => prev && { ...prev, speaker: { ...prev.speaker, ...patch } });
    const saving = saveStep !== null;

    return (
      <form onSubmit={save} className="space-y-8">
        <h2 className="text-xl font-semibold text-tone-ink">{editing.id ? "Edit webinar" : "New webinar"}</h2>

        <Group title="Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required>
              <input required maxLength={160} className={inputCls} value={editing.title} onChange={(e) => set({ title: e.target.value })} />
            </Field>
            <Field label="Topic">
              <input className={inputCls} value={editing.topic} onChange={(e) => set({ topic: e.target.value })} />
            </Field>
          </div>
          <Field label="Description" required>
            <textarea required rows={4} className={inputCls} value={editing.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Audience">
              <input className={inputCls} placeholder="Who it is for" value={editing.audience} onChange={(e) => set({ audience: e.target.value })} />
            </Field>
            <Field label="Prerequisites">
              <input className={inputCls} value={editing.prerequisites ?? ""} onChange={(e) => set({ prerequisites: e.target.value })} />
            </Field>
          </div>
        </Group>

        <Group title="Schedule">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Date" required>
              <input required type="date" className={inputCls} value={editing.dateISO ?? ""} onChange={(e) => set({ dateISO: e.target.value })} />
            </Field>
            <Field label="Starts" required>
              <input required type="time" className={inputCls} value={editing.startTime ?? ""} onChange={(e) => set({ startTime: e.target.value })} />
            </Field>
            <Field label="Ends" required>
              <input required type="time" className={inputCls} value={editing.endTime ?? ""} onChange={(e) => set({ endTime: e.target.value })} />
            </Field>
            <Field label="Time zone">
              <select className={inputCls} value={editing.tz} onChange={(e) => set({ tz: e.target.value })}>
                {TIMEZONES.map((z) => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </Field>
          </div>
        </Group>

        <Group title="Registration fee">
          <FeeFields
            price={editing.price ?? 0}
            registrations={editing.registrations ?? 0}
            payments={payments}
            onChange={(price) => set({ price })}
          />
        </Group>

        <Group title="Meeting link and emails">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Google Meet or Zoom link">
              <input
                type="url"
                inputMode="url"
                className={inputCls}
                placeholder="https://meet.google.com/…"
                value={editing.meetingUrl}
                onChange={(e) => {
                  const platform = platformOf(e.target.value);
                  set({ meetingUrl: e.target.value, ...(platform && { platform }) });
                }}
              />
            </Field>
            <Field label="Platform">
              <input className={inputCls} list={platformsId} value={editing.platform} onChange={(e) => set({ platform: e.target.value })} />
              <datalist id={platformsId}>
                <option value="Google Meet" />
                <option value="Zoom" />
              </datalist>
            </Field>
          </div>
          <Field label="Joining notes">
            <input
              className={inputCls}
              placeholder="Meeting ID, passcode or anything else needed to join"
              value={editing.joinNote}
              onChange={(e) => set({ joinNote: e.target.value })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Show and email the link">
              <select className={inputCls} value={editing.joinOpensMinutes} onChange={(e) => set({ joinOpensMinutes: Number(e.target.value) })}>
                {JOIN_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Reminder email">
              <select className={inputCls} value={editing.reminderMinutes} onChange={(e) => set({ reminderMinutes: Number(e.target.value) })}>
                {REMINDER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <ScheduleSummary webinar={editing} />
        </Group>

        <Group title="Speaker">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required>
              <input required className={inputCls} value={editing.speaker.name} onChange={(e) => setSpeaker({ name: e.target.value })} />
            </Field>
            <Field label="Designation">
              <input className={inputCls} value={editing.speaker.designation} onChange={(e) => setSpeaker({ designation: e.target.value })} />
            </Field>
          </div>
          <Field label="Bio">
            <textarea rows={3} className={inputCls} value={editing.speaker.bio} onChange={(e) => setSpeaker({ bio: e.target.value })} />
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            {editing.speaker.photo && (
              <span className="h-16 w-16 shrink-0 rounded-full p-1 neo-surface-sm">
                <img src={editing.speaker.photo} alt="Speaker" className="h-full w-full rounded-full object-cover" />
              </span>
            )}
            <label
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-neo-btn px-5 text-sm font-semibold text-[#42106F] neo-surface-sm focus-within:shadow-neo-focus",
                uploading && "cursor-wait opacity-50",
              )}
            >
              {uploading ? "Uploading…" : editing.speaker.photo ? "Change photo" : "Upload photo"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  onPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {editing.speaker.photo && !uploading && (
              <NeumorphicButton variant="ghost" size="sm" onClick={() => setSpeaker({ photo: "" })}>
                Remove photo
              </NeumorphicButton>
            )}
          </div>
        </Group>

        <Group title="Visibility">
          <div className="grid items-end gap-4 sm:grid-cols-3">
            <Switch checked={!!editing.published} onChange={(published) => set({ published })} label="Published on the website" />
            <Field label="Status">
              <select className={inputCls} value={editing.status} onChange={(e) => set({ status: e.target.value as AdminWebinar["status"] })}>
                <option value="registration_open">Registration open</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed (closes registration)</option>
              </select>
            </Field>
            <Field label="Order (lower comes first)">
              <input type="number" className={inputCls} value={editing.order ?? 100} onChange={(e) => set({ order: Number(e.target.value) })} />
            </Field>
          </div>
        </Group>

        <div className="flex flex-wrap gap-3">
          <NeumorphicButton type="submit" disabled={saving || uploading}>
            {saveStep === "saving" ? "Saving…" : saveStep === "emails" ? "Updating emails…" : "Save webinar"}
          </NeumorphicButton>
          <NeumorphicButton variant="secondary" disabled={saving} onClick={() => setEditing(null)}>
            Cancel
          </NeumorphicButton>
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-tone-ink">Webinars</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={load} disabled={loading || busy !== null} className={iconButtonCls} aria-label="Refresh">
            <RefreshCw size={16} />
          </button>
          <NeumorphicButton variant="secondary" size="sm" disabled={loading || busy !== null} onClick={importSamples}>
            <Download size={16} /> Import samples
          </NeumorphicButton>
          <NeumorphicButton size="sm" disabled={busy !== null} onClick={() => setEditing(empty())}>
            <Plus size={16} /> New webinar
          </NeumorphicButton>
        </div>
      </div>
      <p className="mb-5 mt-3 max-w-[44rem] text-sm leading-relaxed text-neo-muted">
        Published webinars appear on the Webinars page. Visitors register with their email, or by paying if you set a fee, and get a
        confirmation, a reminder and the meeting link. While nothing is published, the page shows the built-in samples.
      </p>

      {loading && items.length === 0 ? (
        <p className="text-sm text-neo-muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="rounded-neo-btn px-4 py-3 text-sm text-neo-muted neo-inset-sm">
          No webinars yet. Create one, or import the samples to edit them.
        </p>
      ) : (
        <ul className="space-y-4" aria-busy={loading || busy !== null}>
          {items.map((w) => {
            const phase = webinarPhase(w);
            const count = w.registrations ?? 0;
            return (
              <li key={w.id} className="rounded-xl p-4 neo-surface-sm md:flex md:items-center md:justify-between md:gap-6 md:px-5">
                <div className="min-w-0">
                  <h3 className="font-semibold leading-snug text-tone-ink">
                    {w.title}
                    {w.isSample && <span className="ml-2 text-sm font-medium text-neo-muted">Sample</span>}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-tone-when">
                    {w.date}, {w.time} {w.timezone}
                  </p>
                  <p className="mt-1 text-sm text-neo-muted">
                    <span className={cn("font-semibold", PHASE[phase].className)}>{PHASE[phase].label}</span>
                    {" · "}
                    {count} {count === 1 ? "registration" : "registrations"}
                    {isPaidWebinar(w) && (
                      <>
                        {" · "}
                        <span className="font-semibold text-tone-price">{formatINR(w.price ?? 0)}</span>
                      </>
                    )}
                  </p>
                  {w.published && phase !== "completed" && !w.meetingUrl && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-tone-price">
                      <Link2Off size={14} aria-hidden="true" /> No meeting link yet
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-3 max-md:mt-2">
                  <div className="max-md:flex-1 md:w-32">
                    <Switch
                      checked={!!w.published}
                      disabled={busy !== null}
                      onChange={(published) => togglePublish(w, published)}
                      label={`Published: ${w.title}`}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => setEditing({ ...empty(), ...w, speaker: { ...empty().speaker, ...w.speaker } })}
                    className={iconButtonCls}
                    aria-label={`Edit ${w.title}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => remove(w)}
                    className={cn(iconButtonCls, "text-red-700 hover:text-red-800")}
                    aria-label={`Delete ${w.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
