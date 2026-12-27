import { FlitGroup } from "@/components/ui/flit-group";
import { ClayMain } from "@/components/ui/clay-main";
import { lazy, Suspense, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  ChevronDown,
  CreditCard,
  Mail,
  User,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { AnimatedHeading } from "@/components/ui/animated-text";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { loadPublicWebinars, registerForWebinar } from "@/lib/webinars";
import { formatINR } from "@/shared/pricing";
import type { ReceiptData } from "@/shared/receipt";
import { isPaidWebinar, webinarPhase, webinarProduct, type Speaker, type Webinar, type WebinarAccess, type WebinarPhase } from "@/shared/webinar";

// Only paid webinars need the checkout, so it loads when someone opens it.
const PaymentModal = lazy(() => import("@/components/payments/PaymentModal"));

/* ─────────────────────────── HELPERS ─────────────────────────── */

/** Generate initials avatar from a speaker's name */
const getInitials = (name: string): string => {
  return name
    .split(" ")
    .filter((w) => w.length > 1)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
};

/** Label and colour by what the webinar is doing right now, then by its status. */
const statusConfig = {
  live: {
    label: "Live now",
    textClass: "text-red-700",
  },
  upcoming: {
    label: "Upcoming",
    textClass: "text-neo-success-deep",
  },
  registration_open: {
    label: "Registration Open",
    textClass: "text-primary-dark",
  },
  completed: {
    label: "Completed",
    textClass: "text-neo-muted",
  },
};

const statusOf = (w: Webinar, phase: WebinarPhase) => statusConfig[phase === "upcoming" ? w.status : phase];

/* ─────────────────────────── SUB-COMPONENTS ─────────────────────────── */

/** Speaker photo, or their initials. */
const SpeakerAvatar = ({ speaker }: { speaker: Speaker }) => (
  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm neo-inset md:h-14 md:w-14 md:text-base">
    {speaker.photo ? (
      <img src={speaker.photo} alt={speaker.name} className="h-full w-full rounded-full object-cover" />
    ) : (
      <span className="select-none font-bold text-primary-dark">{getInitials(speaker.name)}</span>
    )}
  </div>
);

const FIELD_CLASS =
  "w-full rounded-neo-btn py-3 pl-10 pr-4 text-base text-neo-fg neo-inset-sm transition-shadow duration-300 placeholder:text-neo-placeholder focus:shadow-neo-focus focus:outline-none";

const FormField = ({
  label,
  icon: Icon,
  ...input
}: { label: string; icon: LucideIcon } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-neo-fg">{label}</span>
    <span className="relative block">
      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neo-muted" size={16} aria-hidden="true" />
      <input required className={FIELD_CLASS} {...input} />
    </span>
  </label>
);

/** The meeting link, shown after registering for a webinar that is open. */
const MeetingLink = ({ webinar, access }: { webinar: Webinar; access: WebinarAccess | null }) =>
  access ? (
    <div className="space-y-3" role="status">
      <p className="text-lg font-bold text-tone-ink max-md:text-base">You're in. Here is your link</p>
      <NeumorphicButton href={access.meetingUrl} className="w-full">
        {webinar.platform ? `Join on ${webinar.platform}` : "Join the webinar"}
        <ArrowRight size={16} aria-hidden="true" />
      </NeumorphicButton>
      <div className="rounded-neo-btn px-4 py-3 text-sm neo-inset-sm">
        <a
          href={access.meetingUrl}
          target="_blank"
          rel="noopener"
          className="break-all font-medium text-primary-dark underline underline-offset-2"
        >
          {access.meetingUrl}
        </a>
        {access.joinNote && <p className="mt-2 whitespace-pre-line text-neo-fg">{access.joinNote}</p>}
      </div>
    </div>
  ) : (
    <div role="status">
      <p className="text-lg font-bold text-tone-ink max-md:text-base">You're registered</p>
      <p className="mt-1 text-sm text-neo-muted md:text-base">
        The host hasn't added the meeting link yet. We'll email it to you as soon as they do.
      </p>
    </div>
  );

/** What a visitor has done on a card so far. Kept by the card, so closing the panel loses nothing. */
interface Visit {
  email: string;
  registered: boolean;
  /** Set once they have joined an open webinar; null when it has no link yet. */
  access?: WebinarAccess | null;
}

/**
 * Before the webinar opens: email only, or the checkout for a paid webinar.
 * While it is open: name and email, in return for the meeting link. For a paid webinar that works
 * with the email that was paid with, and the checkout stays available to everyone else.
 */
const RegistrationForm = ({
  webinar,
  phase,
  visit,
  setVisit,
  onPhase,
}: {
  webinar: Webinar;
  phase: WebinarPhase;
  visit: Visit;
  setVisit: (patch: Partial<Visit>) => void;
  onPhase: (phase: WebinarPhase) => void;
}) => {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // null until the checkout is first opened, so its code is only loaded when needed.
  const [paying, setPaying] = useState<boolean | null>(null);
  const isLive = phase === "live";
  const isPaid = isPaidWebinar(webinar);

  const register = async (who: { email: string; name?: string }) => {
    setLoading(true);
    setError(null);
    const result = await registerForWebinar({ webinarId: webinar.id, ...who });
    setLoading(false);
    if (result.ok === false) {
      setError(result.error);
      // The server's clock decides: it may have opened or ended the webinar already.
      if (result.phase) onPhase(result.phase);
      return;
    }
    trackEvent("generate_lead", { form: "webinar_registration", webinar_id: webinar.id });
    onPhase(result.phase);
    setVisit(result.phase === "live" ? { registered: true, access: result.access } : { registered: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loading) register({ email: visit.email.trim(), ...(isLive && { name: name.trim() }) });
  };

  /** The payment has registered them already; an open webinar can show its link straight away. */
  const handlePaid = ({ customerName, customerEmail }: ReceiptData) => {
    setName(customerName);
    setVisit({ email: customerEmail, registered: true });
    if (isLive) register({ email: customerEmail, name: customerName });
  };

  const payButton = (variant: "primary" | "secondary") => (
    <NeumorphicButton variant={variant} className="w-full" onClick={() => setPaying(true)}>
      <CreditCard size={16} aria-hidden="true" />
      Pay {formatINR(webinar.price ?? 0)} &amp; Register
    </NeumorphicButton>
  );

  const heading = (title: string, text: React.ReactNode) => (
    <div>
      <p className="text-lg font-bold text-tone-ink max-md:text-base">{title}</p>
      <p className="mt-1 text-sm text-neo-muted md:text-base">{text}</p>
    </div>
  );

  let content: React.ReactNode;
  if (isLive && visit.access !== undefined) {
    content = <MeetingLink webinar={webinar} access={visit.access} />;
  } else if (!isLive && visit.registered) {
    content = (
      <div className="flex items-start gap-3" role="status">
        <CheckCircle className="mt-0.5 shrink-0 text-neo-success" size={24} aria-hidden="true" />
        {heading(
          "You're registered",
          <>
            We'll send a reminder and the meeting link to <strong className="break-all text-neo-fg">{visit.email.trim()}</strong>. The link also
            appears here when the webinar opens.
          </>,
        )}
      </div>
    );
  } else if (!isLive && isPaid) {
    content = (
      <div className="space-y-4 max-md:space-y-3">
        {heading(
          "Register for this webinar",
          <>
            The fee is <strong className="text-tone-price">{formatINR(webinar.price ?? 0)}</strong>. After you pay, we'll email your receipt, a
            reminder, and the meeting link when it's time to join.
          </>,
        )}
        {payButton("primary")}
      </div>
    );
  } else {
    content = (
      <form onSubmit={handleSubmit} className="space-y-4 max-md:space-y-3">
        {isLive
          ? heading(
              "The webinar is open",
              isPaid
                ? "Enter your name and the email you paid with to get the meeting link."
                : "Enter your name and email to get the meeting link.",
            )
          : heading("Register for this webinar", "We'll email you a reminder, then the meeting link when it's time to join.")}

        {isLive && (
          <FormField
            label="Full name"
            icon={User}
            type="text"
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={120}
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <FormField
          label="Email address"
          icon={Mail}
          type="email"
          name="email"
          autoComplete="email"
          maxLength={160}
          placeholder="you@example.com"
          value={visit.email}
          onChange={(e) => setVisit({ email: e.target.value })}
        />

        {error && (
          <p role="alert" className="rounded-neo-btn px-4 py-2 text-sm text-red-700 neo-inset-sm">
            {error}
          </p>
        )}

        <NeumorphicButton type="submit" disabled={loading} className="w-full">
          {loading ? "Registering…" : isLive ? "Get the meeting link" : "Register"}
          {!loading && <ArrowRight size={16} aria-hidden="true" />}
        </NeumorphicButton>

        {isPaid && (
          <div className="space-y-3 pt-1">
            <p className="text-sm text-neo-muted md:text-base">Haven't registered yet?</p>
            {payButton("secondary")}
          </div>
        )}
      </form>
    );
  }

  return (
    <>
      {content}
      {/* Beside the content, not inside it: a payment in progress must survive the webinar opening. */}
      {isPaid && paying !== null && (
        <Suspense fallback={null}>
          <PaymentModal
            open={paying}
            onOpenChange={setPaying}
            productId={webinarProduct(webinar).id}
            product={webinarProduct(webinar)}
            duration={webinar.duration}
            defaultEmail={visit.email.trim()}
            onPaid={handlePaid}
          />
        </Suspense>
      )}
    </>
  );
};

/** Expanded detail panel that slides open below a card */
const WebinarDetailPanel = ({
  webinar,
  phase,
  form,
  onClose,
}: {
  webinar: Webinar;
  phase: WebinarPhase;
  form: React.ReactNode;
  onClose: () => void;
}) => {
  const isCompleted = phase === "completed";

  // Desktop: beside the text for a past webinar, under it when the registration form takes that column.
  const meta = (
    <div className={cn("divide-y divide-neo-fg/10", !isCompleted && "md:mt-5")}>
      {[
        {
          label: "Date",
          value: webinar.date,
          tone: "text-tone-when",
        },
        {
          label: "Time",
          value: `${webinar.time} ${webinar.timezone}`,
          tone: "text-tone-when",
        },
        {
          label: "Duration",
          value: webinar.duration,
          tone: "text-tone-when",
        },
        {
          label: "Platform",
          value: webinar.platform,
          tone: "text-tone-when",
        },
        {
          label: "Fee",
          value: isPaidWebinar(webinar) ? formatINR(webinar.price ?? 0) : "",
          tone: "text-tone-price",
        },
        {
          label: "Topic",
          value: webinar.topic,
          tone: "text-tone-learn",
        },
        {
          label: "Audience",
          value: webinar.audience,
          tone: "text-tone-who",
        },
        ...(webinar.prerequisites
          ? [{ label: "Prerequisites", value: webinar.prerequisites, tone: "text-neo-fg" }]
          : []),
      ].filter(({ value }) => value).map(({ label, value, tone }) => (
        <div key={label} className="flex items-baseline justify-between gap-4 py-2">
          <p className="shrink-0 text-sm text-neo-muted md:text-[0.9375rem]">{label}</p>
          <p className={cn("text-right text-sm font-medium md:text-[0.9375rem]", tone)}>{value}</p>
        </div>
      ))}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="overflow-hidden md:col-span-full"
    >
      <div className="neo-inset max-md:mt-2.5 max-md:flex max-md:flex-col max-md:gap-3.5 max-md:rounded-3xl max-md:p-4 md:grid md:gap-x-12 md:gap-y-6 md:rounded-xl md:p-8 lg:grid-cols-2">
        <div className="max-md:space-y-3.5">
        {/* Speaker section */}
        <div className="flex items-center gap-4 max-md:gap-3">
          <SpeakerAvatar speaker={webinar.speaker} />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-tone-who text-lg leading-tight max-md:text-base">
              {webinar.speaker.name}
            </h4>
            <p className="text-neo-muted text-sm font-medium mt-0.5 md:text-[0.9375rem]">
              {webinar.speaker.designation}
            </p>
          </div>
        </div>
        {webinar.speaker.bio && (
          <p className="max-md:!mt-2.5 text-sm leading-normal text-neo-muted md:mt-3 md:text-base md:leading-relaxed">{webinar.speaker.bio}</p>
        )}

        {/* Full description */}
        <div className="md:mt-6">
          <p className="mb-1 text-sm font-semibold text-tone-ink md:text-lg">
            About This Webinar
          </p>
          <p className="whitespace-pre-line text-sm leading-normal text-neo-muted md:text-base md:leading-relaxed">
            {webinar.description}
          </p>
        </div>
        {!isCompleted && meta}
        </div>

        {/* Phones: joining comes before the details once the webinar is open. */}
        <div className={cn("space-y-3.5 md:space-y-6", phase === "live" && "max-md:order-first")}>
        {isCompleted && meta}

        {/* Registration / Completed state */}
        {isCompleted ? (
          <div className="flex items-center gap-3 neo-inset-sm rounded-neo-btn px-5 py-3.5 max-md:px-3.5 max-md:py-2.5">
            <CheckCircle className="text-neo-muted flex-shrink-0" size={20} />
            <div>
              <p className="text-neo-muted font-semibold text-sm">
                This webinar has been completed.
              </p>
              <p className="text-neo-muted text-[0.8125rem] leading-4 mt-0.5 md:text-sm">
                Stay tuned for upcoming sessions.
              </p>
            </div>
          </div>
        ) : (
          form
        )}
        </div>

        {/* Close */}
        <div className="flex justify-center max-md:-mt-2 md:hidden">
          <NeumorphicButton variant="ghost" size="sm" onClick={onClose}>
            <ChevronDown size={16} />
            Collapse
          </NeumorphicButton>
        </div>
      </div>
    </motion.div>
  );
};

/** Individual webinar card */
const WebinarCard = ({
  webinar,
  phase,
  isSelected,
  onSelect,
  onPhase,
}: {
  webinar: Webinar;
  phase: WebinarPhase;
  isSelected: boolean;
  onSelect: () => void;
  onPhase: (phase: WebinarPhase) => void;
}) => {
  const isCompleted = phase === "completed";
  const status = statusOf(webinar, phase);
  const [visit, setVisit] = useState<Visit>({ email: "", registered: false });
  const callToAction = phase === "live" ? "Join now" : "Learn More & Register";
  const fee = !isCompleted && isPaidWebinar(webinar) ? formatINR(webinar.price ?? 0) : null;

  return (
    <div className="md:contents">
      <div
        className={`
          rounded-xl max-md:rounded-3xl overflow-hidden cursor-pointer
          transition-shadow duration-300 outline-none focus-visible:shadow-neo-focus
          ${isSelected ? "neo-inset" : "neo-surface hover:shadow-neo-lifted"}
        `}
        onClick={onSelect}
        role="button"
        tabIndex={0}
        aria-expanded={isSelected}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect();
          }
        }}
      >

        {/* Phones: title, one meta line and the chevron; everything else is in the panel. */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold leading-snug text-tone-ink">{webinar.title}</h3>
            <p className="mt-1 text-[0.8125rem] leading-snug text-neo-muted">
              <span className="font-medium text-tone-who">{webinar.speaker.name}</span>
              {isCompleted ? (
                <>
                  {" · "}
                  <span className="font-medium text-tone-when">{webinar.date}</span>
                </>
              ) : (
                <span className="block font-medium text-tone-when">
                  {webinar.date} · {webinar.time}
                  {fee && <span className="font-semibold text-tone-price"> · {fee}</span>}
                </span>
              )}
            </p>
            {!isCompleted && (
              <p className={cn("mt-1 text-[0.8125rem] font-semibold", phase === "live" ? status.textClass : "text-primary-dark")}>
                {phase === "live"
                  ? `${status.label} · ${callToAction}`
                  : webinar.status === "registration_open"
                    ? status.label
                    : callToAction}
              </p>
            )}
          </div>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("shrink-0 text-neo-muted transition-transform duration-200", isSelected && "rotate-180")}
          />
        </div>

        <div className="flex h-full flex-col p-6 max-md:hidden">
          <p className="flex justify-between gap-3 text-sm font-medium text-tone-when">
            <span className={cn(status.textClass, "font-semibold")}>{status.label}</span>
            {webinar.platform}
          </p>
          <h3 className={cn("mt-2 text-xl font-bold leading-snug", isCompleted ? "text-neo-muted" : "text-tone-ink")}>
            {webinar.title}
          </h3>
          <p className="mt-1.5 text-[0.9375rem] font-medium text-tone-when">
            {webinar.date}, {webinar.time}
            {fee && <span className="block font-semibold text-tone-price">{fee}</span>}
          </p>

          <p className="mt-4 text-[0.9375rem] leading-snug text-neo-muted">
            <span className="block font-semibold text-tone-who">{webinar.speaker.name}</span>
            {webinar.speaker.designation}
          </p>
          <p className="mb-4 mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-neo-muted">{webinar.description}</p>

          <p className={cn("mt-auto flex items-center gap-1.5 text-[0.9375rem] font-semibold", isCompleted ? "text-neo-muted" : "text-primary-dark")}>
            {isSelected ? "Hide Details" : isCompleted ? "View Details" : callToAction}
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={cn("transition-transform duration-200", isSelected && "rotate-180")}
            />
          </p>
        </div>
      </div>

      {/* Slide-down detail panel */}
      <AnimatePresence>
        {isSelected && (
          <WebinarDetailPanel
            webinar={webinar}
            phase={phase}
            onClose={onSelect}
            form={
              <RegistrationForm
                webinar={webinar}
                phase={phase}
                visit={visit}
                setVisit={(patch) => setVisit((v) => ({ ...v, ...patch }))}
                onPhase={onPhase}
              />
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
};

/* ─────────────────────────── PAGE ─────────────────────────── */

type TabKey = "upcoming" | "past";

const Webinars = () => {
  const [activeTab, setActiveTab] = useState<TabKey>("upcoming");
  // Emails link to /webinars?webinar=<id>, which opens that card.
  const [params] = useSearchParams();
  const [selectedWebinarId, setSelectedWebinarId] = useState<string | null>(params.get("webinar"));

  // Published webinars (falls back to the built-in samples).
  const [loaded, setLoaded] = useState<Webinar[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadPublicWebinars().then((list) => !cancelled && setLoaded(list));
    return () => {
      cancelled = true;
    };
  }, []);

  // Phases follow the clock, so an open page switches to the join form by itself.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, []);
  // Set only while the server disagrees with this device's clock. "Upcoming" is re-checked after a
  // while, because it is the one answer that changes by itself.
  const [serverPhase, setServerPhase] = useState<Record<string, { phase: WebinarPhase; until: number }>>({});
  const notePhase = (w: Webinar, phase: WebinarPhase) => {
    const t = Date.now();
    const until = phase === webinarPhase(w, t) ? 0 : phase === "upcoming" ? t + 60_000 : Infinity;
    setServerPhase((p) => ({ ...p, [w.id]: { phase, until } }));
  };
  const phases = new Map(
    (loaded ?? []).map((w) => {
      const byClock = webinarPhase(w, now);
      const server = serverPhase[w.id];
      return [w.id, server && now < server.until ? server.phase : byClock];
    }),
  );

  const pastWebinars = (loaded ?? []).filter((w) => phases.get(w.id) === "completed");
  const upcomingWebinars = (loaded ?? [])
    .filter((w) => phases.get(w.id) !== "completed")
    .sort((a, b) => Number(phases.get(b.id) === "live") - Number(phases.get(a.id) === "live"));

  const displayedWebinars =
    activeTab === "upcoming" ? upcomingWebinars : pastWebinars;

  const handleCardSelect = (id: string) => {
    setSelectedWebinarId((prev) => (prev === id ? null : id));
  };

  // Desktop shows the tabs beside the page title, phones right above the list.
  const tabs = (
    <div className="neo-inset rounded-full p-1.5 flex gap-1 max-md:w-full max-md:p-1">
      {(["upcoming", "past"] as TabKey[]).map((tab) => (
        <motion.button
          key={tab}
          aria-pressed={activeTab === tab}
          onClick={() => {
            setActiveTab(tab);
            setSelectedWebinarId(null);
          }}
          className={`
            relative inline-flex items-center min-h-11 px-7 py-2.5 rounded-full font-semibold text-sm max-md:flex-1 max-md:justify-center max-md:px-3 max-md:py-0
            transition-all duration-300 capitalize
            focus:outline-none focus-visible:shadow-neo-focus
            ${
              activeTab === tab
                ? "neo-surface text-neo-fg shadow-neo-flat"
                : "text-neo-muted hover:text-neo-fg"
            }
          `}
          whileTap={{
            scale: 0.97,
            transition: { type: "spring", stiffness: 600, damping: 25 },
          }}
        >
          {tab === "upcoming" ? (
            <>
              Upcoming
              <span
                className="
                  ml-2 inline-flex items-center justify-center
                  min-w-6 h-6 px-1.5 rounded-full text-xs font-bold tabular-nums
                  bg-neo-base text-primary-dark neo-inset-sm
                "
              >
                {upcomingWebinars.length}
              </span>
            </>
          ) : (
            <>
              Past
              <span
                className="
                  ml-2 inline-flex items-center justify-center
                  min-w-6 h-6 px-1.5 rounded-full text-xs font-bold tabular-nums
                  bg-neo-base text-neo-muted neo-inset-sm
                "
              >
                {pastWebinars.length}
              </span>
            </>
          )}
        </motion.button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-neo-base overflow-x-hidden md:flex md:flex-col">
      <SEO
        {...routeSeo("/webinars")}
      />
      <Navbar />

      <ClayMain className="md:flex-1">
        {/* ── HERO ───────────────────────────────────────────── */}
        <div className="pt-28 max-md:pt-[4.5rem]">
          <div className="container mx-auto px-4 max-md:px-5 md:flex md:flex-wrap md:items-end md:justify-between md:gap-x-10 md:gap-y-5">
            <div>
            <AnimatedHeading as="h1">
              Expert{" "}
              <span className="text-gradient">Webinars</span>{" "}
             
            </AnimatedHeading>
            <p
              className="text-neo-muted text-lg mt-3 leading-relaxed max-w-2xl max-md:mt-1.5 max-md:text-[0.95rem] max-md:leading-normal"
            >
              Learn directly from seasoned trainers across communication, English proficiency, and professional skills — from the comfort of your screen.
            </p>
            </div>
            <div className="shrink-0 max-md:hidden">{tabs}</div>
          </div>
        </div>

        {/* ── SAMPLE CONTENT BANNER ──────────────────────────── */}
        <SectionWrapper className="md:pb-8 md:pt-8 max-md:pt-4 max-md:pb-7">
          {/* ── TAB SWITCHER ─────────────────────────────────── */}
          <div className="md:hidden">{tabs}</div>

          {/* ── WEBINAR CARDS GRID ───────────────────────────── */}
          <div className="max-md:mt-4">
            
              <div key={activeTab}>
                {displayedWebinars.length === 0 ? (
                  <div className="rounded-xl neo-surface max-md:rounded-3xl max-md:p-4 md:flex md:items-center md:justify-between md:gap-8 md:px-7 md:py-6">
                    <div>
                      <p className="text-lg font-medium text-neo-fg max-md:text-base md:text-xl md:font-semibold md:text-tone-ink">
                        {loaded === null ? "Loading webinars…" : `No ${activeTab === "upcoming" ? "upcoming" : "past"} webinars yet.`}
                      </p>
                      <p className="mt-1 text-sm text-neo-muted max-md:mt-0.5 md:text-base">
                        Check back soon!
                      </p>
                    </div>
                    {activeTab === "upcoming" && pastWebinars.length > 0 && (
                      <NeumorphicButton
                        variant="secondary"
                        className="shrink-0 max-md:mt-3 max-md:w-full"
                        onClick={() => setActiveTab("past")}
                      >
                        See past webinars ({pastWebinars.length})
                      </NeumorphicButton>
                    )}
                  </div>
                ) : (
                  /* Desktop: past webinars are dimmed on purpose (md:opacity-80). The wrappers dissolve
                     (md:contents) so an opened panel can take a full row under its card. */
                  <FlitGroup
                    key={activeTab}
                    className={`
                      flex flex-wrap justify-center max-md:gap-2.5
                      md:grid md:grid-flow-row-dense md:grid-cols-2 md:gap-6 lg:grid-cols-3
                      ${activeTab === "past" ? "md:opacity-80" : ""}
                    `}
                  >
                    {displayedWebinars.map((webinar) => (
                      <div
                        key={webinar.id}
                        className="w-full md:contents"
                      >
                        <WebinarCard
                          webinar={webinar}
                          phase={phases.get(webinar.id)!}
                          isSelected={selectedWebinarId === webinar.id}
                          onSelect={() => handleCardSelect(webinar.id)}
                          onPhase={(phase) => notePhase(webinar, phase)}
                        />
                      </div>
                    ))}
                  </FlitGroup>
                )}
              </div>
            
          </div>
        </SectionWrapper>

        {/* ── INTEREST CTA STRIP ───────────────────────────────── */}
        {/* The text points at an upcoming card, so it is left out while there is none. */}
        <SectionWrapper className={cn("md:pt-0 max-md:pt-0 max-md:pb-7", upcomingWebinars.length === 0 && "hidden")}>
          <NeumorphicCard className="p-7 max-md:p-4 max-sm:py-4 md:flex md:items-center md:justify-between md:gap-10 md:rounded-xl">
            <div>
            <AnimatedHeading className="text-xl md:text-2xl lg:text-2xl mb-1">
              Want to be{" "}
              <span className="text-gradient">notified?</span>
            </AnimatedHeading>
            <p
              className="max-w-[44rem] text-neo-muted text-base leading-relaxed max-md:mb-3.5 max-md:text-[0.95rem] max-md:leading-normal"
            >
              Click on any upcoming webinar card above and register your interest
              — we'll send you joining details directly to your inbox before the
              session starts.
            </p>
            </div>
            <NeumorphicButton
              variant="primary"
              size="md"
              className="shrink-0"
              onClick={() => {
                setActiveTab("upcoming");
                window.scrollTo({ top: 300, behavior: "smooth" });
              }}
            >
              Browse Upcoming Webinars
              <ArrowRight size={16} />
            </NeumorphicButton>
          </NeumorphicCard>
        </SectionWrapper>
      </ClayMain>

      <Footer />
    </div>
  );
};

export default Webinars;
