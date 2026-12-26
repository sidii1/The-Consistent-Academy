import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import type { CourseModule } from "@/types/course";

/** "Module 3: Writing Mastery" → "Writing Mastery"; the number is shown in the step marker. */
const cleanTitle = (t: string) => t.replace(/^Module\s+\d+\s*[:.-]\s*/i, "");

const Topics = ({ topics, cols }: { topics: string[]; cols?: boolean }) => (
  <ul className={cols ? "grid gap-x-6 gap-y-1.5 sm:grid-cols-2" : "space-y-1.5"}>
    {topics.map((t) => (
      <li key={t} className="flex items-start gap-2 text-sm text-neo-muted leading-snug">
        <span aria-hidden="true" className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-tone-learn/50" />
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

/** Phones: one module open at a time keeps the page short. md+: every module open on its own raised card, two across. */
export const CourseModules = ({ modules }: { modules: CourseModule[] }) => (
  <>
    <Accordion type="single" collapsible className="md:hidden neo-surface rounded-3xl px-4 py-1 divide-y divide-neo-fg/10">
      {modules.map((m, i) => (
        <AccordionItem key={m.title} value={`module-${i}`} className="border-b-0">
          <AccordionTrigger className="min-h-12 gap-2 rounded-neo-inner py-2.5 text-left hover:no-underline focus-visible:outline-none focus-visible:shadow-neo-focus">
            <span className="flex min-w-0 flex-1 items-baseline gap-2.5">
              <span className="w-5 shrink-0 text-sm font-bold tabular-nums text-neo-accent-deep">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
                <span className="min-w-0 text-[0.95rem] font-semibold text-tone-ink leading-snug">{cleanTitle(m.title)}</span>
                {m.duration && <span className="shrink-0 text-[0.8125rem] font-medium text-tone-when">{m.duration}</span>}
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="pb-3 pl-[1.875rem]">
            {m.summary && <p className="mb-2 text-sm text-neo-fg leading-relaxed">{m.summary}</p>}
            <Topics topics={m.topics} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>

    <ol className="hidden gap-5 md:grid md:grid-cols-2">
      {modules.map((m, i) => {
        // An odd last module takes the whole row, with its topics in two columns.
        const wide = i === modules.length - 1 && i % 2 === 0;
        return (
          <li
            key={m.title}
            className={cn("rounded-xl p-5 neo-surface", wide && "col-span-2")}
          >
            <div className="flex items-baseline gap-2.5">
              <span aria-hidden="true" className="text-lg font-bold tabular-nums text-neo-accent-deep">{i + 1}</span>
              <h3 className="min-w-0 flex-1 text-lg font-semibold leading-snug text-tone-ink">
                <span className="sr-only">Module {i + 1}: </span>
                {cleanTitle(m.title)}
              </h3>
              {m.duration && <span className="shrink-0 text-sm font-semibold text-tone-when">{m.duration}</span>}
            </div>
            {m.summary && <p className="mt-1.5 max-w-[42rem] text-sm leading-relaxed text-neo-fg/85">{m.summary}</p>}
            <div className="mt-3">
              <Topics topics={m.topics} cols={wide} />
            </div>
          </li>
        );
      })}
    </ol>
  </>
);

export default CourseModules;
