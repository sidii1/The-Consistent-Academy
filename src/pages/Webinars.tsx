import { FlitGroup } from "@/components/ui/flit-group";
import { ClayMain } from "@/components/ui/clay-main";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  ChevronDown,
  Mail,
  Phone,
  User,
  CreditCard,
  ArrowRight,
} from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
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
import { IS_TOUCH } from "@/lib/device";
import { loadPublicWebinars, effectiveStatus, type Webinar } from "@/lib/webinars";
import type { Speaker } from "@/data/sampleWebinars";

/* ─────────────────────────── TYPES ─────────────────────────── */

type WebinarFormData = {
  name: string;
  email: string;
  phone: string;
};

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

/** Tailwind colour classes by status */
const statusConfig = {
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

/** Expandable registration form below a card */
const RegistrationForm = ({
  webinar,
  onClose,
}: {
  webinar: Webinar;
  onClose: () => void;
}) => {
  const [form, setForm] = useState<WebinarFormData>({
    name: "",
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      /* 1. Save to Firestore — primary action */
      await addDoc(collection(db, "webinarRegistrations"), {
        name: form.name,
        email: form.email,
        phone: form.phone,
        webinarId: webinar.id,
        webinarTitle: webinar.title,
        createdAt: serverTimestamp(),
        emailStatus: "pending",
      });

      /* 2. Fire-and-forget email via API — failure is non-blocking */
      fetch("/api/webinar-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          webinarId: webinar.id,
          webinarTitle: webinar.title,
        }),
      }).catch((emailErr) => {
        /* Email failure is intentionally non-fatal */
        console.warn("Webinar registration email notification failed:", emailErr);
      });

      trackEvent("generate_lead", { form: "webinar_registration", webinar_id: webinar.id });
      setSubmitted(true);
    } catch (err) {
      console.error("Webinar registration error:", err);
      setError("Something went wrong. Please try again or email us directly.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-8 text-center max-md:gap-2.5 max-md:py-3">
        <div className="w-16 h-16 rounded-full neo-inset flex items-center justify-center max-md:w-12 max-md:h-12">
          <CheckCircle className="text-neo-success" size={32} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-neo-fg mb-1">
            You're Registered!<span className="md:hidden"> 🎉</span>
          </h4>
          <p className="text-neo-muted text-sm max-w-sm">
            We've recorded your interest for{" "}
            <strong className="text-neo-fg">{webinar.title}</strong>. We'll
            reach out with joining details closer to the date.
          </p>
        </div>
        <NeumorphicButton variant="ghost" size="sm" onClick={onClose}>
          Close
        </NeumorphicButton>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-md:space-y-3">
      {/* Pre-filled webinar field */}
      <div>
        <label className="block text-sm font-semibold text-neo-fg mb-1.5">
          Webinar
        </label>
        <div className="w-full px-4 py-3 rounded-neo-btn neo-inset text-neo-fg font-medium text-sm">
          {webinar.title}
        </div>
      </div>

      {/* Name */}
      <div>
        <label className="block text-sm font-semibold text-neo-fg mb-1.5">
          Full Name <span className="text-primary-dark">*</span>
        </label>
        <div className="relative">
          <User
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neo-muted"
            size={16}
          />
          <input
            type="text"
            name="name"
            required
            placeholder="Your full name"
            value={form.name}
            onChange={handleChange}
            className="
              w-full pl-10 pr-4 py-3 rounded-neo-btn
              neo-inset-sm
              text-neo-fg placeholder:text-neo-placeholder
              text-base focus:outline-none focus:shadow-neo-focus
              transition-shadow duration-300
            "
          />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-semibold text-neo-fg mb-1.5">
          Email Address <span className="text-primary-dark">*</span>
        </label>
        <div className="relative">
          <Mail
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neo-muted"
            size={16}
          />
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            className="
              w-full pl-10 pr-4 py-3 rounded-neo-btn
              neo-inset-sm
              text-neo-fg placeholder:text-neo-placeholder
              text-base focus:outline-none focus:shadow-neo-focus
              transition-shadow duration-300
            "
          />
        </div>
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-semibold text-neo-fg mb-1.5">
          Phone Number <span className="text-primary-dark">*</span>
        </label>
        <div className="relative">
          <Phone
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neo-muted"
            size={16}
          />
          <input
            type="tel"
            name="phone"
            required
            placeholder="+91 99999 99999"
            value={form.phone}
            onChange={handleChange}
            className="
              w-full pl-10 pr-4 py-3 rounded-neo-btn
              neo-inset-sm
              text-neo-fg placeholder:text-neo-placeholder
              text-base focus:outline-none focus:shadow-neo-focus
              transition-shadow duration-300
            "
          />
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-500 neo-inset-sm rounded-neo-btn px-4 py-2">
          {error}
        </p>
      )}

      {/* Action row */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {/* Primary register CTA */}
        <NeumorphicButton
          type="submit"
          size="md"
          disabled={loading}
          className="flex-1"
        >
          {loading ? (
            "Registering…"
          ) : (
            <>
              Register My Interest
              <ArrowRight size={16} />
            </>
          )}
        </NeumorphicButton>

        {/* Pay & Register — visually distinct, non-functional, outlined style */}
        <div className="flex-1">
          <button
            type="button"
            disabled
            className="
              w-full h-11 px-6 rounded-neo-btn
              neo-surface border-2 border-dashed
              border-neo-accent/40
              text-primary-dark font-semibold text-sm
              flex items-center justify-center gap-2
              opacity-70 cursor-not-allowed
              transition-all duration-300
            "
            style={{
              borderColor: "rgba(156,55,252,0.35)",
            }}
          >
            <CreditCard size={16} />
            Pay &amp; Register
          </button>
          <p className={cn("mt-2 text-center text-xs text-neo-muted md:text-[0.8125rem]", !IS_TOUCH && "max-md:hidden")}>
            Payment coming soon — register your interest now
          </p>
        </div>
      </div>
    </form>
  );
};

/** Expanded detail panel that slides open below a card */
const WebinarDetailPanel = ({
  webinar,
  onClose,
}: {
  webinar: Webinar;
  onClose: () => void;
}) => {
  const isCompleted = webinar.status === "completed";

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
      ].map(({ label, value, tone }) => (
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
      <div className="neo-inset max-md:mt-2.5 max-md:space-y-3.5 max-md:rounded-3xl max-md:p-4 md:grid md:gap-x-12 md:gap-y-6 md:rounded-xl md:p-8 lg:grid-cols-2">
        <div className="max-md:space-y-3.5">
        {/* Speaker section */}
        <div className="flex items-start gap-4 max-md:gap-3">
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
        <p className="max-md:!mt-2.5 text-sm leading-normal text-neo-muted md:mt-3 md:text-base md:leading-relaxed">{webinar.speaker.bio}</p>

        {/* Full description */}
        <div className="md:mt-6">
          <p className="mb-1 text-sm font-semibold text-tone-ink md:text-lg">
            About This Webinar
          </p>
          <p className="text-sm leading-normal text-neo-muted md:text-base md:leading-relaxed">
            {webinar.description}
          </p>
        </div>
        {!isCompleted && meta}
        </div>

        <div className="space-y-3.5 md:space-y-6">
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
          <RegistrationForm webinar={webinar} onClose={onClose} />
        )}
        </div>

        {/* Close */}
        <div className="flex justify-center max-md:!mt-1.5 md:hidden">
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
  index,
  isSelected,
  onSelect,
}: {
  webinar: Webinar;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}) => {
  const isCompleted = webinar.status === "completed";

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
                </span>
              )}
            </p>
            {!isCompleted && (
              <p className="mt-1 text-[0.8125rem] font-semibold text-primary-dark">
                {webinar.status === "registration_open" ? statusConfig.registration_open.label : "Learn More & Register"}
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
            <span className={cn(statusConfig[webinar.status].textClass, "font-semibold")}>{statusConfig[webinar.status].label}</span>
            {webinar.platform}
          </p>
          <h3 className={cn("mt-2 text-xl font-bold leading-snug", isCompleted ? "text-neo-muted" : "text-tone-ink")}>
            {webinar.title}
          </h3>
          <p className="mt-1.5 text-[0.9375rem] font-medium text-tone-when">
            {webinar.date}, {webinar.time}
          </p>

          <p className="mt-4 text-[0.9375rem] leading-snug text-neo-muted">
            <span className="block font-semibold text-tone-who">{webinar.speaker.name}</span>
            {webinar.speaker.designation}
          </p>
          <p className="mb-4 mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-neo-muted">{webinar.description}</p>

          <p className={cn("mt-auto flex items-center gap-1.5 text-[0.9375rem] font-semibold", isCompleted ? "text-neo-muted" : "text-primary-dark")}>
            {isSelected ? "Hide Details" : isCompleted ? "View Details" : "Learn More & Register"}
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
            onClose={onSelect}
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
  const [selectedWebinarId, setSelectedWebinarId] = useState<string | null>(null);

  // Published webinars from Firestore (falls back to the built-in samples). A webinar whose
  // date has passed is shown as completed, so registration never stays open for a past event.
  const [loaded, setLoaded] = useState<Webinar[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadPublicWebinars().then((list) => !cancelled && setLoaded(list));
    return () => {
      cancelled = true;
    };
  }, []);
  const webinars = (loaded ?? []).map((w) => ({ ...w, status: effectiveStatus(w) }));

  const upcomingWebinars = webinars.filter(
    (w) => w.status === "upcoming" || w.status === "registration_open"
  );
  const pastWebinars = webinars.filter((w) => w.status === "completed");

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
                    {displayedWebinars.map((webinar, i) => (
                      <div
                        key={webinar.id}
                        className="w-full md:contents"
                      >
                        <WebinarCard
                          webinar={webinar}
                          index={i}
                          isSelected={selectedWebinarId === webinar.id}
                          onSelect={() => handleCardSelect(webinar.id)}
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
