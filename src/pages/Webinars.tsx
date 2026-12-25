import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
} from "framer-motion";
import {
  Calendar,
  Clock,
  Monitor,
  Users,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  Mail,
  Phone,
  User,
  CreditCard,
  ArrowRight,
  MapPin,
  BookOpen,
  Video,
} from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { AnimatedEyebrow, AnimatedHeading, AnimatedText } from "@/components/ui/animated-text";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { IS_TOUCH, reveal } from "@/lib/device";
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
    bgClass: "bg-neo-base",
    dotClass: "bg-neo-success",
  },
  registration_open: {
    label: "Registration Open",
    textClass: "text-primary-dark",
    bgClass: "bg-neo-base",
    dotClass: "bg-neo-accent",
  },
  completed: {
    label: "Completed",
    textClass: "text-neo-muted",
    bgClass: "bg-neo-base",
    dotClass: "bg-neo-muted",
  },
};

/* ─────────────────────────── SUB-COMPONENTS ─────────────────────────── */

/** Speaker avatar — neumorphic inset circle with initials fallback */
const SpeakerAvatar = ({
  speaker,
  size = "md",
}: {
  speaker: Speaker;
  size?: "sm" | "md" | "lg";
}) => {
  const sizeClasses = {
    sm: "w-10 h-10 text-sm",
    md: "w-14 h-14 text-base",
    lg: "w-20 h-20 text-xl max-md:w-12 max-md:h-12 max-md:text-sm",
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full neo-inset
        flex items-center justify-center
        flex-shrink-0
      `}
    >
      {speaker.photo ? (
        <img
          src={speaker.photo}
          alt={speaker.name}
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <span className="font-bold text-primary-dark select-none">
          {getInitials(speaker.name)}
        </span>
      )}
    </div>
  );
};

/** Pill badge for webinar status */
const StatusBadge = ({ status }: { status: Webinar["status"] }) => {
  const cfg = statusConfig[status];
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1
        rounded-full neo-inset-sm text-xs font-semibold
        ${cfg.textClass}
      `}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
};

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
            You're Registered! 🎉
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
        <label className="block text-xs font-semibold text-neo-muted uppercase tracking-widest mb-1.5 max-md:text-sm max-md:normal-case max-md:tracking-normal max-md:text-neo-fg">
          Webinar
        </label>
        <div className="w-full px-4 py-3 rounded-neo-btn neo-inset text-neo-fg font-medium text-sm">
          {webinar.title}
        </div>
      </div>

      {/* Name */}
      <div>
        <label className="block text-xs font-semibold text-neo-muted uppercase tracking-widest mb-1.5 max-md:text-sm max-md:normal-case max-md:tracking-normal max-md:text-neo-fg">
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
              text-sm max-md:text-base focus:outline-none focus:shadow-neo-focus
              transition-shadow duration-300
            "
          />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="block text-xs font-semibold text-neo-muted uppercase tracking-widest mb-1.5 max-md:text-sm max-md:normal-case max-md:tracking-normal max-md:text-neo-fg">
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
              text-sm max-md:text-base focus:outline-none focus:shadow-neo-focus
              transition-shadow duration-300
            "
          />
        </div>
      </div>

      {/* Phone */}
      <div>
        <label className="block text-xs font-semibold text-neo-muted uppercase tracking-widest mb-1.5 max-md:text-sm max-md:normal-case max-md:tracking-normal max-md:text-neo-fg">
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
              text-sm max-md:text-base focus:outline-none focus:shadow-neo-focus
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
        <div className="relative group flex-1">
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
          {/* Tooltip hint */}
          <div
            className="
              absolute bottom-full left-1/2 -translate-x-1/2 mb-2
              hidden group-hover:block
              neo-surface rounded-neo-inner px-3 py-1.5
              text-xs text-neo-muted whitespace-nowrap z-20
              pointer-events-none
            "
          >
            Payment coming soon — register your interest now
          </div>
          {/* Touch screens can't hover the tooltip above — show the hint inline. */}
          {IS_TOUCH && (
            <p className="mt-2 text-center text-xs text-neo-muted">
              Payment coming soon — register your interest now
            </p>
          )}
        </div>
      </div>
    </form>
  );
};

/** Phones: label left, value right, instead of a stacked label and value. */
const DETAIL_ROW_PHONE = "max-md:flex max-md:w-full max-md:items-baseline max-md:justify-between max-md:gap-4";

/** Expanded detail panel that slides open below a card */
const WebinarDetailPanel = ({
  webinar,
  onClose,
}: {
  webinar: Webinar;
  onClose: () => void;
}) => {
  const isCompleted = webinar.status === "completed";

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="overflow-hidden"
    >
      <div className="neo-inset rounded-neo-card p-8 mt-4 space-y-6 max-md:mt-2.5 max-md:space-y-3.5 max-md:rounded-3xl max-md:p-4">
        {/* Speaker section */}
        <div className="flex items-start gap-4 max-md:gap-3">
          <SpeakerAvatar speaker={webinar.speaker} size="lg" />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-neo-fg text-lg leading-tight max-md:text-base">
              {webinar.speaker.name}
            </h4>
            <p className="text-primary-dark text-sm font-medium mt-0.5">
              {webinar.speaker.designation}
            </p>
            <p className="text-neo-muted text-sm mt-2 leading-relaxed max-md:hidden">
              {webinar.speaker.bio}
            </p>
          </div>
        </div>
        <p className="md:hidden !mt-2.5 text-sm leading-normal text-neo-muted">{webinar.speaker.bio}</p>

        {/* Divider */}
        <div
          className="h-px max-md:hidden"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgb(163 177 198 / 0.4), transparent)",
          }}
        />

        {/* Full description */}
        <div>
          <p className="text-xs font-semibold text-neo-muted uppercase tracking-widest mb-2 max-md:mb-1 max-md:text-sm max-md:normal-case max-md:tracking-normal max-md:text-neo-fg">
            About This Webinar
          </p>
          <p className="text-neo-fg text-sm leading-relaxed max-md:leading-normal max-md:text-neo-muted">
            {webinar.description}
          </p>
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-md:grid-cols-1 max-md:gap-0 max-md:divide-y max-md:divide-neo-fg/10">
          {[
            {
              icon: <Calendar size={15} />,
              label: "Date",
              value: webinar.date,
            },
            {
              icon: <Clock size={15} />,
              label: "Time",
              value: `${webinar.time} ${webinar.timezone}`,
            },
            {
              icon: <Clock size={15} />,
              label: "Duration",
              value: webinar.duration,
            },
            {
              icon: <Video size={15} />,
              label: "Platform",
              value: webinar.platform,
            },
            {
              icon: <BookOpen size={15} />,
              label: "Topic",
              value: webinar.topic,
            },
            {
              icon: <Users size={15} />,
              label: "Audience",
              value: webinar.audience,
            },
          ].map(({ icon, label, value }) => (
            <div
              key={label}
              className="flex items-start gap-3 rounded-neo-inner p-3 md:neo-surface-sm max-md:rounded-none max-md:px-0 max-md:py-2"
            >
              <span className="text-primary-dark mt-0.5 flex-shrink-0 max-md:hidden">{icon}</span>
              <div className={DETAIL_ROW_PHONE}>
                <p className="text-xs text-neo-muted uppercase tracking-wider font-semibold max-md:shrink-0 max-md:text-sm max-md:normal-case max-md:tracking-normal max-md:font-normal">
                  {label}
                </p>
                <p className="text-neo-fg text-sm font-medium mt-0.5 max-md:mt-0 max-md:text-right">{value}</p>
              </div>
            </div>
          ))}
          {webinar.prerequisites && (
            <div className="flex items-start gap-3 rounded-neo-inner p-3 md:col-span-2 md:neo-surface-sm max-md:rounded-none max-md:px-0 max-md:py-2">
              <span className="text-primary-dark mt-0.5 flex-shrink-0 max-md:hidden">
                <MapPin size={15} />
              </span>
              <div className={DETAIL_ROW_PHONE}>
                <p className="text-xs text-neo-muted uppercase tracking-wider font-semibold max-md:shrink-0 max-md:text-sm max-md:normal-case max-md:tracking-normal max-md:font-normal">
                  Prerequisites
                </p>
                <p className="text-neo-fg text-sm font-medium mt-0.5 max-md:mt-0 max-md:text-right">
                  {webinar.prerequisites}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div
          className="h-px max-md:hidden"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgb(163 177 198 / 0.4), transparent)",
          }}
        />

        {/* Registration / Completed state */}
        {isCompleted ? (
          <div className="flex items-center gap-3 neo-inset-sm rounded-neo-btn px-5 py-4 max-md:px-3.5 max-md:py-2.5">
            <CheckCircle className="text-neo-muted flex-shrink-0" size={20} />
            <div>
              <p className="text-neo-muted font-semibold text-sm">
                This webinar has been completed.
              </p>
              <p className="text-neo-muted text-xs mt-0.5 opacity-70 max-md:text-[0.8125rem] max-md:opacity-100">
                Stay tuned for upcoming sessions.
              </p>
            </div>
          </div>
        ) : (
          <RegistrationForm webinar={webinar} onClose={onClose} />
        )}

        {/* Close */}
        <div className="flex justify-center pt-2 max-md:!mt-1.5 max-md:pt-0">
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
    <div>
      <motion.div
        className={`
          rounded-neo-card max-md:rounded-3xl overflow-hidden cursor-pointer
          transition-shadow duration-300 outline-none focus-visible:shadow-neo-focus
          ${isSelected ? "neo-inset" : "neo-surface hover:shadow-neo-lifted"}
        `}
        {...reveal({
          initial: { opacity: 0, y: 30 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-50px" },
          transition: {
            duration: 0.6,
            delay: index * 0.1,
            ease: [0.25, 0.46, 0.45, 0.94],
          },
        })}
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
            <h3 className="text-base font-semibold leading-snug text-neo-fg">{webinar.title}</h3>
            <p className="mt-1 text-[0.8125rem] leading-snug text-neo-muted">
              {webinar.speaker.name}
              {isCompleted ? (
                <> · {webinar.date}</>
              ) : (
                <span className="block">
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

        <div className="p-6 max-md:hidden">
          {/* Header row */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <StatusBadge status={webinar.status} />
            <div className="flex items-center gap-1.5 text-xs text-neo-muted neo-inset-sm rounded-full px-3 py-1">
              <Monitor size={12} />
              {webinar.platform}
            </div>
          </div>

          {/* Title */}
          <h3
            className={`font-bold text-lg leading-snug mb-3 ${
              isCompleted ? "text-neo-muted" : "text-neo-fg"
            }`}
          >
            {webinar.title}
          </h3>

          {/* Speaker row */}
          <div className="flex items-center gap-3 mb-4">
            <SpeakerAvatar speaker={webinar.speaker} size="sm" />
            <div className="min-w-0">
              <p className="text-neo-fg text-sm font-semibold truncate">
                {webinar.speaker.name}
              </p>
              <p className="text-neo-muted text-xs truncate">
                {webinar.speaker.designation}
              </p>
            </div>
          </div>

          {/* Date + time chips */}
          <div className="flex flex-wrap gap-2 mb-5">
            <span className="flex items-center gap-1.5 text-xs text-neo-muted neo-inset-sm rounded-full px-3 py-1">
              <Calendar size={12} />
              {webinar.date}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-neo-muted neo-inset-sm rounded-full px-3 py-1">
              <Clock size={12} />
              {webinar.time}
            </span>
          </div>

          {/* Short description excerpt */}
          <p className="text-neo-muted text-sm leading-relaxed line-clamp-2 mb-5">
            {webinar.description}
          </p>

          {/* CTA row */}
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-widest ${
                isCompleted ? "text-neo-muted" : "text-primary-dark"
              }`}
            >
              {isCompleted ? "View Details" : "Learn More & Register"}
            </span>
            <motion.div
              animate={{ rotate: isSelected ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="neo-inset-sm rounded-full w-8 h-8 flex items-center justify-center"
            >
              <ChevronDown
                size={16}
                className={isCompleted ? "text-neo-muted" : "text-primary-dark"}
              />
            </motion.div>
          </div>
        </div>
      </motion.div>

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

  return (
    <div className="min-h-screen bg-neo-base overflow-x-hidden">
      <SEO
        {...routeSeo("/webinars")}
      />
      <Navbar />

      <main>
        {/* ── HERO ───────────────────────────────────────────── */}
        <div className="pt-28 pb-4 max-md:pt-[4.5rem] max-md:pb-0">
          <div className="container mx-auto px-4 max-md:px-5 max-w-5xl md:max-w-4xl text-center max-md:text-left">
            <AnimatedEyebrow className="max-md:hidden">Live Learning Sessions</AnimatedEyebrow>
            <AnimatedHeading delay={0.1}>
              Expert{" "}
              <span className="text-gradient">Webinars</span>{" "}
             
            </AnimatedHeading>
            <AnimatedText
              className="text-neo-muted text-lg mt-5 leading-relaxed max-w-2xl mx-auto max-md:mt-1.5 max-md:text-[0.95rem] max-md:leading-normal"
              delay={0.2}
            >
              Learn directly from seasoned trainers across communication, English proficiency, and professional skills — from the comfort of your screen.
            </AnimatedText>
          </div>
        </div>

        {/* ── SAMPLE CONTENT BANNER ──────────────────────────── */}
        <SectionWrapper className="max-md:pt-4 max-md:pb-7">
          {/* ── TAB SWITCHER ─────────────────────────────────── */}
          <div className="flex justify-center">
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
          </div>

          {/* ── WEBINAR CARDS GRID ───────────────────────────── */}
          <div className="mt-10 max-md:mt-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                {displayedWebinars.length === 0 ? (
                  <div className="text-center py-16 max-md:rounded-3xl max-md:neo-surface max-md:p-4 max-md:text-left">
                    <div className="max-md:hidden w-16 h-16 rounded-full neo-inset mx-auto flex items-center justify-center mb-4">
                      <Video className="text-neo-muted" size={28} />
                    </div>
                    <p className="text-neo-muted text-lg font-medium max-md:text-base max-md:text-neo-fg">
                      {loaded === null ? "Loading webinars…" : `No ${activeTab === "upcoming" ? "upcoming" : "past"} webinars yet.`}
                    </p>
                    <p className="text-neo-muted text-sm mt-1 opacity-70 max-md:mt-0.5 max-md:opacity-100">
                      Check back soon!
                    </p>
                    {activeTab === "upcoming" && pastWebinars.length > 0 && (
                      <NeumorphicButton
                        variant="secondary"
                        className="mt-3 w-full md:hidden"
                        onClick={() => setActiveTab("past")}
                      >
                        See past webinars ({pastWebinars.length})
                      </NeumorphicButton>
                    )}
                  </div>
                ) : (
                  /* Phones/tablets (< md): wrapping rows centred, so a lone card sits in the middle.
                     Desktop (md+): the previous fixed grid (2 columns, 3 at lg; past = 2 columns,
                     narrower and dimmed), restored from commit ab125fd. */
                  <div
                    className={`
                      flex flex-wrap justify-center gap-6 max-md:gap-2.5 mx-auto
                      md:grid md:grid-cols-2
                      ${activeTab === "past" ? "max-w-3xl md:opacity-80" : "max-w-5xl md:max-w-none lg:grid-cols-3"}
                    `}
                  >
                    {displayedWebinars.map((webinar, i) => (
                      <div
                        key={webinar.id}
                        className={
                          displayedWebinars.length === 1
                            ? "w-full"
                            : "w-full md:w-auto"
                        }
                      >
                        <WebinarCard
                          webinar={webinar}
                          index={i}
                          isSelected={selectedWebinarId === webinar.id}
                          onSelect={() => handleCardSelect(webinar.id)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </SectionWrapper>

        {/* ── INTEREST CTA STRIP ───────────────────────────────── */}
        {/* Phones: the text points at an upcoming card, so it is left out while there is none. */}
        <SectionWrapper className={cn("max-md:pt-0 max-md:pb-7", upcomingWebinars.length === 0 && "max-md:hidden")}>
          <NeumorphicCard className="text-center max-w-2xl mx-auto py-12 max-md:p-4 max-sm:py-4 max-md:text-left">
            <div className="w-14 h-14 rounded-full neo-inset mx-auto flex items-center justify-center mb-5 max-md:hidden">
              <Mail className="text-neo-accent" size={24} />
            </div>
            <AnimatedHeading className="text-xl md:text-4xl mb-3 max-md:mb-1">
              Want to be{" "}
              <span className="text-gradient">notified?</span>
            </AnimatedHeading>
            <AnimatedText
              className="text-neo-muted text-base leading-relaxed mb-6 max-md:mb-3.5 max-md:text-[0.95rem] max-md:leading-normal"
              delay={0.1}
            >
              Click on any upcoming webinar card above and register your interest
              — we'll send you joining details directly to your inbox before the
              session starts.
            </AnimatedText>
            <NeumorphicButton
              variant="primary"
              size="md"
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
      </main>

      <Footer />
    </div>
  );
};

export default Webinars;
