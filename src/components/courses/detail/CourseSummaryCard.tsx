import { Link } from "react-router-dom";
import { ArrowRight, Clock, Layers, MessageCircle, Wifi } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";

interface CourseSummaryCardProps {
  title: string;
  image: string;
  price: string;
  duration: string;
  modules?: number;
  online?: boolean;
  onEnroll: () => void;
}

/** Desktop (lg+) sticky side card: photo, fee, key facts and the two actions. */
export const CourseSummaryCard = ({ title, image, price, duration, modules, online, onEnroll }: CourseSummaryCardProps) => {
  const facts = [
    { icon: Clock, label: "Duration", value: duration },
    ...(modules ? [{ icon: Layers, label: "Modules", value: String(modules) }] : []),
    ...(online ? [{ icon: Wifi, label: "Format", value: "Online" }] : []),
  ];

  return (
    // Card radius 32px − padding 16px = 16px image radius (rounded-neo-btn), so the corners stay concentric.
    <div className="neo-surface rounded-neo-card p-4">
      <img src={image} alt={title} className="block aspect-[16/10] w-full rounded-neo-btn object-cover" decoding="async" />
      <div className="px-2 pt-4 pb-1">
        <p className="text-sm font-semibold text-neo-muted">Course fee</p>
        <p className="text-3xl font-bold text-neo-fg tabular-nums leading-tight">{price}</p>

        <dl className="mt-4 space-y-2.5 text-sm">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-2.5">
              <Icon size={16} className="shrink-0 text-neo-accent" aria-hidden="true" />
              <dt className="text-neo-muted">{label}</dt>
              <dd className="ml-auto font-semibold text-neo-fg">{value}</dd>
            </div>
          ))}
        </dl>

        <NeumorphicButton size="lg" className="mt-5 w-full justify-center" onClick={onEnroll}>
          Enroll Now <ArrowRight size={18} aria-hidden="true" />
        </NeumorphicButton>
        <Link
          to="/contact"
          className="mt-2 flex min-h-11 items-center justify-center gap-1.5 rounded-neo-btn font-semibold text-neo-accent-deep hover:underline focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          <MessageCircle size={16} aria-hidden="true" /> Ask a question
        </Link>
      </div>
    </div>
  );
};

export default CourseSummaryCard;
