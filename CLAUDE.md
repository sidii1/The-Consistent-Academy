# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server on port 8080 (`vite.config.ts`)
- `npm run build` — runs `node scripts/generate-sitemap.mjs` (writes `public/sitemap.xml` and `public/llms.txt`), `vite build`, then `node scripts/postbuild-seo.mjs` (writes a static `dist/<route>/index.html` per public URL with its own meta tags, JSON-LD and plain-HTML content for crawlers/AI). The route list is `STATIC_ROUTES` in `src/seo/routes.ts` plus one URL per course in `src/data/courses.ts`; add new public pages there (and in `src/App.tsx`).
- Images: put new photos in `public/` as resized WebP (`node scripts/optimize-images.mjs` converts the known folders; originals go to the git-ignored `assets-src/`). Never add raw camera/PNG exports.
- `npm run lint` — ESLint for the frontend
- `npm run preview` — serve the production build
- Cloud Functions (`functions/`, separate package, Node 24): `npm --prefix functions run build | lint | serve | deploy`

There is no test runner configured. Use npm (`package-lock.json`).

## Architecture

Vite + React 18 + TypeScript SPA (path alias `@` → `src/`), styled with Tailwind + shadcn/ui and a custom neumorphic system. Deployed on Vercel (`vercel.json` rewrites `/api/*` to serverless functions and everything else to `index.html`).

Backend is split across three places:
- **Firebase Firestore + Auth** is the sole data store, accessed directly from the client via `src/lib/firebase.ts`. No Firebase Storage — uploads go to **Cloudinary** (`uploadToCloudinary()` in `src/lib/utils.ts`, cloud name from `VITE_CLOUDINARY_CLOUD_NAME`) and the resulting URL is stored in Firestore.
- **Vercel API routes** in `api/` (`contact`, `lbfp-enquiry`, webinars, Razorpay payments; `account` suggests company names and checks email codes on the sign-up forms) send email through Resend using the server-only `RESEND_API_KEY`. Non-`VITE_` env vars must never be referenced from `src/`. Prices and receipts live in `src/shared/`, which `api/` imports too, so keep it free of browser-only code and `@/` imports.
- **Firebase Cloud Functions** in `functions/src/index.ts` for Firestore-triggered logic (e.g. `sendBlogForApproval`, using nodemailer).

Mobile-only (below `md`) patterns live in `src/components/mobile/` (`MobileSectionNav`, `SnapRail`, `BottomSheet`, `PersonCard`, `ReadMore`, `useActiveSection`); reuse them instead of stacking long content on phones. Fixed page furniture listens to `body[data-sticky-cta]` / `body[data-menu-open]`.

Routing is in `src/App.tsx` (`AnimatedRoutes`; lazy pages are listed in `src/components/app/pages.ts`, page transitions in `src/lib/pageMove.ts`). The admin panel is one page, `/admin?section=…`, wrapped in `AdminRoute`: the shell and section list are in `src/pages/AdminDashboard.tsx`, one panel per section in `src/components/admin/`, built from the primitives in its `ui.tsx` and themed by `.admin-scope` in `src/index.css`. `/club` (the CC Club portal) is standalone: no main navbar, self-managed auth gate, and a separate dark "warm clay" theme scoped under `.cc-club-scope`; the rest of the site uses the light cool-clay theme.

### CC Club module
Role-based (`club_role` in `cc_users`: Student, President, Vice President, Team Leader, Event Team, Trainer) gamification and review system. All Firestore logic lives in `src/lib/ccClub.ts`; UI in `src/components/club/` with one dashboard per role (President → `CCPresidentDashboard`, Trainer → `CCTrainerDashboard`, everyone else → `CCStudentDashboard`). Speeches and meeting videos move through a `workflowState` pipeline: student submits → President validates/rejects → Trainer evaluates or sends back for redo. Every transition goes through a guarded Firestore transaction (`transitionDoc`) so items can't be reviewed twice; approving a speech credits the student *and* the college President and re-checks level progress (`syncLevelProgress`) in `evaluateSpeechByTrainer`. Use `getSpeechDisplayStatus()` / `getEffectiveWorkflowState()` rather than reading `status` directly. President and Trainer accounts require admin approval (`approvalStatus`, `APPROVAL_REQUIRED_ROLES`) via `AdminDashboard`. Collections: `cc_users` (+ sub-collection `cc_users/{uid}/cc_speeches`), `cc_meeting_reports`, `cc_meeting_videos`; other collections are `blogs` (TipTap rich text, user-submitted → admin-approved) and `users` + `testResults` (test accounts and attempts: `src/lib/testAccount.ts`, `src/lib/saveTestResult.ts`). Style CC Club UI with the `.cc-*` classes (`cc-card`, `cc-well`, `cc-input`, `cc-btn-action`…) documented in `docs/DESIGN_REFERENCE.md`, not ad-hoc inline colours/borders.

## Reference docs in repo

- `docs/RESEND_AND_VERCEL_SETUP.md` — manual setup steps for email sending, sign-up codes, the daily cron, the Firestore rules and Google sign-in.
- `docs/ARCHITECTURE.md` — full Firestore schemas, env var table, and the complete CC Club workflow diagrams. Read before changing `ccClub.ts` or schemas.
- `DESIGN.md` — short design-system rules; `docs/DESIGN_REFERENCE.md` is the full, authoritative reference (neumorphic tokens, fonts, light vs. club dark mode, CC Club primitives). Consult before styling; shared neumorphic components are in `src/components/ui/` (`neumorphic-*`, `CCButton`, `EnrollNowButton`).

## Notes

- `firestore.rules` is the source of the live Firestore rules; they are published separately from the site.
- `.env` and `serviceAccountKey.json` are present locally and hold secrets; never commit or print them.
- `.env.example` lists every env var name; server-only keys (e.g. `RESEND_API_KEY`) are used in `api/` only.

## Frontend changes

After a UI change, verify it in the browser (Claude in Chrome tools) instead of relying on `tsc`/eslint alone:
make sure `npm run dev` is running (port 8080), open the affected route on `http://localhost:8080` in a new tab,
and check it once at desktop width and once at mobile width. Prefer reading page text / console errors over
screenshots where that answers the question, and take only the screenshots needed. If no browser tool is connected, say so rather than claiming the change was viewed.
Work by spinning up multiple parallel subagents whenever possible, in order to speed things up, ensuring that they do not conflict or cause chaos.
