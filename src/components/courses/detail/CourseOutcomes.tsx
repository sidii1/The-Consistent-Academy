import { Check } from "lucide-react";

interface CourseOutcomesProps {
  /** Plain outcomes, or kids' "Heading: detail" features (split into a bold heading + text). */
  items: string[];
}

const split = (s: string) => {
  const i = s.indexOf(": ");
  return i > 0 ? { head: s.slice(0, i), body: s.slice(i + 2) } : { head: undefined, body: s };
};

/** "What you'll learn": one inset well, two columns from sm up, a check mark leading each item. */
export const CourseOutcomes = ({ items }: CourseOutcomesProps) => (
  <ul className="neo-inset rounded-neo-card p-4 md:p-6 grid gap-x-8 gap-y-2.5 md:gap-y-4 sm:grid-cols-2 max-md:rounded-3xl max-md:text-[0.95rem]">
    {items.map((item) => {
      const { head, body } = split(item);
      return (
        <li key={item} className="flex items-start gap-3 max-md:gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full md:neo-surface-sm text-neo-accent max-md:h-4 max-md:w-4"
          >
            <Check size={14} strokeWidth={3} />
          </span>
          <span className="min-w-0 leading-snug">
            {head && <span className="block font-semibold text-neo-fg">{head}</span>}
            <span className={head ? "mt-0.5 block text-sm text-neo-muted leading-relaxed max-md:leading-normal" : "text-neo-fg"}>{body}</span>
          </span>
        </li>
      );
    })}
  </ul>
);

export default CourseOutcomes;
