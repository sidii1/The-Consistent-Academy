# The Consistent Academy — Design System Reference

> **Last Audited**: July 2026 — Full sweep of every file in /src, index.html, tailwind.config.ts, and src/index.css.
> **Last Updated**: November 2026 — Added the Blog page pattern (Part I) and **CC Club Dark Neumorphism v2.1** (Part II: shared card/well/input/action-button primitives, status-colour rules, focus + reduced-motion rules). The CC Club dashboards, tracker, meeting panel and Blog page were migrated onto these primitives.
> **Status**: Full reference. `DESIGN.md` at the repo root is the short version; values here are pulled from the live codebase.

---

## Design Philosophy

This design system is built on **Neumorphism (Soft UI)** — surfaces that appear physically extruded from or carved into a continuous material plane. There are no flat cards floating above a background. Everything is molded from the same material.

**Two isolated design worlds:**

1. **Light Mode — Cool-Clay Neumorphic** (`#E0E5EC` base surface): The main public-facing site.
2. **Dark Mode — CC Club Warm Clay** (`#252436` base surface): The CC Club portal, scoped entirely under `.cc-club-scope`.

---

## Part I — Main Site (Light Mode)

### Fonts

Loaded in `index.html` via Google Fonts (both declared with `display=block`):

```html
<link href="https://fonts.googleapis.com/css2?family=Erica+One&family=Fredoka:wght@100;200;300;400;500;600;700&display=block" rel="stylesheet" />
```

| Font | Weights | Where Used |
|---|---|---|
| **Erica One** | 400 (single weight) | Hero section massive display heading only — `"The Consistent Academy"` in `src/pages/Index.tsx`. Applied via inline `style={{ fontFamily: '"Erica One", cursive' }}` |
| **Fredoka** | 100–700 | Body of entire site — overrides `font-sans` via `body { font-family: 'Fredoka', sans-serif }` in `src/index.css`. Also explicitly set in `EnrollNowButton` and `CCButton` |

Also declared in `tailwind.config.ts` (available via utility class, not active on body by default):

| Class | Font | Weights |
|---|---|---|
| `font-display` | Plus Jakarta Sans | 500, 600, 700 |
| `font-sans` | DM Sans | 400, 500, 700 |

> **Live reality**: The active body font is **Fredoka**. `Plus Jakarta Sans` and `DM Sans` exist in Tailwind config but the body `font-family: 'Fredoka'` in `src/index.css` overrides `font-sans`. **Erica One** is the exclusive typeface for the hero headline — it is never used anywhere else in the codebase. These are the three fonts that define the visual identity.

**Hero Heading Typography** (Erica One, `src/components/home/Wordmark.tsx`): three stacked lines, `"The"` and `"Academy"` in `#3D4852`, `"Consistent"` in `#9738F9`. `HeroPhone` and `HeroDesktop` pass the sizes. The letters start pressed into the clay and fill with colour line by line.

**Section Label Pattern** (eyebrow): use `<Eyebrow>` or `EYEBROW_CLASS` from `src/components/ui/animated-text.tsx`:
```
text-primary-dark text-sm font-semibold uppercase tracking-widest mb-3
```
`text-neo-accent` (#9C37FC) is only ~3.8:1 on the clay ground, so it is for icons, focus rings, CTA fills and large display text (24px+, or 18.5px+ bold). Small accent-coloured text uses `text-primary-dark` (#5914D2, ~6.8:1).

**Section Heading Pattern**: use `<AnimatedHeading>` (`as="h1"` for a page title), 26px on phones and 36-44px on desktop.

---

### Color Palette

#### CSS Custom Properties (HSL via `hsl(var(...))`)

| Token | HSL Value | Hex Approx. | Role |
|---|---|---|---|
| `--background` | `250 30% 96%` | `#EFEFF7` | Page body canvas |
| `--foreground` | `262 30% 15%` | `#221A36` | Primary text |
| `--card` | `250 25% 97%` | `#F2F1F8` | Card surface (shadcn) |
| `--primary` | `262 83% 58%` | `#7C3AED` | Brand violet — CTA, focus rings |
| `--primary-light` | `262 83% 75%` | `#A78BFA` | Gradient light terminus |
| `--primary-dark` | `262 83% 45%` | `#5B21B6` | Pressed/darker variant |
| `--secondary` | `262 20% 92%` | `#E6E3F0` | Secondary surfaces |
| `--muted` | `262 18% 90%` | `#E2DFEE` | Muted surfaces |
| `--muted-foreground` | `262 15% 45%` | `#6B637A` | Secondary/caption text |
| `--accent` | `280 70% 65%` | `#B06FE0` | Accent highlights |
| `--border` | `262 20% 86%` | `#D5D0E8` | Default borders (Tailwind only) |
| `--ring` | `262 83% 58%` | `#7C3AED` | Focus ring |
| `--radius` | `1.25rem` | `20px` | shadcn base radius token |

#### Neumorphic Hard Hex Tokens (`neo.*` in Tailwind config)

Used directly in neumorphic classes — not CSS vars.

| Tailwind class | Hex | Role |
|---|---|---|
| `bg-neo-base` / `text-neo-base` | `#E0E5EC` | **THE neumorphic surface** — all light-mode molded elements |
| `text-neo-fg` | `#3D4852` | Primary text on neo surfaces (7.5:1 AAA) |
| `text-neo-muted` | `#5C6370` | Secondary text (4.8:1 AA on `neo-base`) |
| `text-neo-accent-deep` | `#391B49` | Russian Violet — deepest text on light |
| `text-neo-accent-mid` | `#795690` | Dark Lavender — secondary buttons |
| `text-neo-accent` | `#9C37FC` | Lavender — primary CTA + focus rings |
| `text-neo-accent-light` | `#C29CE4` | Bright Lavender — gradient ends, hover highlights |
| `text-neo-accent-soft` | `#999ECF` | Ceil — decorative muted tints |
| `text-neo-success` | `#38B2AC` | Teal — success icons and dots |
| `text-neo-success-deep` | `#1D6B66` | Teal for small success text (5:1 AA) |
| `text-neo-placeholder` | `#A0AEC0` | Input placeholders only |

#### Hero Brand Colors (inline in `src/pages/Index.tsx`)

| Where | Color | Value |
|---|---|---|
| `"Consistent"` word | Brand Violet | `#9738F9` |

---

### Border Radius

| Token | Value | Used For |
|---|---|---|
| `rounded-neo-card` | `32px` | Containers, prominent cards |
| `rounded-neo-btn` | `16px` | Buttons, inputs, chips |
| `rounded-neo-inner` | `12px` | Inner elements, tags |
| `rounded-full` | `9999px` | Icon wells, avatar circles, pill badges |
| `rounded-[3rem]` / `rounded-[48px]` | `48px` | SectionWrapper raised/purple variant |

---

### Neumorphic Shadow System (Light Mode)

**Surface**: `#E0E5EC`
**Light source**: top-left
**Shadow colors**: white highlight top-left, cool-grey shadow bottom-right

#### Tailwind Shadow Tokens (in `tailwind.config.ts` boxShadow)

```
shadow-neo-flat:       9px  9px  16px rgb(163 177 198 / 0.6),  -9px  -9px  16px rgba(255,255,255,0.5)
shadow-neo-lifted:     12px 12px 20px rgb(163 177 198 / 0.7),  -12px -12px 20px rgba(255,255,255,0.6)
shadow-neo-flat-sm:    5px  5px  10px rgb(163 177 198 / 0.6),  -5px  -5px  10px rgba(255,255,255,0.5)
shadow-neo-flat-xs:    3px  3px  6px  rgb(163 177 198 / 0.5),  -3px  -3px  6px  rgba(255,255,255,0.4)
shadow-neo-inset:      inset 6px  6px  10px rgb(163 177 198 / 0.6), inset -6px  -6px  10px rgba(255,255,255,0.5)
shadow-neo-inset-deep: inset 10px 10px 20px rgb(163 177 198 / 0.7), inset -10px -10px 20px rgba(255,255,255,0.6)
shadow-neo-inset-sm:   inset 3px  3px  6px  rgb(163 177 198 / 0.6), inset -3px  -3px  6px  rgba(255,255,255,0.5)
shadow-neo-focus:      0 0 0 2px #E0E5EC, 0 0 0 4px #9570C6
```

#### CSS Variable Shadow Tokens (in `src/index.css`, backing `.neu-*` classes)

```css
--neu-shadow-sm:       6px 6px 12px hsl(0 0% 82% / 0.4),   -6px  -6px  12px hsl(0 0% 100% / 0.9)
--neu-shadow:          10px 10px 20px hsl(0 0% 82% / 0.45), -10px -10px 20px hsl(0 0% 100% / 0.9)
--neu-shadow-lg:       15px 15px 30px hsl(0 0% 82% / 0.5),  -15px -15px 30px hsl(0 0% 100% / 0.95)
--neu-shadow-xl:       20px 20px 60px hsl(0 0% 80% / 0.5),  -20px -20px 60px hsl(0 0% 100% / 1)
--neu-shadow-2xl:      30px 30px 80px hsl(0 0% 78% / 0.55), -30px -30px 80px hsl(0 0% 100% / 1)
--neu-shadow-inset-sm: inset 4px  4px  8px  hsl(0 0% 82% / 0.4),  inset -4px  -4px  8px  hsl(0 0% 100% / 0.7)
--neu-shadow-inset:    inset 8px  8px  16px hsl(0 0% 82% / 0.45), inset -8px  -8px  16px hsl(0 0% 100% / 0.75)
--neu-shadow-inset-lg: inset 12px 12px 24px hsl(0 0% 82% / 0.5),  inset -12px -12px 24px hsl(0 0% 100% / 0.8)
--glow-purple:         0 0 30px hsl(262 83% 58% / 0.4)
--glow-purple-lg:      0 0 50px hsl(262 83% 58% / 0.5)
```

#### CSS Utility Classes

```css
.neo-surface      -> bg: #E0E5EC + shadow-neo-flat (raised from surface)
.neo-surface-sm   -> bg: #E0E5EC + shadow-neo-flat-sm
.neo-inset        -> bg: #E0E5EC + shadow-neo-inset (carved into surface)
.neo-inset-sm     -> bg: #E0E5EC + shadow-neo-inset-sm
.neo-accent-surface -> violet gradient bg + shadow-neo-flat

.neu-raised       -> gradient bg + --neu-shadow, 400ms transition
.neu-raised-sm/lg/xl/2xl -> gradient + sized shadow
.neu-pressed/sm/lg -> hsl(background) + inset shadow

.neu-hover-lift   -> :hover -> --neu-shadow-lg + translateY(-2px)
.neu-hover-glow   -> :hover -> --neu-shadow-lg + --glow-purple
.neu-active-press -> :active -> --neu-shadow-inset + translateY(0)
```

---

### Gradients

```css
--gradient-neu-raised:         linear-gradient(145deg, hsl(250 25% 99%), hsl(250 25% 94%))
--gradient-neu-raised-reverse: linear-gradient(145deg, hsl(250 25% 94%), hsl(250 25% 99%))
--gradient-purple-soft:        linear-gradient(145deg, hsl(262 40% 98%), hsl(262 30% 96%))
--gradient-primary:            linear-gradient(135deg, hsl(262 83% 58%), hsl(280 70% 60%))
--gradient-primary-soft:       linear-gradient(135deg, hsl(262 60% 92%), hsl(280 50% 90%))
--gradient-purple-glow:        radial-gradient(circle at center, hsl(262 83% 75% / 0.15), transparent 70%)
--gradient-accent-glow:        radial-gradient(ellipse at 50% 50%, hsl(280 70% 65% / 0.12), transparent 65%)
```

Body background: `linear-gradient(180deg, hsl(250 30% 96%), hsl(260 25% 97%))`

**Accent word utility**: `.text-gradient` is solid `--primary` (the name is historical; there is no gradient text).

---

### Component Patterns (Light Mode)

#### NeumorphicButton (`src/components/ui/neumorphic-button.tsx`)

Framer Motion powered. Renders a button, a router link (`to`) or an external link (`href`, new tab). Four variants:

| Variant | Base Classes | Effect |
|---|---|---|
| `primary` | `bg-[#42106F] text-white rounded-full` + gloss | Glossy deep-violet pill |
| `vermilion` | Same glossy pill, `bg-[#B8261E]` | SneakyPandas website button only |
| `secondary` | `neo-surface text-neo-fg rounded-neo-btn` | Grey extruded |
| `ghost` | `bg-transparent text-neo-muted rounded-neo-btn` | Gains `neo-surface-sm` on hover |

Sizes: `sm` = `h-9 px-5 text-sm`, `md` = `h-11 px-7 text-base`, `lg` = `h-12 px-10 text-lg`

Motion config:
- `whileHover`: `scale: 1.02, y: -2`, spring `stiffness: 400, damping: 20`
- `whileTap`: `scale: 0.98, y: 0.5`, spring `stiffness: 600, damping: 25`
- Focus: `shadow-neo-focus` (double-ring via box-shadow)

#### EnrollNowButton (`src/components/ui/EnrollNowButton.tsx`)

A highly animated styled-components button. The hero CTA — "Join Today / Join Now".

- **Font**: Fredoka, 23px, 600 weight
- **Palette**: CSS vars `--purple-100` (#ffe7ff) through `--purple-500` (#5e2b83) — hyper-purple gradient
- **Shape**: `border-radius: 18px`, `width: 220px, height: 80px` (scaled to 80% = 176×64px)
- **Resting shadow** (neumorphic outer): `6px 6px 14px rgba(45,15,66,0.7), -6px -6px 14px rgba(239,182,255,0.25)`
- **Resting inner**: `inset 3px 3px 6px rgba(0,0,0,0.25), inset -3px -3px 6px rgba(255,255,255,0.2)`
- **Hover shadow** (elevated): `9px 9px 20px rgba(45,15,66,0.85), -9px -9px 20px rgba(239,182,255,0.35)`
- **Hover transform**: wrap `translate(2px, -2px)`, spin animation activates
- **Active shadow** (compressed): `2px 2px 5px rgba(45,15,66,0.8), -2px -2px 5px rgba(239,182,255,0.2)`
- **Active inner** (deeper press): `inset 5px 5px 10px rgba(0,0,0,0.4), inset -5px -5px 10px rgba(255,255,255,0.1)`
- **Text animation**: chars slide up/down on hover using GSAP `charAppear`/`charDisappear` keyframes, staggered per character index

#### CCButton (`src/components/ui/CCButton.tsx`)

The circular portal button — bottom-right of hero. Navigates to `/club` with a full-screen iris wipe.

- **Shape**: `border-radius: 50%` — perfect circle, 144px diameter inner disc
- **Background**: radial-gradient black base + linear-gradient `#181924 → #9d4edd → #c77dff → #5a189a → #181924`
- **Outer ring**: blur spinning stripe overlay (`rgba(255,255,255,0.8), #db92e8`) — activates on hover
- **Ambient float**: `hover-float` keyframe — `translateY(-4px)` every 2.5s while idle
- **Hover**: stops float, `translateY(-2px)`, text-wrapper slides up revealing "C.C. Club" again in `#db92e8`
- **Click splash**: `clip-path: circle(0 at cx cy)` → `circle(150vmax at cx cy)` — fills entire screen with `#252436` (CC Club dark clay) in 600ms, then navigates
- **Font**: Fredoka, 24px, 600 weight, color `#E0E5EC`

#### NeumorphicCard (`src/components/ui/neumorphic-card.tsx`)

- Resting: `neo-surface rounded-neo-card p-8`
- Hover (when `hover=true`): `shadow-neo-lifted -translate-y-0.5`
- Pressed (when `pressed=true`): `neo-inset bg-neo-base`

#### SectionWrapper (`src/components/ui/section-wrapper.tsx`)

- All sections: `py-9 md:py-14`. The cards inside flit in as they scroll into view (see Motion).
- `raised` variant: `rounded-[3rem] shadow-neu-lg bg-gradient-to-br from-card to-secondary/10 p-8 md:p-12 mx-4 md:mx-8`
- `purple` variant: `bg-section-purple rounded-[3rem] p-8 md:p-12 mx-4 md:mx-8`

#### AnimatedHeading

The heading size above. Its `.text-gradient` word fills with ink as it scrolls in (see Motion).

#### Social Icon Wells (src/pages/Index.tsx hero)

```
.neo-inset-sm rounded-full w-10 h-10
  -> on hover: group-hover:neo-flat
Tooltip: neo-surface-sm rounded-full
```

#### Glass Surfaces

```css
.glass       -> backdrop-blur-md + hsl(250 25% 97% / 0.8) + --neu-shadow-sm
.glass-strong -> backdrop-blur-lg + hsl(250 25% 97% / 0.9) + --neu-shadow
```

#### Footer

- Background: `bg-gradient-to-b from-card via-primary/5 to-primary/10`
- Decorative: `h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent` hairline top border
- Blob accents: `bg-primary/10 rounded-full blur-3xl` positioned at corners
- Social icons: `rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 shadow-neu-sm`
- Layout: 3-column grid `gap-12`, `py-16`
- Bottom divider: `border-t border-primary/20`

---

### Navigation (Navbar)

- No entrance of its own; on the first visit the home page brings it in after the intro.
- Scrolled (>20px): `neo-surface rounded-neo-card` — neumorphic extruded pill
- Not scrolled: transparent, no shadow
- Active nav item: `neo-inset text-primary-dark`
- Inactive nav: `text-neo-muted hover:text-neo-fg hover:neo-surface-sm active:neo-inset-sm`
- Mobile menu: `bg-neo-base/80 backdrop-blur-md`, panel `neo-surface rounded-neo-card`

### Text roles (`tone-*`)

One colour means one kind of information, on every page: `tone-ink` titles, `tone-when` (teal) time, dates, place and mode, `tone-price` (amber) money and discounts, `tone-who` (rose) people, classes and audience, `tone-learn` (blue) skills, outcomes and what is included. Violet stays for the brand and anything tappable.

- Colour the fact (a price, a duration), not the sentence. Most text stays neutral.
- Never colour alone: pair it with an icon, a label or weight.
- All pass 4.5:1 as text on clay and the lavender sections. Do not put `tone-when` text on a teal tint (about 4.4:1).

### Desktop (`md` and up, designed at 1440)

- **One grid:** `container mx-auto px-4` is 1248px wide inside, the same edges as the navbar pill. No narrow island in the middle of a wide page: use two or three columns, sticky side columns and side-by-side comparison.
- **Left-aligned:** page and section headings 36-44px (`AnimatedHeading`), card titles 17-20px, body 16px, prose lines under about 70 characters.
- **Dense, not stretched:** `md:py-14` sections, cards `rounded-xl` with 20-24px padding. Show what phones hide behind a tap. No eyebrows, "Section 01" labels or a card per single fact.
- **Hover is a bonus:** never the only way to see a price, link or description.
- **Sharp photos:** draw an image no wider than its file width divided by 1.5. Originals are in `assets-src/`; cut a new size from there and never enlarge. Large photos get `srcSet`, `sizes`, `width` and `height` (see `HeroDesktop`).

### Phones (below `md`)

Phones get their own, denser layout; do not just stack the desktop one.

- **One bar:** the navbar is a flat 56px bar. `MobileSectionNav` links take the logo's place inside it after scrolling (`body[data-section-nav]`). Never add a second fixed bar at the top. Page top padding is about 72px, `scroll-mt` about 64px.
- **Type:** headings 26px (`AnimatedHeading`), card titles 16-17px, body 15px, meta 13px, inputs 16px.
- **Spacing:** sections `py-9`, cards 16px padding and 24px radius (`rounded-xl`; `rounded-3xl` is 36px here), 10-12px between cards. Left-align headings and any text over two lines.
- **Repetition:** use rows with `divide-y` in one card, not a card per item. Put secondary detail behind a disclosure, `BottomSheet` or `SnapRail`. No eyebrows, "Section 01" labels or an icon in a circle on every row.
- **Depth:** `.neo-surface` and the primary button glow are shallower, so shadows stay inside their section and are not cut off.
- **Home hero:** `HeroPhone` fills the first screen minus 72px, so the next heading peeks in. A full-height hero hides that there is more below.
- **Motion** is the same as on desktop.

---

### Page Loader (`src/components/home/PageLoader.tsx`)

GSAP timeline-driven entrance — 4 phases:

1. **Contraction** (0–1.85s): 4 concentric circles collapse from full-screen rects to circles using `back.inOut(1.2)` spring. Layer colors: `#3C096C → #5A189A → #7B2CBF → #9C37FC`
2. **Logo injection** (1.4s): Innermost circle goes transparent, logo fades in
3. **Coalesce** (2.0–2.8s): Outer rings collapse to logo size and fade out
4. **Iris wipe** (3.0–4.0s): Logo scales to `scale(60)` covering entire viewport, container dissolves

---

### Motion (whole site)

`src/lib/clayMotion.ts` holds the only entrances.

| Entrance | What moves | Where it comes from |
|---|---|---|
| Flit | A card or panel glides in from beyond the nearer side of the screen and settles, level and without a bounce (1.25-1.5s). Five paths take turns (swoop down, flutter, climb, dip, long glide); small round pieces roll like coins; big panels tilt less. The one going furthest leaves first, 100ms apart. Until it starts, a piece is transparent but still there for screen readers and the keyboard. `data-flit` adds any element, `="nested"` gives a piece inside another its own flight (the founder's rings), `="still"` keeps one out. | `useFlitIn()`, already in `SectionWrapper`, `ClayMain`, `CCHero`, `CCJourney`; `FlitGroup` for lists that load later |
| Ink | A word starts as a mark pressed into the clay and fills with its colour from the left (0.8s). | `AnimatedHeading` (its `.text-gradient` word), `Wordmark` |
| Photo spread | The soft edge of the hero photo travels until the picture shows (1.5s). | `spreadPhoto()` |

- A new page gets it by using `ClayMain` for its `<main>` and `AnimatedHeading` for titles.
- Buttons, inputs and tabs stay put, unless they are the size of a card.
- Content that appears later (a tab, a new question) simply appears.
- With reduced motion, none of this runs.

**Between pages** (`src/lib/pageMove.ts`, "Page moves" in `src/index.css`): the old page stays until the next one's code is loaded, then the new one sweeps over it with a wide soft edge, from the side you move to in the navbar. The header stays and the pressed well slides to the new item. Pages are listed in `src/components/app/pages.ts`, which fetches them when the pointer reaches a link; a new page goes there as well as in `App.tsx`.

### Animations (Main Site)

#### Tailwind keyframes (in `tailwind.config.ts`)

| Class | Duration | Behavior |
|---|---|---|
| `animate-neo-float` | 3s ∞ | `translateY(0→-12px→0)` |
| `animate-ambient-drift` | 15s ∞ | background-position drift |

#### CSS-only keyframes (in `src/index.css`)

```css
float        -> 6s ∞ — translateY(0) <-> translateY(-20px) + rotate(2deg)
float-slow   -> 8s ∞ — 3-stop X/Y drift
pulse-glow   -> 4s ∞ — scale(1→1.05), opacity(0.4→0.7)
blob         -> 10s ∞ — border-radius morph between two organic shapes
```

#### GSAP usage

- `PageLoader` — full timeline with `back.inOut`, `power2.out`, `power3.inOut`, `power4.inOut`
- `clayMotion.ts` — the entrances above
- `FlowingMenu` — the course menu's violet band and marquee
- `EnrollNowButton` — CSS keyframe `charAppear`/`charDisappear` per character stagger

#### Framer Motion usage

- Mobile menu, modals, inline panels opening and closing
- NeumorphicButton spring hover/tap

**Standard FM easing**: `[0.25, 0.46, 0.45, 0.94]` (custom ease-out)
**Standard transition timing**: `400ms cubic-bezier(0.4, 0, 0.2, 1)` for CSS transitions
**Spring**: `{ type: "spring", stiffness: 400, damping: 17–25 }`

---

### Layout

- **Page root**: `min-h-screen bg-neo-base overflow-x-hidden`
- **Navbar container**: `container mx-auto px-4 lg:max-w-6xl`
- **Content sections**: `container mx-auto px-4`
- **Section padding**: `py-16 md:py-14`
- **Hero**: `min-h-screen`, content `px-8 lg:px-16`, heading left-aligned
- **Breakpoints**: `sm: 640px, md: 768px, lg: 1024px, xl: 1280px`

---

### Community Blog (`src/pages/Blog.tsx`)

The reference implementation of a **content page** in the light system. Everything is molded from `bg-neo-base`; no `bg-card`, `bg-white`, borders or legacy `shadow-neu-*`.

| Element | Recipe |
|---|---|
| Page root | `min-h-screen bg-neo-base overflow-x-hidden`; `<main className="pt-28 pb-16 px-4 sm:px-6">` |
| Header | `AnimatedHeading` (26px phones, 36-44px desktop), key word in `.text-gradient` |
| Actions | `NeumorphicButton` — `primary` for the main CTA ("Write a Blog"), `secondary` for Login, `ghost` for Logout. Link-styled actions use `rounded-neo-btn neo-surface … hover:shadow-neo-lifted active:neo-inset focus-visible:shadow-neo-focus` |
| Form shell | `neo-surface rounded-neo-card p-8 max-sm:p-5 space-y-6` |
| Text fields | `rounded-neo-btn bg-neo-base neo-inset text-neo-fg placeholder:text-neo-placeholder outline-none focus-visible:shadow-neo-focus` (carved in; focus = accent ring, **never** a border) |
| Search field | Same as text fields + `rounded-full pl-12` with a leading `Search` icon |
| Image dropzone | `neo-inset rounded-neo-card`, icon in `text-neo-accent-mid`; preview sits in a `neo-inset` frame with an `neo-surface-sm` round remove button |
| Post card | `neo-surface rounded-neo-card p-6`, hover `shadow-neo-lifted -translate-y-0.5`; cover image framed by `neo-inset rounded-neo-inner p-1.5` |
| Meta chips (author / date / read time) | `neo-inset-sm rounded-full px-3 py-1.5 text-xs text-neo-muted` |
| Card link | `text-primary-dark font-semibold`, `min-h-11`, focus ring `focus-visible:shadow-neo-focus` |
| Loading | Skeleton cards built from `neo-surface` + `neo-inset` blocks, `motion-safe:animate-pulse` |
| Empty / error | `neo-surface` (or `neo-inset` for "no matches") card with a `neo-inset` round icon well and a `NeumorphicButton` retry |
| Character / progress feedback | `text-xs text-neo-muted`, turns `text-neo-success` (teal) when a minimum is met |

Use `ClayMain` for the page so its cards flit in (see Motion).

---

## Part II — CC Club Dark Neumorphic System

> **v2.1 summary** — every CC Club surface is now built from a small set of shared classes (see *CC Club Primitives*). Components must not hand-roll `box-shadow` stacks, `hsl(…)` colours or `border`s; use the primitives and the `--cc-*` tokens. This is what keeps the three role dashboards visually identical.

Scoped entirely to `.cc-club-scope`. The CCButton applies the transition: clicking it overlays `#252436` via a `clip-path` iris animation, then navigates to `/club`.

### Core Principle

Everything is carved from the same warm dark clay (`#252436`). Shadows are the only boundary. No borders on neumorphic elements. Accent colors are never used as surface fills.

---

### CC Club Color Tokens

#### Surfaces (implied depth hierarchy)

| Token | Hex | Role |
|---|---|---|
| `--cc-bg` | `#252436` | Base clay — page and standard surfaces |
| `--cc-surface` | `#252436` | Raised elements (shadows do the work) |
| `--cc-surface-raised` | `#2C2A40` | Elevated panels, key cards |
| `--cc-surface-inset` | `#1C1A2B` | Inset wells, pressed inputs, chip backgrounds |
| `--cc-surface-deep` | `#151322` | Deepest — icon wells, active states, divider fill |
| `--cc-border` | `rgba(255,255,255,0.04)` | Hairline (used sparingly only) |

#### Typography

| Token | Value | Role |
|---|---|---|
| `--cc-text` | `#E8E6F0` | Primary — warm lavender-white |
| `--cc-text-muted` | `#9B97AD` | Secondary labels, metadata |
| `--cc-text-faint` | `#9894A8` | Tertiary — hints, placeholders (4.7:1 on `--cc-surface`) |

#### Accent (Purple / Lavender) — Text, Icons, Glows ONLY

| Token | Value | Role |
|---|---|---|
| `--cc-accent` | `#8B7FFF` | Primary accent |
| `--cc-accent-bright` | `#A89CFF` | Hover text, active icons |
| `--cc-accent-vivid` | `#C4BCFF` | Gradient end, selected states |
| `--cc-accent-soft` | `rgba(139,127,255,0.10)` | Badge fills |
| `--cc-accent-glow` | `rgba(139,127,255,0.20)` | Ambient orb glow |

#### Semantic Status Colors (Text / Icon only — never fills)

| Token | Value | Role |
|---|---|---|
| `--cc-amber` | `hsl(38 88% 65%)` | Warning / gold |
| `--cc-success` | `#4ADE80` | Pass / completed |
| `--cc-danger` | `#F87171` | Fail / redo |
| `--cc-pending` | `#60A5FA` | In-progress |
| `--cc-teal` | `hsl(160 60% 50%)` | Trainer role |

Soft variants: `--cc-amber-soft`, `--cc-success-soft`, `--cc-warning-soft`, `--cc-danger-soft`, `--cc-pending-soft`, `--cc-teal-soft` — all `rgba(..., 0.08–0.10)` for chip fills.

---

### CC Club Shadow Physics

**Light source**: top-left. **Dark/light ratio**: ~35-45% dark, ~6-8% light. The asymmetry is what makes dark neumorphism work.

```css
--cc-shadow-dark:         rgba(0, 0, 0, 0.35)
--cc-shadow-light:        rgba(255, 255, 255, 0.06)
--cc-shadow-dark-strong:  rgba(0, 0, 0, 0.45)
--cc-shadow-light-strong: rgba(255, 255, 255, 0.08)
```

#### Extruded Scale

```
--cc-neu-xs:  2px  2px  5px  dark,  -2px  -2px  5px  light
--cc-neu-sm:  4px  4px  10px dark,  -4px  -4px  10px light
--cc-neu-md:  6px  6px  16px dark,  -6px  -6px  16px light
--cc-neu-lg:  8px  8px  22px dark*, -8px  -8px  22px light*   (* = strong variants)
--cc-neu-xl:  12px 12px 30px dark*, -12px -12px 30px light*
```

#### Inset Scale

```
--cc-neu-inset-xs:   inset 2px 2px 4px   dark,  inset -2px -2px 4px   light
--cc-neu-inset-sm:   inset 3px 3px 8px   dark,  inset -3px -3px 8px   light
--cc-neu-inset-md:   inset 5px 5px 14px  dark,  inset -5px -5px 14px  light
--cc-neu-inset-deep: inset 8px 8px 20px  dark*, inset -8px -8px 20px  light*
```

#### Glow Tokens

```css
--cc-glow-purple:    0 0 0 2px (surface-deep), 0 0 0 4px (accent)  /* focus ring */
--cc-glow-purple-sm: 0 0 10px rgba(139,127,255,0.28)
--cc-glow-purple-md: 0 0 16px rgba(139,127,255,0.32)
--cc-glow-purple-lg: 0 0 22px rgba(139,127,255,0.36)
--cc-glow-btn-hover: 0 0 18px rgba(139,127,255,0.38), 0 4px 12px rgba(139,127,255,0.22)  /* PRIMARY BUTTON HOVER */
--cc-glow-amber:     0 0 16px rgba(255,185,85,0.30)
--cc-glow-amber-sm:  0 0 10px rgba(255,185,85,0.22)
--cc-glow-success:   0 0 14px rgba(74,222,128,0.26)
--cc-glow-teal:      0 0 16px rgba(52,211,153,0.26)
```

> `--cc-glow-btn-hover` is a purpose-built tight glow for `.cc-btn-primary:hover`. The old `--cc-glow-purple-lg` (which was 40px radius) was replaced because it spread too far and looked jarring against the dark background.

---

### CC Club Gradients

```css
--cc-grad-accent:        linear-gradient(135deg, #8B7FFF 0%, #A89CFF 100%)
--cc-grad-accent-subtle: linear-gradient(135deg, rgba(139,127,255,0.15), rgba(139,127,255,0.05))
--cc-grad-amber:         linear-gradient(135deg, hsl(38 80% 55%), hsl(38 92% 68%))
--cc-grad-success:       linear-gradient(135deg, hsl(145 65% 42%), hsl(160 65% 52%))
--cc-grad-teal:          linear-gradient(135deg, hsl(160 55% 42%), hsl(175 60% 52%))
```

**Hero Orb Gradients** (parallax ambient backgrounds in CCHero):
```css
--cc-orb-purple: radial-gradient(circle, rgba(139,127,255,0.18) 0%, rgba(139,127,255,0.06) 50%, transparent 70%)
--cc-orb-amber:  radial-gradient(circle, rgba(255,185,85,0.14) 0%, rgba(255,185,85,0.04) 50%, transparent 70%)
--cc-orb-teal:   radial-gradient(circle, rgba(52,211,153,0.10) 0%, transparent 70%)
```

CCHero has mouse-parallax on three orbs: orb1 moves at 0.6x cursor offset, orb2 at -0.4x, orb3 at 0.25x.

---

### CC Club Surface Classes

```css
.cc-surface        -> bg: #252436  + --cc-neu-md
.cc-surface-raised -> bg: #2C2A40  + --cc-neu-lg
.cc-inset          -> bg: #1C1A2B  + --cc-neu-inset-md
.cc-inset-sm       -> bg: #1C1A2B  + --cc-neu-inset-sm
.cc-inset-deep     -> bg: #151322  + --cc-neu-inset-deep
```

---

### CC Club Buttons

#### .cc-btn-primary

```
Background:       --cc-grad-accent
Text:             #F0EDFF
Default shadow:   --cc-neu-sm + --cc-glow-purple-sm
Hover shadow:     --cc-neu-lg + --cc-glow-btn-hover
Hover transform:  translateY(-2px)
Active shadow:    --cc-neu-inset-sm
Active transform: translateY(0.5px)
Disabled:         opacity 0.45 + --cc-neu-xs
Transition:       box-shadow 300ms + transform 300ms cubic-bezier(0.16, 1, 0.3, 1)
```

#### .cc-btn-ghost

```
Background:    --cc-bg (same as surface)
Text:          --cc-accent-bright
Default:       --cc-neu-sm
Hover:         --cc-neu-md + --cc-glow-purple-sm
Hover text:    --cc-accent-vivid
Hover:         translateY(-1px)
Active:        --cc-neu-inset-sm
```

#### .cc-btn-back

```
Background:   --cc-bg
Text:         --cc-text-muted (hover: --cc-accent-bright)
Default:      --cc-neu-xs
Hover:        --cc-neu-sm + translateY(-1px)
Size:         padding 8px 14px, border-radius 10px, font-size 0.82rem
```

---

### CC Club Chips (.cc-chip)

```css
Shape:     border-radius: 999px (pill)
Shadow:    --cc-neu-inset-xs
Text:      0.72rem, weight 500, tracking 0.04em, uppercase
Padding:   3px 10px
Background (all variants): --cc-surface-inset (#1C1A2B)

.cc-chip-pending -> color: --cc-pending  (blue)
.cc-chip-done    -> color: --cc-success  (green)
.cc-chip-redo    -> color: --cc-danger   (red)
.cc-chip-idle    -> color: --cc-text-faint
.cc-chip-amber   -> color: --cc-amber    (gold)
```

Also available: `.cc-chip-teal` (Trainer / info) and `.cc-chip-accent` (neutral highlight / topic tags). Counts such as "3 pending" use `.cc-chip.cc-chip-amber` — **never** a custom amber chip with a border.

### CC Club Primitives (v2.1)

Defined in `src/index.css` under `.cc-club-scope`. Build every dashboard section from these.

| Class | What it is | Notes |
|---|---|---|
| `.cc-card` | Extruded panel — `--cc-bg` + `--cc-neu-md`, `radius 20px`, `padding 1.75rem` | Default section container. Replaces repeated `background/boxShadow/borderRadius` inline blocks |
| `.cc-card-hero` | Same shell with `--cc-neu-lg`, `padding 1.5rem 1.75rem` | Welcome banners only (one per page) |
| `.cc-well` | Carved list-row — `--cc-surface-inset` + `--cc-neu-inset-xs`, `radius 14px` | Items inside a card (a submission, a notification) |
| `.cc-well-deep` | Deeper carve — `--cc-surface-deep` + `--cc-neu-inset-sm`, `radius 12px` | Nested inside a `.cc-well`, stat tiles, feedback quotes, evaluation forms |
| `.cc-input` | Field for `<input>`, `<textarea>`, `<select>` — `--cc-surface-deep` + `--cc-neu-inset-sm`, no border | **Focus** = `--cc-neu-inset-md` + `--cc-glow-purple-sm`. Placeholder `--cc-text-faint`. `.cc-input-num` for a 64px score box |
| `.cc-input-wrap` | Inset container for an icon + `.cc-input` (link fields) | Shows the focus glow via `:focus-within` |
| `.cc-input-row` | Flex row: field(s) + trailing submit button; wraps on narrow screens | |
| `.cc-btn-primary` | Gradient CTA (see *Buttons*) | One per card at most |
| `.cc-btn-action` | Small extruded action button — `--cc-bg` + `--cc-neu-sm`; hover lifts + glow; **press = inset** | Colour lives in the **text/icon only**: `--success`, `--danger`, `--accent`, `--teal` modifiers. Used for Approve / Reject / Refresh / level tabs / attendance rows |
| `.cc-avatar` | 52px circular well + `--cc-neu-sm` | Contents supplied by `CCAvatarUpload` |
| `.cc-card-title` | `1rem / 700 / --cc-text` flex row with icon gap | Section heading inside a card |
| `.cc-eyebrow` | `0.68rem / 700 / uppercase / 0.06em / --cc-text-faint` | Tiny labels above big numbers |
| `.cc-spin` | `cc-spin` 1s linear keyframe | Replaces per-component `<style>@keyframes spin…` |

**Selected / pressed convention.** A selected toggle (level tab, attendance row) is rendered *pressed in*: `--cc-surface-inset` + `--cc-neu-inset-xs` (or `inset-sm`) with its text colour shifted to the semantic colour. Unselected is the raised `--cc-neu-sm`. Never indicate selection with a coloured fill or border.

**Focus.** All buttons/links in the scope get `box-shadow: var(--cc-neu-xs), var(--cc-glow-purple)` on `:focus-visible` (a 2px deep gap + 4px accent ring). Inputs use the glow described above. Never `outline: none` without a replacement ring.

**Reduced motion.** `prefers-reduced-motion: reduce` disables `cc-animate-shimmer`, `-shimmer-amber`, `-pulse-ring`, `-glow-amber` and the floating gamification badges. Decorative orbs already freeze on touch/phone viewports.

#### Status → colour map (text / icon only, never fills)

| Meaning | Token | Used for |
|---|---|---|
| Awaiting President | `--cc-amber` | `submitted_to_president`, pending counts, "Video Pending" |
| With Trainer / forwarded | `--cc-accent-bright` | `validated` |
| Approved / evaluated / present ≥ 75 % | `--cc-success` | `evaluated`, attendance ≥ 75 % |
| Needs redo / rejected / absent | `--cc-danger` | `needs_redo`, attendance < 50 %, validation errors |
| In review (neutral info) | `--cc-pending` | Speech tracker "In Review" chip |
| Trainer role / class analytics | `--cc-teal` | Trainer header, trainer chips, analytics highlight |
| President role / points | `--cc-amber` | Crown, points well glow (`--cc-glow-amber-sm`) |

#### Recipe: review card (President & Trainer)

```
.cc-card
  └─ .cc-card-title  (+ .cc-chip.cc-chip-amber  "N pending")
  └─ .cc-well-deep   (one submission)
       ├─ name · title · version      (--cc-text / --cc-text-faint)
       ├─ CCInlineVideoPlayer         (inset-framed, 16:9)
       └─ ReviewActions
            ├─ .cc-input              feedback (required for Reject / Needs-redo)
            └─ .cc-btn-action--success  [Approve & Forward]   .cc-btn-action--danger [Reject]
```

Rejections and redo requests **require** written feedback; the student sees it verbatim under "President feedback" / "Trainer feedback".

#### Recipe: stat tile
`.cc-well-deep` + `.cc-eyebrow` label + `2rem / 900` number in a semantic text colour + `0.68rem --cc-text-faint` caption.

### CC Club Divider (.cc-divider)

```css
height: 1px
background: #151322
box-shadow: 0 1px 0 rgba(255,255,255,0.06)  /* creates groove illusion */
margin: 1.5rem 0
```

### CC Club Accent Text

Solid colour for the one emphasised word or name in a heading: `.cc-text-accent` (`--cc-accent-bright`), `.cc-text-amber` (`--cc-amber`, President and points), `.cc-text-teal` (`--cc-teal`, Trainer). No gradient text in the club.

---

### CC Club Animations

```
cc-shimmer-bg       8s ∞    orb: scale + opacity breathe (purple)
cc-shimmer-amber    10s ∞   orb: scale + opacity breathe (amber)
cc-pulse-ring       2.4s ∞  scale(0.92→1.08), opacity(0.6→0) — live/active badge pulsing
cc-score-count      0.4s    translateY(6px→0) — score pop-in
cc-node-pop         0.5s    scale(0.5→1) spring(0.34,1.56,0.64,1) — timeline nodes
cc-glow-pulse-amber 3s ∞    box-shadow between --cc-neu-sm+amber-sm and --cc-neu-md+amber
cc-count-up         0.5s    spring(0.34,1.56,0.64,1) — stat number reveal
```

CSS animation utility classes: `.cc-animate-shimmer .cc-animate-shimmer-amber .cc-animate-pulse-ring .cc-animate-score .cc-animate-node .cc-animate-glow-amber .cc-animate-count`

Entrances: `useFlitIn()`, as on the main site.

---

### CC Club Scrollbar

```css
Width:   5px
Track:   #151322 (--cc-surface-deep)
Thumb:   rgba(139,127,255,0.15) → 0.35 on hover
Radius:  100px
```

### CC Club Responsive

```css
@media (max-width: 900px)     -> .cc-gamification-panel { display: none }
@media (901px - 1100px)       -> .cc-dashboard-body { padding-right: 180px }
@media (max-width: 640px)     -> .cc-hero-stats, .cc-hero-cta { flex-direction: column; gap: 12px }
```

---

## Part III — Shared Tailwind Config Tokens

### Timing

```
duration-neo:      300ms
duration-neo-slow: 500ms
ease-neo:          cubic-bezier(0.4, 0, 0.2, 1)
```

### Tailwind CC Shadow Utilities (shadow-cc-neo-* classes)

```
shadow-cc-neo-extruded:       6px  6px  16px rgba(0,0,0,0.35),  -6px  -6px  16px rgba(255,255,255,0.06)
shadow-cc-neo-extruded-hover: 8px  8px  22px rgba(0,0,0,0.45),  -8px  -8px  22px rgba(255,255,255,0.08)
shadow-cc-neo-extruded-sm:    4px  4px  10px rgba(0,0,0,0.35),  -4px  -4px  10px rgba(255,255,255,0.06)
shadow-cc-neo-inset:          inset 5px 5px 14px rgba(0,0,0,0.35), inset -5px -5px 14px rgba(255,255,255,0.06)
shadow-cc-neo-inset-deep:     inset 8px 8px 20px rgba(0,0,0,0.45), inset -8px -8px 20px rgba(255,255,255,0.08)
shadow-cc-neo-inset-sm:       inset 3px 3px 8px rgba(0,0,0,0.35),  inset -3px -3px 8px rgba(255,255,255,0.06)
```

---

## Admin / Print Fonts

Used in generated print reports (PDF-rendered HTML within `src/pages/AdminDashboard.tsx` and `src/components/club/CCPresidentDashboard.tsx`):

- Body: `DM Sans`, 12px
- Report title: `DM Serif Display`, 28px (Admin) / 26px (CC President)
- Background: `#fff`, text: `#1a1a2e`

These are print-context styles only — never used in the UI.

---

## Accessibility

| Pairing | Ratio | WCAG |
|---|---|---|
| `neo-fg` (#3D4852) on `neo-base` (#E0E5EC) | 7.5:1 | **AAA** |
| `neo-muted` (#5C6370) on `neo-base` (#E0E5EC) | 4.8:1 | **AA** |
| `primary-dark` (#5914D2) on `neo-base` | 6.8:1 | **AA** (small accent text) |
| `neo-accent` (#9C37FC) on `neo-base` | 3.8:1 | large text / icons only |
| `--cc-text` (#E8E6F0) on `--cc-bg` (#252436) | ~11:1 | **AAA** |
| `--cc-text-muted` (#9B97AD) on `--cc-bg` (#252436) | ~5.2:1 | **AA** |

- Touch targets: 44px minimum (`min-h-11`); 24px is the floor for dense dot pagers that have 44px prev/next buttons
- Every icon-only button has an `aria-label`; toggles use `aria-expanded` / `role="checkbox"` + `aria-checked`; progress bars use `role="progressbar"`
- Form fields have a visible or `sr-only` label (`htmlFor`) or an `aria-label`; live counters use `aria-live="polite"`
- Focus: `shadow-neo-focus` (main site), `--cc-glow-purple` (CC Club)
- Use `motion-safe:` for ambient animations; hover/press feedback ≤ 250ms with named properties (no `transition-all`)
- Check with `node assets-src/design-audit/axe/scan.cjs` (axe-core, WCAG 2.2 AA, 12 routes at 390 and 1440) against the dev server

---

## Anti-Patterns

### Main Site
- NO: `bg-white` / `#FFFFFF` — use `bg-neo-base` (#E0E5EC)
- NO: Solid hex shadows — always rgba()
- NO: Using `font-display` or `font-sans` for the hero brand name — it must be Erica One
- NO: Borders to define structure — shadows only
- NO: Using `bg-background` (#EFEFF7) for neumorphic element surfaces — use `bg-neo-base` (#E0E5EC)
- NO: `bg-card`, `bg-gradient-to-br from-background …` page shells or the legacy `shadow-neu-*` tokens on **new** pages — use `bg-neo-base` + `neo-surface` / `neo-inset` / `shadow-neo-*`
- NO: `focus:border-primary` / ring-colour borders on inputs — carve the field with `neo-inset` and focus with `focus-visible:shadow-neo-focus`
- NO: Setting `innerHTML` on a detached element to extract text from user content (it still loads images / fires handlers) — use `DOMParser` (`src/pages/Blog.tsx` `htmlToText`)

### CC Club
- NO: `--cc-accent` as card/panel background fill
- NO: Pure black (#000000, #121212) as canvas — must be #252436
- NO: `--cc-glow-purple-lg` for button hover — use `--cc-glow-btn-hover`
- NO: Borders on neumorphic CC elements
- NO: `.neu-*` classes inside `.cc-club-scope` — CC scope uses only `.cc-*` tokens
- NO: `border: 1px solid …` on **any** CC element (cards, chips, inputs, badges, count pills) — depth comes from shadows; use `.cc-chip` for badges and `.cc-input` for fields
- NO: Hard-coded colours (`hsl(210 18% 10%)`, `hsl(38 40% 14%)`, `hsl(160 60% 50%)`, `#000`/`#fff` fills…) — use `--cc-surface-*`, `--cc-amber`, `--cc-teal` etc. The only literals allowed are `#fff` on a dark scrim over an avatar and the printable report HTML
- NO: Coloured **fills** for status (green/red/amber buttons or banners) — status is conveyed by text/icon colour on an extruded or carved neutral surface
- NO: Selection shown by colour fill or border — selected = pressed-in (`--cc-neu-inset-*`)
- NO: Re-declaring `@keyframes spin` inside components — use `.cc-spin`
- NO: Inline `box-shadow` stacks that duplicate a primitive — use `.cc-card`, `.cc-well`, `.cc-well-deep`, `.cc-input`, `.cc-btn-action`
- NO: Reviewer actions (reject / redo) without a required feedback field

---

## File Map

| File | Purpose |
|---|---|
| `index.html` | Loads Erica One + Fredoka from Google Fonts |
| `src/index.css` | All CSS vars, shadow tokens, .cc-club-scope, animations, utility classes |
| `tailwind.config.ts` | Shadow, color, radius, keyframe, timing tokens |
| `src/pages/Index.tsx` | Landing page |
| `src/components/ui/EnrollNowButton.tsx` | Styled-components CTA button — purple neumorphic with GSAP char animation |
| `src/components/ui/CCButton.tsx` | Circular portal button — iris transition to CC Club |
| `src/components/ui/neumorphic-button.tsx` | Main site NeumorphicButton (Framer Motion) |
| `src/components/ui/neumorphic-card.tsx` | Main site NeumorphicCard |
| `src/components/home/HeroDesktop.tsx`, `HeroPhone.tsx` | First screen of the landing page from 640px up, and below it |
| `src/components/home/CourseExplorer.tsx` | Landing-page course list with price and length, plus a photo preview of the active row (lg+) |
| `src/lib/clayMotion.ts` | The entrance motion (flit, ink, photo spread) |
| `src/components/home/PageLoader.tsx` | GSAP 4-phase iris page loader |
| `src/components/home/TechPartner.tsx` | SneakyPandas credit: left-edge tab (desktop), mobile-menu row, landing-page card. Their vermilion/ink/cream stay inside the crest, the panda and the website button (`NeumorphicButton variant="vermilion"`); everything around them is standard clay |
| `src/components/layout/Navbar.tsx` | Scroll-aware neumorphic navbar |
| `src/components/layout/Footer.tsx` | Clay footer: two-column quick links (three on phones), 44px links |
| `src/components/mobile/*` | Phone-only patterns: `MobileSectionNav`, `SnapRail`, `BottomSheet`, `PersonCard`, `ReadMore`, `useActiveSection` |
| `src/components/team/*` | Visionaries (master-detail on desktop) and Experts (card grid + profile dialog); `PeopleTabsMobile` on phones. Bios are titled paragraphs (`about`) plus `facts` / `interests`, rendered by `ProfileAbout` |
| `src/components/auth/AuthCard.tsx` | Shared sign-in card for `/login` and the `/tests` gate |
| `src/components/courses/CourseFinder.tsx` | Phone course list (thumbnail rows + bottom sheet), driven by the Professional/Kids switch |
| `src/pages/Blog.tsx` | Community blog — reference light-neumorphic content page (search, validated form, draft autosave) |
| `src/components/club/CC*.tsx` | All CC Club components — always under .cc-club-scope |
| `src/components/club/CCAvatarUpload.tsx` | Shared avatar well + validated Cloudinary upload (all three dashboards) |
| `src/components/club/CCSpeechTracker.tsx` | Student speech submit / redo UI with level tabs (rendered by `CCStudentDashboard`) |
| `src/lib/ccClub.ts` | All CC Club Firestore logic: guarded workflow transitions, points, level progression, approvals |
