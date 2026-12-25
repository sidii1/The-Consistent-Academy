import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { useId, useState } from "react";
import { IS_TOUCH, PREFERS_REDUCED_MOTION, reveal } from "@/lib/device";

interface BookLink {
  label: string;
  url: string;
}

interface BookCardProps {
  title: string;
  description: string;
  imagePath: string;
  links: BookLink[];
  index: number;
}

const hoverFlips = () =>
  !IS_TOUCH && typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;

export const BookCard = ({ title, description, imagePath, links, index }: BookCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const backId = useId();
  // Phones / touch: an explicit toggle replaces hover. Desktop keeps the hover flip.
  const toggleClass = IS_TOUCH ? "" : "md:hidden";

  return (
    <motion.div
      className="relative h-auto md:h-[500px] perspective-1000"
      {...reveal({
        initial: { opacity: 0, y: 50 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6, delay: index * 0.2 },
      })}
      // Hover flips only where there is no toggle button (desktop, fine pointer, md+).
      onHoverStart={() => hoverFlips() && setIsFlipped(true)}
      onHoverEnd={() => hoverFlips() && setIsFlipped(false)}
    >
      <motion.div
        className="relative w-full h-full preserve-3d transition-transform duration-700 motion-reduce:transition-none"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={PREFERS_REDUCED_MOTION ? { duration: 0 } : undefined}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front Side - Book Cover (in flow below md so the card takes the cover's height) */}
        <div
          className="max-md:relative md:absolute md:inset-0 backface-hidden rounded-2xl overflow-hidden shadow-neo-flat"
          style={{ backfaceVisibility: "hidden" }}
          aria-hidden={isFlipped || undefined}
        >
          <div className="relative w-full h-full bg-gradient-to-br from-card via-background to-secondary/30 p-6">
            {/* Glowing border effect */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/20 via-accent/20 to-primary/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500" />
            
            <div className="relative h-full flex flex-col">
              {/* Book Image Container */}
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="relative w-full max-w-[280px] aspect-[3/4] rounded-lg overflow-hidden shadow-neu-lg transform transition-all duration-500 hover:scale-105 hover:shadow-neu-2xl">
                  <img
                    src={imagePath}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                  {/* Shine effect overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </div>
              </div>

              {/* Title */}
              <div className="text-center mt-4">
                <h3 className="text-xl font-bold text-foreground mb-2 leading-tight">
                  {title}
                </h3>
                {!IS_TOUCH && (
                  <p className="max-md:hidden text-sm text-primary/70 font-medium">Hover to explore</p>
                )}
                {/* Reserves room for the toggle button pinned to the card's foot */}
                <div className={`${toggleClass} h-[3.75rem]`} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {/* Back Side - Details & Links */}
        <div
          id={backId}
          className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden shadow-neo-flat"
          style={{ 
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)"
          }}
          aria-hidden={!isFlipped}
        >
          <div className={`relative w-full h-full bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6 flex flex-col overflow-y-auto ${IS_TOUCH ? "pb-[4.25rem]" : "max-md:pb-[4.25rem]"}`}>
            {/* Decorative corner accents */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t-2 border-l-2 border-primary/30 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-20 h-20 border-b-2 border-r-2 border-primary/30 rounded-br-2xl" />
            
            <div className="relative flex flex-col h-full">
              {/* Title */}
              <h3 className="text-xl md:text-2xl font-bold text-gradient mb-4 leading-tight">
                {title}
              </h3>

              {/* Description */}
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 max-md:mb-4 flex-shrink-0">
                {description}
              </p>

              {/* Links Section */}
              <div className="flex-1 flex flex-col justify-center">
                <p className="text-xs uppercase tracking-wider text-primary-dark font-semibold mb-3">
                  Available on:
                </p>
                <div className="space-y-3 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:space-y-0">
                  {links.map((link, j) => (
                    <motion.a
                      key={j}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isFlipped ? undefined : -1}
                      className="group/link min-h-11 flex items-center justify-between gap-1 p-3 max-md:px-2.5 max-md:py-2 rounded-lg bg-card/50 backdrop-blur-sm shadow-neu hover:shadow-neu-lg transition-all duration-300 hover:bg-card/80"
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="text-sm font-medium text-foreground group-hover/link:text-primary transition-colors">
                        {link.label}
                      </span>
                      <ExternalLink 
                        size={16} 
                        className="shrink-0 text-primary/60 group-hover/link:text-primary group-hover/link:scale-110 transition-all" 
                      />
                    </motion.a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* One flip toggle for touch / phones, pinned inside the card's foot (not rotated). */}
      <div className={`${toggleClass} absolute bottom-4 left-0 right-0 z-10 flex justify-center pointer-events-none`}>
        <button
          type="button"
          onClick={() => setIsFlipped((f) => !f)}
          aria-expanded={isFlipped}
          aria-controls={backId}
          className="pointer-events-auto inline-flex min-h-11 items-center rounded-neo-btn neo-surface-sm bg-neo-base px-5 text-sm font-semibold text-neo-accent-deep active:neo-inset-sm focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          {isFlipped ? "Show cover" : "Show details"}
        </button>
      </div>
    </motion.div>
  );
};

/**
 * Phones: cover, blurb and shop links on one flat card, so nothing has to be flipped
 * open and the section stays about a third of a screen tall.
 */
export const BookCardCompact = ({ title, description, imagePath, links }: Omit<BookCardProps, "index">) => (
  <article className="flex h-full flex-col rounded-xl neo-surface p-4">
    <div className="flex gap-4">
      <img
        src={imagePath}
        alt={`Cover of ${title}`}
        loading="lazy"
        decoding="async"
        className="aspect-[3/4] w-[84px] shrink-0 self-start rounded-[8px] object-cover shadow-neo-flat-sm"
      />
      <div className="min-w-0">
        <h3 className="text-base font-bold leading-snug text-neo-fg">{title}</h3>
        <p className="mt-1 text-sm leading-snug text-neo-muted">{description}</p>
      </div>
    </div>
    <p className="mt-auto pt-3 -mb-1 text-[0.8125rem] font-medium text-neo-muted">Available on</p>
    <ul className="-mb-2 flex flex-wrap gap-x-3.5">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label}: ${title} (opens in a new tab)`}
            className="flex min-h-11 items-center rounded-neo-inner text-[0.8125rem] font-semibold text-primary-dark underline decoration-primary/40 underline-offset-4 focus-visible:outline-none focus-visible:shadow-neo-focus"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  </article>
);
