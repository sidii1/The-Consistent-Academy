import { Clock, Layers, Wifi } from "lucide-react";

interface CourseStatChipsProps {
  duration: string;
  modules?: number;
  online?: boolean;
}

/** Small inset chips under the course title. */
export const CourseStatChips = ({ duration, modules, online }: CourseStatChipsProps) => (
  <ul className="flex flex-wrap items-center gap-2.5 max-md:gap-2 text-sm" aria-label="Course facts">
    <li className="neo-inset-sm rounded-full inline-flex items-center gap-1.5 px-3 py-1 max-md:text-[0.8125rem] font-semibold text-primary-dark">
      <Clock size={14} aria-hidden="true" /> {duration}
    </li>
    {modules ? (
      <li className="neo-inset-sm rounded-full inline-flex items-center gap-1.5 px-3 py-1 max-md:text-[0.8125rem] font-semibold text-primary-dark">
        <Layers size={14} aria-hidden="true" /> {modules} Modules
      </li>
    ) : null}
    {online && (
      <li className="neo-inset-sm rounded-full inline-flex items-center gap-1.5 px-3 py-1 max-md:text-[0.8125rem] font-semibold text-primary-dark">
        <Wifi size={14} aria-hidden="true" /> Online
      </li>
    )}
  </ul>
);

export default CourseStatChips;
