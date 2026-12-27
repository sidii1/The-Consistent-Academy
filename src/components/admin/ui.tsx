/** Building blocks of the admin panel. Colours and depth come from .admin-scope in index.css. */
import { useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { RefreshCw, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Text fields and selects. 16px on phones, so iOS does not zoom in. */
export const INPUT =
  "w-full min-h-10 max-md:min-h-11 px-3.5 py-2 rounded-neo-inner bg-neo-base neo-inset-sm text-[0.9375rem] max-md:text-base text-neo-fg placeholder:text-neo-muted/80 outline-none focus-visible:shadow-neo-focus transition-shadow duration-200 disabled:opacity-60";

const BUTTON = {
  primary: "bg-primary-dark text-white shadow-[2px_3px_8px_rgb(91_33_182/0.35),inset_1px_1px_0_rgb(255_255_255/0.25)] hover:bg-[#4C1D95]",
  secondary: "neo-surface-sm text-neo-accent-deep hover:text-primary-dark active:shadow-neo-inset-sm",
  quiet: "text-neo-muted hover:bg-white/50 hover:text-neo-fg",
  danger: "neo-surface-sm text-red-700 hover:text-red-800 active:shadow-neo-inset-sm",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof BUTTON;
  /** Square button for a single icon; give it an aria-label. */
  icon?: boolean;
}

const buttonClass = ({ variant = "secondary", icon }: Pick<ButtonProps, "variant" | "icon">) =>
  cn(
    "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-neo-inner text-sm font-semibold outline-none max-md:min-h-11 [&>svg]:shrink-0",
    "transition-[color,background-color,box-shadow] duration-200 focus-visible:shadow-neo-focus disabled:cursor-not-allowed disabled:opacity-50",
    icon ? "w-10 max-md:w-11" : "px-4",
    BUTTON[variant],
  );

export const Button = ({ variant, icon, className, type = "button", ...props }: ButtonProps) => (
  <button type={type} className={cn(buttonClass({ variant, icon }), className)} {...props} />
);

/** A link that looks like a button. */
export const ButtonLink = ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => (
  <a
    href={href}
    {...(/^https?:/.test(href) && { target: "_blank", rel: "noopener noreferrer" })}
    className={cn(buttonClass({}), className)}
  >
    {children}
  </a>
);

/** One section of the panel: its title, what can be done with it, and the content. */
export const Panel = ({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) => (
  <section>
    <header className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold leading-tight text-tone-ink md:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 max-w-[44rem] text-[0.9375rem] leading-snug text-neo-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 max-md:w-full max-md:[&>button:not([aria-label])]:flex-1">{actions}</div>}
    </header>
    {children}
  </section>
);

export const Sheet = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("rounded-neo-btn p-5 neo-surface max-md:p-4", className)}>{children}</div>
);

/** Row of search and filters above a list. */
export const Filters = ({ children }: { children: ReactNode }) => (
  <div className="mb-4 flex flex-wrap items-center gap-2.5 [&>select]:w-auto max-md:[&>select]:flex-1">{children}</div>
);

export const SearchField = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) => (
  <div className="relative min-w-[14rem] flex-1 max-md:w-full max-md:flex-none">
    <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neo-muted" />
    <input
      type="search"
      aria-label={placeholder}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(INPUT, "pl-10")}
    />
  </div>
);

/** A few exclusive choices in one well. */
export const Segmented = <T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}) => {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex gap-1 rounded-neo-inner p-1 neo-inset-sm max-md:w-full", className)}>
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "flex min-h-8 cursor-pointer items-center justify-center px-4 text-sm font-semibold transition-[color,box-shadow] duration-200 focus-within:shadow-neo-focus max-md:min-h-10 max-md:flex-1 max-md:px-2 [border-radius:8px]",
            value === o.value ? "text-primary-dark neo-surface-sm" : "text-neo-muted hover:text-neo-fg",
          )}
        >
          <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </div>
  );
};

const TONE = {
  good: "text-neo-success-deep",
  waiting: "text-tone-price",
  bad: "text-red-700",
  info: "text-tone-learn",
  muted: "text-neo-muted",
};
export type Tone = keyof typeof TONE;

/** A status word with a dot. Colour is never the only cue: the word says it too. */
export const Status = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold", TONE[tone])}>
    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
    {children}
  </span>
);

/** Number tiles above a list. */
export const Figures = ({ items }: { items: { label: string; value: ReactNode; tone?: string }[] }) => (
  <dl className="mb-4 flex flex-wrap gap-x-10 gap-y-2 rounded-neo-btn px-5 py-3.5 neo-inset-sm max-md:justify-between max-md:gap-x-3 max-md:px-4 max-md:py-3">
    {items.map(({ label, value, tone }) => (
      <div key={label}>
        <dt className="text-sm text-neo-muted max-md:text-[0.8125rem]">{label}</dt>
        <dd className={cn("text-xl max-md:text-lg font-bold tabular-nums text-tone-ink", tone)}>{value}</dd>
      </div>
    ))}
  </dl>
);

export const Loading = ({ children = "Loading…" }: { children?: ReactNode }) => (
  <p role="status" className="flex items-center justify-center gap-2.5 rounded-neo-btn px-4 py-12 text-neo-muted neo-inset-sm">
    <RefreshCw size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> {children}
  </p>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-neo-btn px-4 py-12 text-center text-neo-muted neo-inset-sm">{children}</p>
);

export const LoadError = ({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) => (
  <div role="alert" className="flex flex-col items-center gap-3 rounded-neo-btn px-4 py-10 text-center text-red-700 neo-inset-sm">
    {children}
    {onRetry && <Button onClick={onRetry}>Try again</Button>}
  </div>
);

export interface Column<T> {
  label: string;
  cell: (row: T) => ReactNode;
  /** Left out on phones, where a row shows its first column as a title and the rest under it. */
  wideOnly?: boolean;
  align?: "right";
}

const PAGE = 50;

/** A table on wide screens and a list of rows on phones. Each row opens its details. */
export const DataTable = <T,>({
  rows,
  columns,
  rowKey,
  onOpen,
  shown,
  onShowMore,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  onOpen: (row: T) => void;
  shown: number;
  onShowMore: () => void;
}) => (
  <div className="rounded-neo-btn neo-surface">
    <table className="w-full text-left text-[0.9375rem] max-md:block">
      <thead className="max-md:sr-only">
        <tr className="border-b border-[var(--admin-line)] text-sm text-neo-muted">
          {columns.map((c) => (
            <th key={c.label} scope="col" className={cn("px-4 py-3 font-medium first:pl-5 last:pr-5", c.align === "right" && "text-right")}>
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-[var(--admin-line)] max-md:block">
        {rows.slice(0, shown).map((row) => (
          <tr
            key={rowKey(row)}
            onClick={() => onOpen(row)}
            className="cursor-pointer align-top transition-colors duration-150 hover:bg-white/45 max-md:block max-md:px-4 max-md:py-3"
          >
            {columns.map((c, i) => (
              <td
                key={c.label}
                className={cn(
                  "px-4 py-3 [overflow-wrap:anywhere] first:pl-5 last:pr-5 max-md:!p-0 max-md:text-sm",
                  // Phones: the name on its own line, the short facts side by side under it.
                  i === 0 ? "max-md:block" : "max-md:mr-3.5 max-md:inline-block",
                  c.align === "right" && "md:text-right",
                  c.wideOnly && "max-md:hidden",
                )}
              >
                {i === 0 ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpen(row);
                    }}
                    className="rounded text-left font-semibold [overflow-wrap:anywhere] text-tone-ink outline-none hover:text-primary-dark focus-visible:shadow-neo-focus max-md:min-h-8 max-md:text-base"
                  >
                    {c.cell(row)}
                  </button>
                ) : (
                  c.cell(row)
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {rows.length > shown && (
      <div className="flex justify-center border-t border-[var(--admin-line)] p-3">
        <Button onClick={onShowMore}>
          Show {Math.min(PAGE, rows.length - shown)} more of {rows.length - shown}
        </Button>
      </div>
    )}
  </div>
);
DataTable.PAGE = PAGE;

/** Dialog in the admin colours. */
export const DetailDialog = ({
  title,
  subtitle,
  onClose,
  actions,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  actions?: ReactNode;
  children: ReactNode;
}) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="admin-scope flex max-h-[88dvh] max-w-2xl flex-col gap-0 rounded-xl p-0 !shadow-[0_24px_60px_rgba(26,31,46,0.45)] max-md:p-0">
      <div className="px-6 pb-3 pt-6 pr-16 max-md:px-5">
        <DialogTitle className="text-xl font-bold leading-tight text-tone-ink">{title}</DialogTitle>
        <DialogDescription className={cn("mt-1 text-sm text-neo-muted", !subtitle && "sr-only")}>{subtitle ?? "Details"}</DialogDescription>
      </div>
      <div data-lenis-prevent className="min-h-0 overflow-y-auto overscroll-contain px-6 pb-5 max-md:px-5">
        {children}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5 border-t border-[var(--admin-line)] px-6 py-4 max-md:px-5">{actions}</div>}
    </DialogContent>
  </Dialog>
);

/** Label and value pairs. Entries without a value are left out. */
export const Facts = ({ items }: { items: { label: string; value: ReactNode }[] }) => (
  <dl className="divide-y divide-[var(--admin-line)]">
    {items
      .filter(({ value }) => value !== undefined && value !== null && value !== "" && value !== false)
      .map(({ label, value }) => (
        <div key={label} className="grid grid-cols-[9.5rem_1fr] gap-4 py-2.5 max-md:block">
          <dt className="text-sm text-neo-muted">{label}</dt>
          <dd className="min-w-0 whitespace-pre-line break-words text-[0.9375rem] text-neo-fg">{value}</dd>
        </div>
      ))}
  </dl>
);

