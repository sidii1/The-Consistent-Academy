import { MessageCircle } from "lucide-react";
import { useLocation } from "react-router-dom";
import { trackEvent } from "@/lib/analytics";

// TODO(owner): confirm this number is on WhatsApp.
const WHATSAPP_URL =
  "https://wa.me/917709109830?text=" + encodeURIComponent("Hi! I'd like to know more about your courses.");

const HIDDEN_ON = ["/admin", "/club", "/login"];

/** Floating one-tap WhatsApp chat button shown on public pages. */
const WhatsAppButton = () => {
  const { pathname } = useLocation();
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <a
      data-intro="whatsapp"
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with The Consistent Academy on WhatsApp"
      onClick={() => trackEvent("click_whatsapp", { location: "floating_button" })}
      className="[view-transition-name:whatsapp] fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] md:right-5 md:bottom-5 min-[1400px]:right-auto min-[1400px]:left-5 z-40 flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-200 hover:scale-105 [body[data-sticky-cta=true]_&]:max-md:-translate-y-[4.5rem] [body[data-menu-open=true]_&]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <MessageCircle className="h-6 w-6 md:h-7 md:w-7" aria-hidden="true" />
    </a>
  );
};

export default WhatsAppButton;
