import { ArrowUpRight } from "lucide-react";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";

interface CourseCardProps {
  title: string;
  description: string;
  image: string;
  price: string;
  duration: string;
  modules?: number;
  online?: boolean;
  /** Page for this course; "Details" opens it in a new tab. */
  slug?: string;
  /** Short topic names, shown where the card is wide enough for them. */
  topics?: string[];
  onEnroll?: () => void;
}

/**
 * Desktop course card. Its five rows (photo, title, text, fee and facts, actions) are
 * subgrid rows, so they line up across every card in the same row of the grid.
 */
export const CourseCard = ({ title, description, image, price, duration, modules, online, slug, topics, onEnroll }: CourseCardProps) => (
  // Card radius 24px − 12px padding = 12px photo radius (rounded-neo-inner), so the corners stay concentric.
  <article className="row-span-5 grid grid-rows-subgrid gap-y-0 rounded-xl p-3 neo-surface">
    <img
      src={image}
      alt={title}
      width={640}
      height={400}
      loading="lazy"
      decoding="async"
      className="block aspect-[16/10] h-auto w-full rounded-neo-inner object-cover"
    />
    <h3 className="px-1.5 pt-4 text-lg font-semibold leading-snug text-tone-ink text-balance">{title}</h3>
    <div className="px-1.5 pt-1.5 text-sm leading-relaxed text-neo-muted">
      <p>{description}</p>
      {topics && topics.length > 0 && (
        <p className="mt-2">
          <span className="font-semibold text-tone-learn">Topics: </span>
          {topics.join(", ")}
        </p>
      )}
    </div>
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-1.5 pt-3">
      <p className="text-[1.375rem] font-bold leading-tight tabular-nums text-tone-price">{price}</p>
      <p className="text-sm font-semibold text-tone-when">
        {duration}
        {modules ? <span className="text-tone-learn"><span className="font-normal text-neo-muted"> · </span>{modules} modules</span> : null}
        {online && <><span className="font-normal text-neo-muted"> · </span>Online</>}
      </p>
    </div>
    <div className="flex items-center gap-2.5 pt-3.5">
      {slug && (
        <a
          href={`/courses/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-neo-inner text-sm font-semibold text-neo-fg transition-[box-shadow,transform] duration-200 neo-surface-sm hover:-translate-y-px active:translate-y-0.5 active:shadow-neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          Details
          <span className="sr-only"> about {title} (opens in a new tab)</span>
          <ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
        </a>
      )}
      {onEnroll && (
        <NeumorphicButton size="sm" className="min-h-11 flex-[1.25] whitespace-nowrap rounded-neo-inner px-3" onClick={onEnroll}>
          Enroll Now
          <span className="sr-only"> in {title}</span>
        </NeumorphicButton>
      )}
    </div>
  </article>
);

export default CourseCard;
