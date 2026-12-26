import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DetailSectionProps {
  id?: string;
  title: string;
  /** Optional short line under the heading. */
  intro?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** One titled block of the course page. Spacing between blocks lives here. */
export const DetailSection = ({ id, title, intro, className, children }: DetailSectionProps) => (
  <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("mt-7 md:mt-12 scroll-mt-16 md:scroll-mt-28", className)}>
    <h2 id={id ? `${id}-title` : undefined} className="text-xl md:text-[1.75rem] md:leading-tight font-bold text-tone-ink">
      {title}
    </h2>
    {intro && <p className="mt-1 text-neo-muted max-md:mt-0 max-md:text-sm">{intro}</p>}
    <div className="mt-4 max-md:mt-2.5">{children}</div>
  </section>
);

export default DetailSection;
