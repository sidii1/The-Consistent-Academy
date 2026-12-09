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
  <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("mt-8 md:mt-10 scroll-mt-40 md:scroll-mt-28", className)}>
    <h2 id={id ? `${id}-title` : undefined} className="text-xl md:text-2xl font-bold text-neo-fg">
      {title}
    </h2>
    {intro && <p className="mt-1 text-neo-muted">{intro}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

export default DetailSection;
