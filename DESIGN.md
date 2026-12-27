# Design System: The Consistent Academy

Short rules. Every token and recipe: [docs/DESIGN_REFERENCE.md](docs/DESIGN_REFERENCE.md).

## Colors

- Main site: `neo-base` clay surface, `neo-fg` / `neo-muted` text, violet brand. Small accent text is `primary-dark`.
- CC Club (`/club`): dark clay, only `.cc-*` classes and `--cc-*` tokens. Status colours go on text and icons, never fills.
- Text roles, one colour per kind of fact: `tone-ink` titles, `tone-when` time and place, `tone-price` money, `tone-who` people, `tone-learn` skills and outcomes.
- Admin (`/admin`): the same clay in lavender with a deep violet rail (`.admin-scope`, `.admin-rail`), tighter corners, tables instead of cards. Use the primitives in `src/components/admin/ui.tsx`. No emojis. Never start a class or id with `ad-`: ad blockers hide it.
- Vermilion is for the SneakyPandas credit only.

## Typography

Erica One for the hero name, Fredoka for everything else. Section headings use `AnimatedHeading`.

## Elevation & Depth

Shadows define shape, not borders. Separate cards and pressed wells, not one panel cut up by lines; photos sit in a raised frame. Raised `neo-surface`, carved `neo-inset`, focus `shadow-neo-focus`.

## Motion

- Cards flit in from beyond the sides of the screen, each on its own path, and settle without a bounce (`SectionWrapper` and `ClayMain` do it for everything inside). A heading's `.text-gradient` word fills with ink (`AnimatedHeading`). Both live in `src/lib/clayMotion.ts`.
- Pages change with a soft sweep while the header stays (`src/lib/pageMove.ts`).
- Never use a generic fade-up, a scale-in or a pop.

## Components

- `NeumorphicButton`, `NeumorphicCard`, `SectionWrapper` in `src/components/ui/`; phone patterns in `src/components/mobile/`.
- Text fields: `rounded-neo-btn bg-neo-base neo-inset text-neo-fg placeholder:text-neo-placeholder focus-visible:shadow-neo-focus`.
- Club: `.cc-card`, `.cc-well`, `.cc-input`, `.cc-btn-action`, `.cc-chip`.

## Desktop

- One 1248px grid shared with the navbar, left-aligned, two or three columns, nothing important behind hover. Never draw a photo wider than its file width / 1.5. Details in [docs/DESIGN_REFERENCE.md](docs/DESIGN_REFERENCE.md#desktop-md-and-up-designed-at-1440).

## Phones

- Dense and scannable: one 56px top bar, 26px headings, `py-9` sections, 16px card padding. Rows in one card, not a card per item. Details in [docs/DESIGN_REFERENCE.md](docs/DESIGN_REFERENCE.md#phones-below-md).

## Do's and Don'ts

- Do keep 44px touch targets and WCAG AA contrast.
- Don't change the fonts, clay surfaces or violet.
