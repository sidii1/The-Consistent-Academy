interface BookLink {
  label: string;
  url: string;
}

interface BookCardProps {
  title: string;
  description: string;
  imagePath: string;
  links: BookLink[];
}

/** Cover, blurb and shop links on one flat card: nothing to flip, nothing hidden behind hover. */
export const BookCard = ({ title, description, imagePath, links }: BookCardProps) => (
  <article className="flex h-full flex-col rounded-xl neo-surface p-4 md:p-5">
    <div className="flex gap-4 md:gap-5">
      <img
        src={imagePath}
        alt={`Cover of ${title}`}
        loading="lazy"
        decoding="async"
        className="aspect-[3/4] w-[84px] md:w-[124px] shrink-0 self-start rounded-[8px] object-cover shadow-neo-flat-sm"
      />
      <div className="min-w-0">
        <h3 className="text-base md:text-lg font-bold leading-snug text-tone-ink">{title}</h3>
        <p className="mt-1 text-sm md:text-[0.95rem] leading-snug md:leading-normal text-neo-muted">{description}</p>
      </div>
    </div>
    <p className="mt-auto pt-3 -mb-1 text-[0.8125rem] md:text-sm font-medium text-neo-muted">Available on</p>
    <ul className="-mb-2 flex flex-wrap gap-x-3.5 md:gap-x-5">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label}: ${title} (opens in a new tab)`}
            className="flex min-h-11 items-center rounded-neo-inner text-[0.8125rem] md:text-[0.95rem] font-semibold text-primary-dark underline decoration-primary/40 underline-offset-4 focus-visible:outline-none focus-visible:shadow-neo-focus"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  </article>
);
