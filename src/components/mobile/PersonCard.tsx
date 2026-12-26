import { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronRight, Linkedin, ExternalLink, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfileAbout, type AboutSection } from "@/components/team/ProfileAbout";
import { BottomSheet } from "./BottomSheet";

export interface Person {
  name: string;
  /** Job title / designation line. */
  role: string;
  photo: string;
  /** Full bio as plain text; tiles show its opening as a preview. */
  bio?: string;
  /** The same bio in titled paragraphs, with its key points; shown in the full profile. */
  about?: AboutSection[];
  facts?: string[];
  interests?: string[];
  expertise?: string;
  linkedin?: string | null;
  link?: string | null;
}

interface PersonCardProps {
  person: Person;
  /** "row": photo left, used in lists. "tile": photo on top, used in rails and grids. */
  layout?: "row" | "tile";
  /**
   * Where the full profile opens. "sheet" (default): bottom sheet, for phones.
   * "dialog": centred two-column dialog, for tablet / desktop grids.
   */
  presentation?: "sheet" | "dialog";
  className?: string;
}

const linkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-neo-btn neo-surface-sm px-4 text-sm font-semibold text-neo-fg active:neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus";

const ProfileLinks = ({ person }: { person: Person }) =>
  person.linkedin || person.link ? (
    <div className="flex flex-wrap gap-3">
      {person.linkedin && (
        <a href={person.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
        </a>
      )}
      {person.link && (
        <a href={person.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> More
        </a>
      )}
    </div>
  ) : null;

const hasExpertise = (p: Person) => !!p.expertise && p.expertise !== p.bio;

/**
 * Centred profile dialog for wider screens: portrait on the left, full bio on
 * the right. Radix traps focus, closes on Escape / outside click and returns
 * focus to the trigger.
 */
const ProfileDialog = ({ trigger, person }: { trigger: ReactNode; person: Person }) => (
  <Dialog.Root>
    <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-neo-fg/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
      <Dialog.Content
        data-lenis-prevent
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2",
          // Dark drop shadow only: the neumorphic white highlight read as a glow on the dimmed overlay.
          "max-h-[88dvh] overflow-y-auto overscroll-contain rounded-neo-card bg-neo-base text-neo-fg shadow-[0_24px_60px_rgba(26,31,46,0.35)] outline-none",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-200",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-150",
          "motion-reduce:animate-none",
        )}
      >
        <div className="grid gap-8 p-8 sm:grid-cols-[13rem_1fr]">
          <div className="mx-auto w-44 self-start neo-frame neo-inset sm:w-full">
            <img
              src={person.photo}
              alt={person.name}
              decoding="async"
              className="aspect-[4/5] w-full object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <div className="pr-12">
              <Dialog.Title className="font-display text-2xl font-bold leading-tight text-neo-fg">{person.name}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm font-medium text-neo-accent-deep">{person.role}</Dialog.Description>
            </div>
            {hasExpertise(person) && (
              <p className="mt-4 inline-block rounded-neo-inner neo-inset-sm px-3 py-1.5 text-sm font-semibold text-neo-fg">
                {person.expertise}
              </p>
            )}
            <ProfileAbout className="mt-5" about={person.about} facts={person.facts} interests={person.interests} />
            <div className="mt-5 empty:hidden">
              <ProfileLinks person={person} />
            </div>
          </div>
        </div>
        <Dialog.Close
          className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full neo-surface-sm text-neo-fg transition-shadow duration-150 hover:shadow-neo-flat active:neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus motion-reduce:transition-none"
          aria-label="Close"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

/**
 * Compact profile card. The whole card is one button that opens the full
 * profile (bottom sheet on phones, dialog on wider screens), so the page stays
 * short and every bio is one tap or keypress away.
 */
export const PersonCard = ({ person, layout = "row", presentation = "sheet", className }: PersonCardProps) => {
  const preview = person.bio ?? person.expertise ?? "";
  const isDialog = presentation === "dialog";

  const trigger = (
    <button
      type="button"
      aria-haspopup="dialog"
      className={cn(
        "group w-full text-left rounded-neo-card max-md:rounded-xl neo-surface transition-shadow duration-150 active:neo-inset-sm",
        "focus-visible:outline-none focus-visible:shadow-neo-focus motion-reduce:transition-none",
        isDialog && "hover:shadow-neo-lifted",
        layout === "row" ? "flex items-center gap-3 p-2.5 pr-4" : "flex h-full flex-col p-3",
        className,
      )}
    >
      <span
        className={cn(
          // Concentric with the card: 32px radius - 12px padding (phones: 24px - 10px).
          "block shrink-0 neo-frame [--frame-r:20px] max-md:[--frame-r:14px] max-md:[--frame-pad:3px] [--frame-pad:4px] neo-inset-sm",
          layout === "row" ? (isDialog ? "h-24 w-24" : "h-16 w-16") : isDialog ? "aspect-[5/4] w-full" : "aspect-square w-full",
        )}
      >
        <img
          src={person.photo}
          alt=""
          loading="lazy"
          decoding="async"
          className={cn("h-full w-full object-cover", isDialog ? "object-[50%_40%]" : "object-top")}
        />
      </span>
      <span className={cn("min-w-0 flex-1", layout === "tile" && "mt-3 flex flex-col px-1")}>
        <span className="block font-display text-base font-bold leading-snug text-tone-ink">{person.name}</span>
        <span className="mt-0.5 text-xs md:text-sm font-medium leading-snug text-neo-muted line-clamp-2 md:line-clamp-3">
          {isDialog && person.expertise ? person.expertise : person.role}
        </span>
        {preview && layout === "tile" && (
          <span aria-hidden="true" className="mt-2 text-sm leading-relaxed text-neo-fg/80 line-clamp-3">{preview}</span>
        )}
        {layout === "tile" && (
          <span className="mt-auto inline-flex min-h-11 items-center gap-1 pt-2 text-sm font-semibold text-neo-accent-deep">
            View profile{" "}
            <ChevronRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </span>
        )}
      </span>
      {layout === "row" && <span className="sr-only">View profile</span>}
      {layout === "row" && <ChevronRight className="h-5 w-5 shrink-0 text-neo-muted" aria-hidden="true" />}
    </button>
  );

  if (isDialog) return <ProfileDialog trigger={trigger} person={person} />;

  return (
    <BottomSheet
      trigger={trigger}
      title={person.name}
      subtitle={person.role}
      media={
        <img
          src={person.photo}
          alt=""
          decoding="async"
          className="h-20 w-20 shrink-0 rounded-neo-btn object-cover object-top shadow-neo-flat-sm"
        />
      }
    >
      <div className="flex flex-col gap-4">
        {hasExpertise(person) && <p className="text-sm font-semibold text-neo-fg">{person.expertise}</p>}
        <ProfileAbout about={person.about} facts={person.facts} interests={person.interests} />
        <ProfileLinks person={person} />
      </div>
    </BottomSheet>
  );
};

export default PersonCard;
