# Implementation notes

What shipped, where it differs from the plan, and why.

## Deviations

| Plan said | Shipped | Reason |
|---|---|---|
| TypeScript 7.0.2 | **TypeScript 6.0.3** (exact pin) | `typescript-eslint` 8.73 hard-fails on TS ≥ 7 (`typescript-eslint does not support TS 7.0`). Pinned the newest supported compiler instead of disabling type-aware linting. |
| ESLint 10 | **ESLint 9.39.5** with `@eslint/js@9.39.5` | `eslint-plugin-jsx-a11y@6.10.2` caps its peer range at ESLint 9. |
| React Hooks `recommended` config | Only `rules-of-hooks` + `exhaustive-deps` | The React Compiler rules bundled in react-hooks v7 report false positives because the compiler is not enabled. |
| Sentinal-based header theme | Header is transparent only at the very top of `/`, solid after 8 px of scroll | The bottom sentinel never entered the viewport at scroll 0, so the transparent state never activated; once fixed, the hero headline still slid under a transparent bar. |
| `page meta` (title/description) | Title, description, OG title/description/URL, canonical, and `robots` | P9-T3 requires canonical and `noindex`; both are derived at runtime from `window.location`. |
| Dish dialog stays open after add | Closes immediately | Faster repeat adding on mobile; the toast and cart badge confirm the action. |
| Backdrop-click dismissal | Pointer-only shortcut | The close button and native Escape provide keyboard access; suppressed inline with a comment. |
| Order auto-advance | 30 s ticker that stops once an owner/customer sets a status | Keeps the demo alive without fighting manual status changes. |
| Source video committed | Source clip not committed; `scripts/compress-video.mjs <file>` takes a path | Keeps the repo lean (~40 MB of template media removed). |
| Hero pinned by a taller section + negative-margin overlay | Hero is `sticky top-0` behind the whole home page; all later sections sit in a `relative z-10` wrapper and scroll over it | The sticky child only stays pinned for the section's extra height, so the overlay ended almost immediately. Pinning inside `<main>` keeps the video truly static while every section passes over it. |
| No hero autoplay under reduced motion | Muted clip autoplays with a visible pause/play button; reduced motion still disables the scroll zoom | The clip looked broken for visitors with reduced motion enabled. A user-accessible pause control covers the motion concern, and playback pauses while the hero is covered. |

## Quality gates (last run)

| Gate | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | pass, 0 warnings |
| `npm test` | 62 tests / 9 files pass |
| `npm run build` | pass |
| Initial JS + CSS | 204 kB gzip (budget 250 kB) |
| Lighthouse 13 (mobile) | 100 for Accessibility, Best practices, and SEO on `/`, `/menu`, `/order`, `/admin/menu`, `/admin/content` |
| `npm audit` | 0 vulnerabilities |

## Post-audit hardening

A read-only review audit found three blockers and several smaller issues; all were fixed before release:

- **URL safety.** Links in site content and `mapUrl` accept only internal paths (`/…`, never `//…`) or full `https://` URLs, enforced in the Zod schemas, content forms, and location editor. `AppLink` renders internal paths through React Router and external links with `noopener noreferrer`.
- **Schema-guarded saves.** `catalog.save()` and `account.save()` validate with `safeParse` before persisting, so an invalid mutation can never poison storage and trigger a full catalog reseed on the next load. Backup import snapshots all three slices and rolls back on partial failure.
- **Photo lifecycle.** Replacing or removing a saved photo no longer deletes it immediately; deletion waits until the dish is saved, so cancelling keeps the original. Unsaved uploads are cleaned up on save/discard/unmount, orphaned uploads from an abandoned edit are pruned at boot, and replacing a photo at the 6-upload cap is now possible.
- **Stale cart lines.** Lines for dishes that no longer exist are pruned at boot, on a catalog change, and on the 30 s tick; the cart badge counts only real lines.
- **Checkout availability.** Fulfillment modes with no enabled location are hidden, and delivery no longer falls back to a pickup-only location. Submit-time ZIP/slot errors move focus to the field.
- **Accessibility.** A shared `useRouteFocus` hook focuses each layout's `<main>` after client-side navigation (public and admin, including layout crossings); the newsletter and dark coverage inputs have visible focus; the mobile nav trigger declares a dialog popup; stacked dialogs share a reference-counted scroll lock; reduced motion disables the hero's scroll-driven animation; the hero video has a pause/play control, goes inert once covered, and pauses while hidden.
- **Metadata.** `og:image` / `twitter:image` are absolute at runtime; JSON-LD includes `url`, `menu`, and `sameAs`; an `apple-touch-icon.png` exists.
- **Seed images.** Seed keys now include the folder (`food/vegetables` vs `space/...`), and `SEED_VERSION` was bumped to 2 so existing sessions reseed cleanly.

## Known follow-ups

- Prerender the four public routes for crawlers that do not execute JavaScript.
- Netlify config is ready (`netlify.toml`, plus `public/_redirects` and `public/_headers`); after the first deploy, replace `https://one-more-bite.example` in `public/sitemap.xml` and the static fallbacks in `index.html`, and re-add the `Sitemap:` line to `public/robots.txt`.
- Replace demo photography before any commercial use.
- A real backend (auth, Postgres, Stripe, object storage, delivery provider) per the roadmap in the README.
