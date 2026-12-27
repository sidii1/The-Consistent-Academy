import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import { lookUpCompany } from "@/lib/companies";
import { cn } from "@/lib/utils";

interface CompanyFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "list"> {
  value: string;
  onChange: (value: string) => void;
}

/** Letters before anything is suggested; the server asks for as many. */
const MIN_LETTERS = 3;

/**
 * Text field that offers the companies already known while typing, so colleagues end up with the same
 * name. A company that is not known yet is simply typed in.
 */
export const CompanyField = ({ value, onChange, className, ...props }: CompanyFieldProps) => {
  const listId = useId();
  const [names, setNames] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  /** Set by typing, so a filled-in value or a choice does not open the list. */
  const typing = useRef(false);

  useEffect(() => {
    if (!typing.current) return;
    setActive(-1);
    if (value.trim().length < MIN_LETTERS) {
      setNames([]);
      return;
    }
    const stop = new AbortController();
    const timer = setTimeout(() => {
      lookUpCompany(value, stop.signal)
        .then(({ names }) => setNames(names))
        .catch((err) => {
          if (stop.signal.aborted) return;
          console.warn("Could not load company names:", err);
          setNames([]);
        });
    }, 150);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [value]);

  const nothingToAdd = names.length === 0 || (names.length === 1 && names[0] === value);
  const shown = open && !nothingToAdd;

  const choose = (name: string) => {
    typing.current = false;
    onChange(name);
    setNames([]);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !nothingToAdd) {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (shown ? (i + step + names.length + (i < 0 && step < 0 ? 1 : 0)) % names.length : step > 0 ? 0 : names.length - 1));
    } else if (e.key === "Enter" && shown && active >= 0) {
      e.preventDefault();
      choose(names[active]);
    } else if (e.key === "Escape" && shown) {
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        placeholder="Start typing your company's name"
        // The browser's own suggestions would cover ours and bring old spellings back.
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={shown ? listId : undefined}
        aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
        value={value}
        onChange={(e) => {
          typing.current = true;
          setOpen(true);
          onChange(e.target.value);
        }}
        onKeyDown={onKeyDown}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        maxLength={120}
        className={cn(className, !nothingToAdd && "pr-11")}
        {...props}
      />
      {!nothingToAdd && (
        <ChevronDown
          aria-hidden="true"
          className={cn("pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neo-accent-mid transition-transform duration-200", shown && "rotate-180")}
        />
      )}
      {shown && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Companies"
          className="absolute inset-x-0 top-full z-30 mt-2 rounded-neo-btn p-1.5 neo-surface !shadow-[0_12px_28px_rgb(61_72_82/0.28),inset_1px_1px_0_rgb(255_255_255/0.7)]"
        >
          {names.map((name, i) => (
            <li
              key={name}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // Keeps the focus in the field, so the list is still there when the click arrives.
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(name)}
              onPointerMove={() => setActive(i)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center rounded-neo-inner px-3.5 py-1.5 text-base font-medium leading-snug [overflow-wrap:anywhere]",
                i === active ? "text-primary-dark neo-inset-sm" : "text-neo-fg",
              )}
            >
              {name}
            </li>
          ))}
        </ul>
      )}
      <span role="status" className="sr-only">
        {shown && `${names.length} ${names.length === 1 ? "company" : "companies"} found. Use the arrow keys to choose.`}
      </span>
    </div>
  );
};
