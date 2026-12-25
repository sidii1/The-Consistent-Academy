# Design System: The Consistent Academy

Short rules. Every token and recipe: [docs/DESIGN_REFERENCE.md](docs/DESIGN_REFERENCE.md).

## Colors

- Main site: `neo-base` clay surface, `neo-fg` / `neo-muted` text, violet brand. Small accent text is `primary-dark`.
- CC Club (`/club`): dark clay, only `.cc-*` classes and `--cc-*` tokens. Status colours go on text and icons, never fills.
- Vermilion is for the SneakyPandas credit only.

## Typography

Erica One for the hero name, Fredoka for everything else. Section headings use `AnimatedHeading`.

## Elevation & Depth

Shadows define shape, not borders. Raised `neo-surface`, carved `neo-inset`, focus `shadow-neo-focus`.

## Components

- `NeumorphicButton`, `NeumorphicCard`, `SectionWrapper` in `src/components/ui/`; phone patterns in `src/components/mobile/`.
- Text fields: `rounded-neo-btn bg-neo-base neo-inset text-neo-fg placeholder:text-neo-placeholder focus-visible:shadow-neo-focus`.
- Club: `.cc-card`, `.cc-well`, `.cc-input`, `.cc-btn-action`, `.cc-chip`.

## Phones

- Dense and scannable: one 56px top bar, 26px headings, `py-9` sections, 16px card padding. Rows in one card, not a card per item. Details in [docs/DESIGN_REFERENCE.md](docs/DESIGN_REFERENCE.md#phones-below-md).

## Do's and Don'ts

- Do keep 44px touch targets and WCAG AA contrast.
- Don't change the fonts, clay surfaces or violet.
