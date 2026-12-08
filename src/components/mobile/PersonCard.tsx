import { ChevronRight, Linkedin, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { BottomSheet } from "./BottomSheet";

export interface Person {
  name: string;
  /** Job title / designation line. */
  role: string;
  photo: string;
  /** Full bio; the card shows its opening as a 2-line preview. */
  bio?: string;
  expertise?: string;
  linkedin?: string | null;
  link?: string | null;
}

interface PersonCardProps {
  person: Person;
  /** "row": photo left, used in lists. "tile": photo on top, used in rails. */
  layout?: "row" | "tile";
  className?: string;
}

/**
 * Compact profile card. The whole card is one button that opens the full
 * profile in a bottom sheet, so the page stays short and every bio is one tap away.
 */
export const PersonCard = ({ person, layout = "row", className }: PersonCardProps) => {
  const preview = person.bio ?? person.expertise ?? "";

  const trigger = (
    <button
      type="button"
      aria-label={`${person.name}, ${person.role}. View profile`}
      className={cn(
        "group w-full text-left rounded-neo-card neo-surface transition-shadow duration-150 active:neo-inset-sm",
        "focus-visible:outline-none focus-visible:shadow-neo-focus",
        layout === "row" ? "flex items-center gap-4 p-3 pr-4" : "flex h-full flex-col p-3",
        className,
      )}
    >
      <span
        className={cn(
          "block shrink-0 overflow-hidden rounded-neo-btn neo-inset-sm p-1",
          layout === "row" ? "h-20 w-20" : "aspect-square w-full",
        )}
      >
        <img
          src={person.photo}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full rounded-neo-inner object-cover object-top"
        />
      </span>
      <span className={cn("min-w-0 flex-1", layout === "tile" && "mt-3 flex flex-col px-1")}>
        <span className="block font-display text-base font-bold leading-snug text-neo-fg">{person.name}</span>
        <span className="mt-0.5 text-xs font-medium leading-snug text-neo-muted line-clamp-2">{person.role}</span>
        {preview && layout === "tile" && (
          <span className="mt-2 text-sm leading-relaxed text-neo-fg/80 line-clamp-3">{preview}</span>
        )}
        {layout === "tile" && (
          <span className="mt-auto inline-flex min-h-11 items-center gap-1 pt-2 text-sm font-semibold text-neo-accent-deep">
            View profile <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </span>
      {layout === "row" && <ChevronRight className="h-5 w-5 shrink-0 text-neo-muted" aria-hidden="true" />}
    </button>
  );

  return (
    <BottomSheet trigger={trigger} title={person.name} subtitle={person.role}>
      <div className="flex flex-col gap-5">
        <div className="mx-auto w-40 overflow-hidden rounded-neo-card neo-inset p-1.5">
          <img src={person.photo} alt={person.name} loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-neo-btn object-cover object-top" />
        </div>
        {person.expertise && person.expertise !== person.bio && (
          <p className="text-sm font-semibold text-neo-fg">{person.expertise}</p>
        )}
        {person.bio && <p className="text-base leading-relaxed text-neo-fg/85 whitespace-pre-line">{person.bio}</p>}
        {(person.linkedin || person.link) && (
          <div className="flex flex-wrap gap-3">
            {person.linkedin && (
              <a
                href={person.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-neo-btn neo-surface-sm px-4 text-sm font-semibold text-neo-fg active:neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
              </a>
            )}
            {person.link && (
              <a
                href={person.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-neo-btn neo-surface-sm px-4 text-sm font-semibold text-neo-fg active:neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> More
              </a>
            )}
          </div>
        )}
      </div>
    </BottomSheet>
  );
};

export default PersonCard;
