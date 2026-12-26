import { Link } from "react-router-dom";
import { ArrowRight, Clock, Layers, MessageCircle, Wifi } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { cn } from "@/lib/utils";

interface CourseSummaryCardProps {
  price: string;
  duration: string;
  modules?: number;
  online?: boolean;
  onEnroll: () => void;
}

/** Desktop (lg+) sticky side card: fee, key facts and the two actions. */
export const CourseSummaryCard = ({ price, duration, modules, online, onEnroll }: CourseSummaryCardProps) => {
  const facts = [
    { icon: Clock, label: "Duration", value: duration, tone: "text-tone-when" },
    ...(modules ? [{ icon: Layers, label: "Modules", value: String(modules), tone: "text-tone-learn" }] : []),
    ...(online ? [{ icon: Wifi, label: "Format", value: "Online", tone: "text-tone-when" }] : []),
  ];

  return (
    <div className="neo-surface rounded-xl p-6 pb-4">
        <p className="text-sm font-semibold text-neo-muted">Course fee</p>
        <p className="text-[2rem] font-bold text-tone-price tabular-nums leading-tight">{price}</p>

        <dl className="mt-3 divide-y divide-neo-fg/10 text-[0.95rem]">
          {facts.map(({ icon: Icon, label, value, tone }) => (
            <div key={label} className="flex min-h-11 items-center gap-2.5">
              <Icon size={16} className={cn("shrink-0", tone)} aria-hidden="true" />
              <dt className="text-neo-muted">{label}</dt>
              <dd className={cn("ml-auto font-semibold", tone)}>{value}</dd>
            </div>
          ))}
        </dl>

        <NeumorphicButton size="lg" className="mt-4 w-full justify-center !px-4" onClick={onEnroll}>
          Enroll Now <ArrowRight size={18} aria-hidden="true" />
        </NeumorphicButton>
        <Link
          to="/contact"
          className="mt-2 flex min-h-11 items-center justify-center gap-1.5 rounded-neo-btn font-semibold text-neo-accent-deep hover:underline focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          <MessageCircle size={16} aria-hidden="true" /> Ask a question
        </Link>
    </div>
  );
};

export default CourseSummaryCard;
