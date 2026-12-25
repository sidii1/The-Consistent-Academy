import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { CourseModule } from "@/types/course";

/** "Module 3: Writing Mastery" → "Writing Mastery"; the number is shown in the step marker. */
const cleanTitle = (t: string) => t.replace(/^Module\s+\d+\s*[:.-]\s*/i, "");

const Topics = ({ topics, cols }: { topics: string[]; cols?: boolean }) => (
  <ul className={cols ? "grid gap-x-6 gap-y-1.5 sm:grid-cols-2" : "space-y-1.5"}>
    {topics.map((t) => (
      <li key={t} className="flex items-start gap-2 text-sm text-neo-muted leading-snug">
        <span aria-hidden="true" className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-neo-accent-soft" />
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

/** Phones: one module open at a time keeps the page short. md+: an always-open numbered timeline. */
export const CourseModules = ({ modules }: { modules: CourseModule[] }) => (
  <>
    <Accordion type="single" collapsible className="md:hidden neo-surface rounded-3xl px-4 py-1 divide-y divide-neo-fg/10">
      {modules.map((m, i) => (
        <AccordionItem key={m.title} value={`module-${i}`} className="border-b-0">
          <AccordionTrigger className="min-h-12 gap-2 rounded-neo-inner py-2.5 text-left hover:no-underline focus-visible:outline-none focus-visible:shadow-neo-focus">
            <span className="flex min-w-0 flex-1 items-baseline gap-2.5">
              <span className="w-5 shrink-0 text-sm font-bold tabular-nums text-neo-accent-deep">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
                <span className="min-w-0 text-[0.95rem] font-semibold text-neo-fg leading-snug">{cleanTitle(m.title)}</span>
                {m.duration && <span className="shrink-0 text-[0.8125rem] font-medium text-neo-muted">{m.duration}</span>}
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

    <ol className="hidden md:block relative">
      {/* The rail runs behind the step markers. */}
      <span aria-hidden="true" className="absolute left-5 top-5 bottom-5 w-0.5 -translate-x-1/2 rounded-full bg-neo-accent-soft/40" />
      {modules.map((m, i) => (
        <li key={m.title} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 pb-4 last:pb-0">
          <span
            aria-hidden="true"
            className="relative z-10 grid h-10 w-10 place-items-center rounded-full neo-surface-sm text-sm font-bold tabular-nums text-neo-accent-deep"
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="neo-surface-sm rounded-neo-btn px-5 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="text-lg font-semibold text-neo-fg leading-snug">
                <span className="sr-only">Module {i + 1}: </span>
                {cleanTitle(m.title)}
              </h3>
              {m.duration && (
                <span className="neo-inset-sm rounded-full px-2.5 py-0.5 text-xs font-semibold text-primary-dark">{m.duration}</span>
              )}
            </div>
            {m.summary && <p className="mt-1 text-sm text-neo-fg/80 leading-relaxed">{m.summary}</p>}
            <div className="mt-3">
              <Topics topics={m.topics} cols={m.topics.length > 3} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  </>
);

export default CourseModules;
