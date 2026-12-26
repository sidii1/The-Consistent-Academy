import { Instagram, Linkedin, MessageCircle, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

/** Instagram's own purple-to-orange, darkened a little so the thin strokes stay visible on clay. */
const InstagramMark = () => (
  <>
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="ig-ink" gradientUnits="userSpaceOnUse" x1="3" y1="22" x2="21" y2="3">
          <stop offset="0" stopColor="#E0701A" />
          <stop offset="0.45" stopColor="#D62976" />
          <stop offset="1" stopColor="#7A33B8" />
        </linearGradient>
      </defs>
    </svg>
    <Instagram className="h-5 w-5" stroke="url(#ig-ink)" aria-hidden="true" />
  </>
);

/** Chat bubble with the handset, so it reads as WhatsApp and not as any chat. */
const WhatsAppMark = () => (
  <span className="relative flex text-[#0E8F45]" aria-hidden="true">
    <MessageCircle className="h-[1.375rem] w-[1.375rem]" />
    <Phone className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2" fill="currentColor" strokeWidth={1} />
  </span>
);

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/the_consistent_academy/", mark: <InstagramMark /> },
  { label: "WhatsApp", href: "https://chat.whatsapp.com/Kw2YbntkWMqG66MVI9xSJq?mode=ac_t", mark: <WhatsAppMark /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/the-consistent-academy/", mark: <Linkedin className="h-5 w-5 text-[#0A66C2]" aria-hidden="true" /> },
];

/** The academy's three channels as clay keys in each network's own colour. */
export const SocialLinks = ({ className }: { className?: string }) => (
  <ul data-flit="still" className={cn("flex gap-3.5", className)}>
    {SOCIALS.map(({ label, href, mark }) => (
      <li key={label}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="flex h-11 w-11 items-center justify-center rounded-full neo-surface-sm transition-shadow duration-200 hover:shadow-neo-flat-xs active:shadow-neo-inset-sm focus-visible:shadow-neo-focus focus-visible:outline-none"
        >
          {mark}
        </a>
      </li>
    ))}
  </ul>
);
