# One More Bite

**A portfolio-grade restaurant site with a real ordering flow and an owner CMS — built entirely on the client, with session-only data.**

[![One More Bite home page - video hero with the "Just one more bite." headline and ordering CTAs](docs/screenshots/home-hero.webp)](https://majdonemorebite.netlify.app/)

One More Bite is a fictional seasonal kitchen in Portland, Oregon. The site is a full product slice: a video-led marketing site, a browsable menu with prices and dietary filters, delivery and pickup checkout, customer accounts with order history, and an owner back office that edits the menu, orders, and site copy live.

Everything is real except the money, the kitchen, and the database. All state lives in `sessionStorage`, so every visitor gets a rich seeded restaurant to explore and a clean slate when they close the tab.

**Live preview:** [https://majdonemorebite.netlify.app/](https://majdonemorebite.netlify.app/)

| | |
|---|---|
| **Stack** | React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Zustand · Zod · React Hook Form |
| **Data** | `sessionStorage`, seeded per tab, ~4.2 MB budget |
| **Quality** | 62 unit tests · 0 ESLint warnings · Lighthouse 100 for accessibility, best practices, and SEO |
| **Bundle** | 204 kB gzip initial JS + CSS (budget: 250 kB) |

---

## What it does

### For visitors

- **Video hero with a scroll-driven hand-off.** The muted hero clip stays pinned while the rest of the page scrolls over it — the cream "Bite of the Day" section rolls up first with rounded corners. A pause/play button controls the clip, which pauses automatically once fully covered. The header flips from transparent-on-video to solid cream the moment the page scrolls, so the nav never fights the headline.
- **Bite of the Day** — a daily featured dish with price, dietary tags, and a one-tap add to order. The owner can override it per date from the CMS.
- **Three clear paths** below the hero: browse the menu, start an order, or find a location.
- Full marketing page: story, popular dishes, delivery steps, awards, gallery, a locations preview, and a newsletter sign-up.

### For customers

- Browse 21 dishes across 5 categories with search, category tabs, and dietary filters (vegan, vegetarian, gluten-free, spicy).
- Dish detail dialog with description, allergens, dietary tags, and quantity.
- Cart drawer with live totals, then a checkout that supports **delivery or pickup**, ASAP or scheduled timing, tip presets, and a demo payment step.
- Validation with inline, screen-reader-friendly errors; free delivery over $60, $25 minimum, $4.99 delivery fee.
- Order confirmation with a live status timeline (demo orders advance automatically), plus an account area with order history, saved addresses, and profile editing.

### For the owner

- Dashboard with today's counts: dishes, featured items, orders, revenue.
- **Menu manager**: search and filter the table, toggle availability inline, reorder, and open any dish for a full editor (price, description, category, dietary tags, photo upload, visibility).
- **Categories**: add, rename, reorder, and delete.
- **Orders**: filter by status, open a drawer with the full receipt, and advance or cancel the order — the customer's timeline updates.
- **Bite of the Day**: pick a date and a dish, or clear the override.
- **Content**: edit brand copy, hero text, announcements, hours, and contact details with a dirty-state guard.
- **Data & settings**: storage meter, JSON export/import, and reset-to-seed.

---

## Try it

Visit the live site at **[majdonemorebite.netlify.app](https://majdonemorebite.netlify.app/)** — no install needed and nothing leaves your browser.

Or run it locally:

```bash
npm install
npm run dev     # http://localhost:5173
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | `demo@onemorebite.com` | `Demo1234!` |
| Owner | `owner@onemorebite.com` | `Owner1234!` |

You can also register a brand-new account — it is stored in this tab only.

### Five-minute reviewer script

1. **Home** — watch the hero, scroll once to see the section slide over the video. Note the header turning solid.
2. **Menu** — filter to *Vegan*, open a dish, add two items. Open the cart, then checkout.
3. **Checkout** — leave the address blank to see validation, then switch to pickup, add a tip, and place the order. Follow the confirmation timeline.
4. **Account** — sign in as the demo customer and open *Orders* to see history and the order you just placed.
5. **CMS** — sign in as the owner, open *Menu*, edit a price, and watch it change on `/menu`. Then try *Bite of the day* and *Content*. Finally, *Data & settings* → *Reset everything* to restore the seed.

> Tip: open a second tab. Each tab has its own independent session, so you can keep the owner view and the customer view side by side.

---

## Screenshots

| Menu | Checkout |
|---|---|
| ![Menu](docs/screenshots/menu.webp) | ![Checkout](docs/screenshots/checkout.webp) |

| Owner dashboard | Menu manager |
|---|---|
| ![Owner dashboard](docs/screenshots/admin-dashboard.webp) | ![Menu manager](docs/screenshots/admin-menu.webp) |

---

## Architecture

```
src/
├── app/            # router, guards, lazy-route helper, error boundary
├── components/     # layout shell (header, footer, cart drawer) + UI primitives
├── data/
│   ├── schema.ts   # types, Zod schemas, constants, storage keys
│   └── seed/       # menu, categories, locations, site copy, sample orders
├── features/       # one folder per product area (home, menu, checkout, admin, …)
├── hooks/          # usePageMeta, useClock, useAppLifecycle
├── lib/            # money, hours/timezone, orders, validation, crypto, storage
├── store/          # Zustand stores + selectors
├── styles/         # Tailwind theme tokens and layered base/components CSS
└── test/           # Vitest setup and unit tests
```

### Routing

The home route is eager (it owns the LCP video); every other route is code-split through a small `lazyRoute()` helper.

| Route | Access |
|---|---|
| `/`, `/menu`, `/locations`, `/about` | Public |
| `/order`, `/order/confirmation/:orderId` | Public (checkout works without an account) |
| `/login`, `/register` | Guests only |
| `/account`, `/account/orders`, `/account/orders/:id`, `/account/addresses`, `/account/profile` | Signed-in customers |
| `/admin`, `/admin/menu`, `/admin/menu/:itemId`, `/admin/categories`, `/admin/orders`, `/admin/bite`, `/admin/content`, `/admin/settings` | Owner only |
| `*` | 404 with real navigation |

### State

Five Zustand stores. Four persist to `sessionStorage`; `ui` is in-memory only:

| Store | Persists | Holds |
|---|---|---|
| `catalog` | `omb:v1:catalog` | Dishes, categories, locations, site content, Bite overrides |
| `account` | `omb:v1:account` | Users, session, orders, saved addresses, newsletter list |
| `cart` | `omb:v1:cart` | Line items only — the delivery/pickup choice lives in checkout state, not storage |
| `images` | `omb:v1:images` | Uploaded photos as compressed data URLs |
| `ui` | — | Toasts, drawers, dialogs (ephemeral) |

Derived data (totals, open-now, cart count) lives in selectors, not in components, so price rules are defined once and unit-tested.

### Persistence

```ts
omb:v1:meta      // schema + seed version, timestamps
omb:v1:catalog   // menu, categories, locations, content
omb:v1:account   // users and the current session
omb:v1:cart      // the active order
omb:v1:images    // uploaded photos (data URLs)
```

On first load `ensureSession()` writes a complete seed. Every mutation persists its slice. Because the store is `sessionStorage`, closing the tab discards everything: no cookies, no `localStorage`, no server.

Why session-only? The brief asked for a demo that resets when the site is closed. It also removes any expectation that this is a real business: there is no durable personal data, no account recovery, and no way to leak one visitor's edits into another's session.

---

## Quality

### Lighthouse 13.4 (mobile emulation, production build served locally)

| Page | Accessibility | Best practices | SEO |
|---|---|---|---|
| `/` | 100 | 100 | 100 |
| `/menu` | 100 | 100 | 100 |
| `/order` | 100 | 100 | 100 |
| `/admin/menu` | 100 | 100 | 100 |
| `/admin/content` | 100 | 100 | 100 |

Performance is tracked against the budgets below (initial bundle, video, images) rather than included in the table above; the numbers above are the three categories audited on every page.

Two real issues were found and fixed by the audit:

- **CSS layering.** Base resets were unlayered, so `a { color: inherit }` beat every Tailwind text utility on links. All base styles now live in `@layer base` and component classes in `@layer components`.
- **Accessible names.** The wordmark link announced as "One More Bite, home" while showing "one more bite."; the visible text is now hidden from assistive tech and paired with a matching `sr-only` label.

### Tests

```bash
npm test          # 62 tests, 9 files
npm run typecheck
npm run lint
npm run build
```

Coverage focuses on logic that is easy to get subtly wrong:

- money and order totals (fees, free-delivery threshold, tips, rounding)
- timezone-aware hours and "open now" across DST boundaries
- order state machine (allowed transitions, terminal states, order-number collisions)
- Bite of the Day resolution and overrides
- Zod form validation and error messages
- PBKDF2 hashing and verification
- storage hydration, migration, and reset
- store behaviour (cart merge, stale-line pruning, availability changes, catalog CRUD)
- schema-guarded saves (invalid catalog/account mutations never reach storage) and the upload cap with photo replacement

### Accessibility

- Skip link, one `h1` per page, landmarks, and visible focus rings on both light and dark surfaces.
- Native `<dialog>` for every overlay, so Escape and focus trapping come from the platform.
- All icon-only buttons have labels; live regions announce toasts and cart changes.
- Reduced-motion support disables the hero's scroll-driven zoom and page transitions; the muted clip has a visible pause/play button and pauses while hidden behind the page.
- Lighthouse accessibility is 100 on the audited pages; no serious axe violations.

### Performance

- Route-level code splitting: 204 kB gzip for the initial route including CSS.
- Hero video is 1.3 MB, muted, loops while visible, pauses when covered, and has a 70 kB poster plus a still-image fallback if playback fails.
- All images are local WebP at fixed dimensions with `loading="lazy"` below the fold.
- Fonts are self-hosted via `@fontsource` with `font-display: swap`.
- Zero third-party requests at runtime.

---

## Decisions and trade-offs

| Decision | Why |
|---|---|
| **TypeScript 6.0.3, not 7** | `typescript-eslint` 8.x hard-fails on TS ≥ 7. Pinned the newest supported compiler rather than disabling type-aware linting. |
| **ESLint 9.39.5, not 10** | `eslint-plugin-jsx-a11y` caps its peer range at ESLint 9. |
| **Session storage over a backend** | The brief is explicitly a client-side demo. It keeps the project deployable as static files and makes the "closes and resets" behaviour literal. |
| **PBKDF2-SHA256 demo auth** | Passwords are never stored in plaintext, even in a demo. Iterations are 150k, and the demo accounts ship with precomputed hashes. This is not production auth: there is no server and no email verification, and the only rate limiting is a per-tab in-memory pause after five failed sign-in attempts (not a real server-side control). |
| **Images as compressed data URLs** | Uploaded photos survive reloads inside the same tab without a storage service. Capped at 6 uploads and compressed client-side to stay inside the ~4.2 MB session budget. |
| **Native `<dialog>`** | Free focus trapping, inertness, Escape handling, and a real backdrop — less custom code than a portal-based modal. |
| **Dish dialog closes on add** | On mobile, closing immediately keeps the "add to order" flow fast; the toast confirms what happened and the cart badge updates. |
| **No payments** | The card step is labelled as a demo. No card fields are collected or persisted. |

Full planning documents — product brief, data contracts, phase tasks, and the QA matrix — live in [`.opencode/plans/`](.opencode/plans/README.md).

---

## Run locally

**Requirements:** Node 20.19+ or 22.12+ (Vite 8), npm 10+.

```bash
npm install
npm run dev          # dev server on :5173
npm run typecheck    # tsc --noEmit
npm run lint         # eslint .
npm test             # vitest run
npm run test:watch
npm run build        # typecheck + production build to dist/
npm run preview      # serve the production build
npm run format       # prettier
```

### Asset scripts

Source photography and video are optimized ahead of time, not at build time:

```bash
node scripts/optimize-images.mjs           # src/assets/photos/*.jpg -> WebP
node scripts/compress-video.mjs clip.mp4   # -> hero.mp4 + hero-poster.jpg/.webp
node scripts/make-og.mjs                   # -> public/og-image.jpg (1200×630)
```

The original multi-megabyte video is not committed; pass any local MP4 to `compress-video.mjs`.

---

## Deploy

The app is a static SPA. Build with `npm run build` and serve `dist/`.

- **Netlify** — [`netlify.toml`](netlify.toml) sets the build command, publish directory, and Node version; [`public/_redirects`](public/_redirects) handles deep links and [`public/_headers`](public/_headers) sets caching and security headers.
- **Vercel** — [`vercel.json`](vercel.json) is included: SPA rewrites, immutable asset caching, and security headers.
- **Any static host** — configure a catch-all rewrite to `/index.html`.

### Deploying to Netlify

No environment variables, build plugins, or extra configuration are needed.

**Git integration (recommended)**

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In Netlify choose **Add new project → Import an existing project** and pick the repository.
3. Accept the detected settings — [`netlify.toml`](netlify.toml) supplies `npm run build`, publishes `dist/`, and pins Node 22.12.0. Click **Deploy**.
4. Pushes to the main branch deploy to production; pull requests get deploy previews.

**Netlify CLI**

```bash
npx netlify-cli login
npx netlify-cli init            # link an existing site or create a new one
npx netlify-cli deploy --build --prod
```

**Netlify Drop (no Git)**

Run `npm run build`, then drag the `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop). Vite copies `_headers` and `_redirects` into `dist/`, so they travel with the upload.

This project is deployed at **https://majdonemorebite.netlify.app/**, and its static metadata is already set to that origin in [`public/sitemap.xml`](public/sitemap.xml), [`public/robots.txt`](public/robots.txt) (`Sitemap:` line), and [`index.html`](index.html) (JSON-LD `url`/`menu`, `og:url`, `og:image`, `twitter:image`). If you attach a custom domain later, replace those URLs and redeploy. At runtime, canonical/OG URLs and images are derived from `window.location.origin`, so JS-capable crawlers always see the real origin immediately.

Security headers shipped in both host configs:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; media-src 'self'; font-src 'self'; connect-src 'self';
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
```

CI runs typecheck → lint → test → build on every push and pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Netlify runs the same build command in its own environment, so a green CI run and a successful Netlify deploy use identical steps.

---

## With a real backend

This project deliberately stops at the browser. The next layer would be:

- **Auth** — real sessions, email verification, password reset, and role-based access on the server.
- **Database** — Postgres for menu, orders, and accounts; Prisma or Drizzle for typed queries.
- **Payments** — Stripe Checkout or Payment Intents, with webhooks as the source of truth for order status.
- **Images** — object storage (S3/R2) with signed uploads and server-side resizing.
- **Orders** — a kitchen display, real status transitions, and email/SMS notifications.
- **Locations** — Google Maps embeds, geocoding, and delivery-zone validation against a real polygon.
- **Delivery** — integration with a dispatch provider, live driver tracking, and quotes by distance.
- **CMS** — the current owner tools map cleanly onto an API; add optimistic updates and audit history.
- **Analytics & monitoring** — privacy-friendly page views, error tracking, and Core Web Vitals field data.

---

## Credits and limitations

**Media.** Food, interior, and gallery photography comes from [Unsplash](https://unsplash.com) and is bundled locally as optimized WebP files; the hero clip comes from [Pexels](https://www.pexels.com). Both are used under their respective free licences for this portfolio demo. Replace them before any commercial use, and check each licence individually.

**Fonts.** [DM Sans](https://fonts.google.com/specimen/DM+Sans) and [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) are self-hosted via `@fontsource` under the SIL Open Font License.

**Content.** The restaurant, menu, staff, locations, awards, and reviews are fictional. Prices are in USD. Sample orders are labelled "Sample" in the CMS.

**Known limitations**

- **SPA SEO.** Pages are client-rendered; crawlers that do not execute JavaScript see only the static `index.html` metadata. Titles, descriptions, canonical links, and `robots` directives are managed at runtime, and `Restaurant` JSON-LD is inlined in `index.html`. A production build should prerender the four public routes.
- **Session scope.** Data is per tab. Reloading keeps it; closing the tab (or resetting) discards it. Duplicating a tab copies the storage snapshot.
- **Storage quota.** The session budget is ~4.2 MB, dominated by uploaded images. The CMS shows a storage meter and blocks uploads past 6 images.
- **Demo auth and checkout.** No real accounts, payments, emails, or kitchen. Do not enter real card data (there are no card fields).
- **No server-side validation.** Zod runs in the browser, so the CMS and checkout trust the client by design.

---

<p align="center"><sub>Built as a portfolio piece. The plan documents in <code>.opencode/plans/</code> record every decision and deviation.</sub></p>
