import { cn } from "@/lib/utils";

/** One titled paragraph of a profile. */
export interface AboutSection {
  title: string;
  text: string;
}

interface ProfileAboutProps {
  about?: AboutSection[];
  /** Short credentials, taken from the bio. */
  facts?: string[];
  /** One- to three-word topics, taken from the bio. */
  interests?: string[];
  className?: string;
}

/**
 * The body of a profile: what can be read at a glance first (credentials, interests), then
 * the bio in short titled paragraphs. Shared by the phone sheet, the desktop dialog and the
 * Board of Visionaries panel, so a bio never shows up as one block of text.
 */
export const ProfileAbout = ({ about = [], facts = [], interests = [], className }: ProfileAboutProps) => (
  <div className={cn("space-y-4", className)}>
    {facts.length > 0 && (
      <ul className="space-y-1.5 rounded-neo-btn neo-inset-sm px-4 py-3 text-sm font-medium leading-snug text-neo-fg">
        {facts.map((f) => (
          <li key={f} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-neo-accent" />
            {f}
          </li>
        ))}
      </ul>
    )}
    {interests.length > 0 && (
      <ul aria-label="Interests" className="flex flex-wrap gap-1.5">
        {interests.map((i) => (
          <li key={i} className="rounded-full bg-primary/10 px-2.5 py-1 text-[0.8125rem] font-medium leading-none text-primary-dark">
            {i}
          </li>
        ))}
      </ul>
    )}
    {about.map((s) => (
      <section key={s.title}>
        <h4 className="text-sm font-bold text-primary-dark">{s.title}</h4>
        <p className="mt-0.5 max-w-prose text-[0.95rem] leading-relaxed text-neo-fg/90">{s.text}</p>
      </section>
    ))}
  </div>
);

export default ProfileAbout;
