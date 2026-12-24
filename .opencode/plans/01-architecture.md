# 01 — Architecture

## 1. Current state

| Concern | Today | Target |
|---------|-------|--------|
| Build | Create React App (`react-scripts` 5.0.1) | Vite + React 19 |
| Language | JavaScript + JSX | TypeScript (strict) |
| Styling | Global CSS + Emotion in `Navbar` | Tailwind CSS v4 + CSS-variable tokens |
| Routing | None | React Router v7 |
| State | None | Zustand stores |
| Data | Two hard-coded arrays in `constants/data.js` | Typed seed + session persistence |
| Pages | Placeholder containers | Home, Menu, Order, Confirmation, Locations, About, Account, Auth, Admin, 404 |
| Media | Mixed local assets; reference hotlinks Unsplash | All local, compressed, typed registry |
| Tests | None | Vitest + RTL + axe + Playwright smoke |
| Deploy | CRA `build/` | Vite `dist/` + SPA rewrites |

The design reference in `html.txt` / `css.txt` is treated as the visual source of truth for the public site. The old Gericht containers are not extended; they are replaced.

## 2. Target stack

Pin exact versions in `package.json` at implementation time; these are the intended families.

| Layer | Choice | Notes |
|-------|--------|-------|
| Runtime | React 19 + React DOM 19 | Already present |
| Build | Vite (current stable) + `@vitejs/plugin-react` | CRA removed |
| Language | TypeScript 5.x, `strict: true` | Domain types in `src/data/schema.ts` |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` | `@theme` tokens; no `tailwind.config.js` needed |
| Class utils | `clsx` + `tailwind-merge` | `cn()` helper |
| Routing | React Router v7 (`createBrowserRouter`) | Lazy route modules |
| State | Zustand 5 | Three persisted stores + one UI store |
| Validation | Zod (current stable) | Storage hydration, forms, import |
| Forms | React Hook Form + `@hookform/resolvers` | Checkout and CMS forms |
| Icons | `lucide-react` | Tree-shaken |
| Tests | Vitest + jsdom + Testing Library + `jest-axe` | Playwright optional E2E |
| Lint/format | ESLint 9 flat config + Prettier | `jsx-a11y`, `react-hooks`, TS rules |
| CI | GitHub Actions | typecheck → lint → test → build |
| Hosting | Vercel or Netlify | SPA rewrite + cache headers |

Removed: `react-scripts`, `@emotion/*`, `web-vitals`, `@testing-library/user-event` v13 (upgrade to v14+), CRA `eslintConfig` block.

## 3. System diagram

```
┌──────────────────────────── Browser tab ────────────────────────────┐
│                                                                     │
│  main.tsx ──► BootGate ──► initializeSession()                       │
│                  │               │                                  │
│                  │               ├─ read/validate sessionStorage     │
│                  │               ├─ seed if empty/corrupt            │
│                  │               └─ hydrate stores                   │
│                  ▼                                                   │
│  RouterProvider ──► PublicLayout ──► Home / Menu / Order / …         │
│                  ├─► AccountLayout ──► profile / orders / addresses  │
│                  └─► AdminLayout ────► dashboard / menu / orders / … │
│                                                                     │
│  Stores: catalog │ account │ cart │ ui                               │
│      │                │        │      (ephemeral)                    │
│      └──────┬─────────┴────────┘                                    │
│             ▼                                                       │
│  persistence adapter (Zod-validated, debounced, quota-guarded)       │
│             │                                                       │
│             ├─ omb:v1:catalog   ─┐                                  │
│             ├─ omb:v1:account    │  sessionStorage                  │
│             ├─ omb:v1:cart       │  (cleared when tab closes)       │
│             ├─ omb:v1:images     │                                  │
│             └─ omb:v1:meta      ─┘                                  │
│                                                                     │
│  Bundled assets: fonts, dish photos, hero video, poster, icons       │
└─────────────────────────────────────────────────────────────────────┘
```

There is no network dependency at runtime except the static host serving the bundle.

## 4. Rendering & routing

- **Rendering:** client-side SPA. The home route is loaded eagerly for the hero LCP; every other route is lazy.
- **Router:** `createBrowserRouter` + `RouterProvider`. Route-level `errorElement` and a global error boundary.
- **Scroll:** React Router `ScrollRestoration`; hash links use a custom smooth-scroll helper that offsets for the sticky header.
- **Metadata:** React 19 hoists `<title>` and `<meta>` rendered by route components. A `PageMeta` helper keeps it consistent. Static defaults and JSON-LD live in `index.html`.

### Route map

| Path | Page | Guard | Lazy | Notes |
|------|------|-------|------|-------|
| `/` | Home | — | no | Hero, Bite of the Day, actions, story, popular, delivery, gallery, locations preview, newsletter |
| `/menu` | Menu | — | yes | `?category=&q=&diet=&sort=&item=` |
| `/order` | Checkout | — | yes | Empty-cart state if no lines |
| `/order/confirmation/:orderId` | Confirmation | — | yes | Session-scoped; 404-style fallback if missing |
| `/locations` | Locations | — | yes | Cards, hours, coverage checker, map panel |
| `/about` | About | — | yes | Story, chef, values, gallery |
| `/login` | Auth (login tab) | guest only | yes | Redirects authenticated users |
| `/register` | Auth (register tab) | guest only | yes | Same page component |
| `/account` | Account overview | user | yes | Profile summary, recent orders |
| `/account/orders` | Order history | user | yes | List + status |
| `/account/orders/:orderId` | Order detail | user | yes | Owner of order or same session |
| `/account/addresses` | Addresses | user | yes | CRUD |
| `/account/favorites` | Favorites (stretch) | user | yes | Optional |
| `/admin/login` | Owner login | guest only | yes | Reuses auth page with owner intent |
| `/admin` | Dashboard | owner | yes | KPIs, recent orders, quick actions |
| `/admin/menu` | Menu manager | owner | yes | Table/grid, filters, toggles |
| `/admin/menu/new` | Dish editor | owner | yes | Create |
| `/admin/menu/:itemId` | Dish editor | owner | yes | Edit |
| `/admin/categories` | Category manager | owner | yes | CRUD + order |
| `/admin/orders` | Orders manager | owner | yes | Filters, detail, status |
| `/admin/content` | Site content | owner | yes | Hero, story, hours, locations, delivery, social |
| `/admin/settings` | Data & settings | owner | yes | Export/import/reset/storage |
| `*` | Not found | — | yes | Friendly 404 + links |

**Guards**

- `RequireUser`: unauthenticated → `/login` with `state.from` (validated as an internal path).
- `RequireOwner`: non-owner → `/admin/login`; authenticated customer sees an “owner access required” page with a sign-out option.
- Guest-only auth routes redirect authenticated users to `/account` or `/admin`.

## 5. State architecture

### Stores

| Store | Owns | Persisted | Write frequency |
|-------|------|-----------|-----------------|
| `catalog` | site content, delivery config, locations, categories, menu items, Bite-of-the-Day overrides | `omb:v1:catalog` | Low (CMS edits) |
| `account` | users, current user id, orders, newsletter emails, favorites | `omb:v1:account` | Medium (auth, orders) |
| `cart` | cart lines only | `omb:v1:cart` | High (quantity changes) |
| `ui` | dialogs, drawers, toasts, admin sidebar, undo buffer | none | Ephemeral |

Images are persisted separately (`omb:v1:images`) so catalog writes never re-serialize megabytes of base64.

### Rules

- Stores expose **actions** (verbs) and **selectors** (pure reads). Components never write storage directly.
- Cross-store reads happen in hooks (`useCartPricing`, `useBiteOfDay`, `useOrderProgress`), not inside store actions, unless the action needs a snapshot (e.g., placing an order reads cart + catalog).
- Derived values are computed, never stored: totals, filters, open-now, dashboard KPIs.
- Persistence is a subscription outside React. Catalog/account/images writes are synchronous on save (so the CMS can report success/failure); cart writes are debounced 200 ms and flushed on `pagehide`/`visibilitychange`.
- CMS and public pages use the **same** catalog store, so changes are immediate.

### Why not one store?

One store with one persisted blob would rewrite all images whenever a quantity changes. Splitting catalog/account/cart keeps hot writes small and makes hydration/migration per-slice.

## 6. Persistence architecture

### Keys and payloads

| Key | Payload | Validation |
|-----|---------|------------|
| `omb:v1:meta` | `{ schemaVersion, seedVersion, createdAt, lastActiveAt }` | Zod |
| `omb:v1:catalog` | `{ site, locations, categories, items, biteOverrides }` | Zod |
| `omb:v1:account` | `{ users, currentUserId, orders, newsletter, favorites }` | Zod |
| `omb:v1:cart` | `{ lines: [{ itemId, qty }] }` | Zod |
| `omb:v1:images` | `{ [imageId]: { fullDataUrl, thumbDataUrl, width, height, bytes, alt, createdAt } }` | Zod |

Namespace prefix `omb:v1:` is centralized in `src/lib/storage/keys.ts`. Bump `v1` only for breaking changes; otherwise use `meta.schemaVersion` migrations.

### Boot sequence (L3)

1. `main.tsx` mounts `<App />`; global CSS and fonts are imported first.
2. `<BootGate>` shows a branded skeleton (no spinner-only screen) while `initializeSession()` runs.
3. `initializeSession()`:
   1. Read `omb:v1:meta`.
   2. If missing → `seedSession()`: write catalog, account (users + 3 sample orders), empty cart, empty images, and meta with current `schemaVersion`/`seedVersion`.
   3. If present and `schemaVersion < CURRENT` → run migrations in order; if a migration fails, reseed that slice.
   4. Validate each key with its Zod schema. On failure: log a dev-only warning, remove the bad key, reseed that slice. Never crash the app.
   5. Hydrate the stores with validated data.
   6. Resolve `currentUserId`; if the user no longer exists, sign out.
   7. Prune cart lines whose item was deleted; clamp quantities for unavailable items; record a one-time notice for the UI.
   8. Mark boot complete; render the router.
4. Persistence subscriptions start **after** hydration to avoid overwriting seed data with empty initial state.
5. `pagehide` / `visibilitychange(hidden)` flush pending debounced writes synchronously.

### Clearing semantics

- `sessionStorage` is per-tab and is cleared by the browser when the tab/window closes. This is the primary “delete after closing” mechanism — no `beforeunload` prompt.
- A duplicated tab copies sessionStorage; the two tabs then diverge. Documented, not “fixed”.
- Browser crash/session restore can retain sessionStorage. The footer and CMS provide **Reset demo data**.
- `resetAll()` removes all `omb:v1:*` keys and reseeds. `resetContent()` reseeds catalog only. `resetEverything()` also clears users/orders and signs out.

### Quota guard (L3)

- `estimateBytes(value) = new Blob([JSON.stringify(value)]).size` (fallback: string length × 2).
- Before writing an upload or import, check `usage() + delta < BUDGET` (default 4.2 MB of a ~5 MB budget).
- Wrap `setItem` in `try/catch`. On `QuotaExceededError`: do not mutate state, show a toast with actions “Remove a photo” / “Reset demo”.
- CMS shows a usage meter with thresholds: green < 60%, amber < 85%, red ≥ 85%.

### Seed-on-first-visit

Every new tab session starts from the same curated seed, so a first-time reviewer always sees a finished restaurant. Reloads keep their edits because sessionStorage survives reload. This directly satisfies “starter data before they experiment” + “deleted after closing”.

## 7. Image strategy

### Seed images

- Bundled in `src/assets/` and imported through a typed registry (`src/data/assets.ts`).
- Vite fingerprints them; no runtime network calls.
- Ship WebP at display sizes; keep originals out of the bundle if large.

### CMS uploads (L3)

1. Accept `image/jpeg`, `image/png`, `image/webp`; reject others.
2. Reject source files > 8 MB.
3. Decode with `createImageBitmap` (fallback: `Image` + canvas).
4. Resize longest edge to 1400 px; produce a 480 px thumbnail.
5. Encode WebP quality 0.80 (fallback JPEG 0.82); step quality down to 0.7 if over budget.
6. Targets: full ≤ 350 KB, thumb ≤ 60 KB; hard cap 6 stored uploads.
7. Convert to data URLs and store under `omb:v1:images`; the catalog stores only `{ kind: 'upload', imageId, alt }`.
8. Display thumbs in grids/CMS tables, full image in detail/lightbox.
9. On quota failure: reject with a plain-language error and keep the previous image.
10. Deleting/replacing an image triggers orphan cleanup when the catalog is saved.

**Why data URLs instead of IndexedDB:** they inherit sessionStorage’s exact “cleared on close” behavior, stay synchronous, and keep the demo self-contained. The trade-off is capacity; caps + compression + a usage meter make it safe for a portfolio. IndexedDB is the documented upgrade path if larger uploads are needed.

## 8. Data contracts

Full TypeScript interfaces, seed inventory, pricing rules, validation, and order lifecycle live in [`08-data-contracts.md`](./08-data-contracts.md). Summary:

- `SiteContent`, `DeliveryConfig`, `Location`, `WeekHours`
- `Category`, `MenuItem`, `AssetRef`, `ImageRecord`
- `User`, `Address`, `AuthRecord`
- `CartLine`, `Order`, `OrderLine`, `OrderStatus`
- `SessionMeta`

All money is integer **cents**. All timestamps are ISO strings. All IDs are UUIDs. All user-visible text is plain text (never HTML).

## 9. Folder structure

```
one more bite/
├─ .opencode/plans/              ← this plan set
├─ public/
│  ├─ fonts/                     ← self-hosted woff2
│  ├─ favicon.svg
│  ├─ og-image.jpg
│  ├─ robots.txt
│  └─ sitemap.xml
├─ src/
│  ├─ main.tsx
│  ├─ app/
│  │  ├─ App.tsx
│  │  ├─ router.tsx
│  │  ├─ providers.tsx
│  │  ├─ boot-gate.tsx
│  │  └─ error-boundary.tsx
│  ├─ assets/
│  │  ├─ brand/                  ← logo, textures
│  │  ├─ food/                   ← dish photos (WebP)
│  │  ├─ space/                  ← interior/gallery
│  │  └─ media/                  ← hero.mp4, hero-poster.webp
│  ├─ components/
│  │  ├─ ui/                     ← Button, Field, Dialog, Toast, …
│  │  ├─ layout/                 ← SiteHeader, SiteFooter, AdminLayout, …
│  │  └─ feedback/               ← Skeleton, EmptyState, ErrorState
│  ├─ features/
│  │  ├─ home/
│  │  ├─ menu/
│  │  ├─ cart/
│  │  ├─ checkout/
│  │  ├─ orders/
│  │  ├─ auth/
│  │  ├─ account/
│  │  ├─ locations/
│  │  ├─ cms/
│  │  └─ newsletter/
│  ├─ store/
│  │  ├─ catalog.ts
│  │  ├─ account.ts
│  │  ├─ cart.ts
│  │  ├─ ui.ts
│  │  └─ selectors.ts
│  ├─ lib/
│  │  ├─ money.ts
│  │  ├─ dates.ts
│  │  ├─ hours.ts
│  │  ├─ crypto.ts
│  │  ├─ image.ts
│  │  ├─ id.ts
│  │  ├─ cn.ts
│  │  ├─ messages.ts
│  │  └─ storage/
│  │     ├─ keys.ts
│  │     ├─ adapter.ts
│  │     ├─ migrate.ts
│  │     ├─ quota.ts
│  │     └─ seed.ts
│  ├─ data/
│  │  ├─ schema.ts               ← Zod + inferred types
│  │  ├─ assets.ts               ← typed asset registry
│  │  └─ seed/
│  │     ├─ index.ts
│  │     ├─ site.ts
│  │     ├─ menu.ts
│  │     ├─ locations.ts
│  │     ├─ users.ts
│  │     └─ orders.ts
│  ├─ hooks/
│  ├─ pages/                     ← thin route components
│  ├─ styles/
│  │  ├─ theme.css               ← @theme tokens
│  │  └─ globals.css
│  └─ test/
│     ├─ setup.ts
│     ├─ factories.ts
│     └─ render.tsx
├─ scripts/
│  └─ hash-password.mjs          ← precompute demo credentials
├─ index.html
├─ vite.config.ts
├─ tsconfig.json
├─ eslint.config.js
├─ .prettierrc
└─ package.json
```

**Boundaries:** features may import from `components/ui`, `lib`, `data`, `store`, and their own folder. Features must not import another feature’s internals; compose at the page level. `pages/` is a thin routing layer.

## 10. Conventions

| Topic | Rule |
|-------|------|
| TypeScript | `strict`, `noUncheckedIndexedAccess`; no `any`; `unknown` + Zod at boundaries |
| Naming | Components PascalCase; functions/variables camelCase; constants SCREAMING_SNAKE; files match export |
| Exports | Named exports; default export only for lazy route modules if required |
| Imports | Alias `@/` → `src/`; no deep relative chains beyond one level |
| Classes | `cn()` for conditional/merged Tailwind classes; no inline styles except dynamic CSS vars |
| Money | integer cents; `formatMoney` only at render; parse with `parsePriceToCents` |
| Dates | store ISO; display with `Intl`; restaurant timezone `America/Los_Angeles` |
| IDs | `crypto.randomUUID()`; slugs unique, lowercase, hyphenated |
| Errors | services throw typed errors; UI maps to friendly messages from `lib/messages.ts` |
| Forms | RHF + Zod resolver; inline errors + error summary; `autocomplete` tokens |
| A11y | every control labeled; dialogs use native `<dialog>`; live regions for async |
| Tests | colocate `*.test.ts(x)`; integration in `src/test/integration` |
| HTML | no `dangerouslySetInnerHTML`; render user/CMS content as text |
| Git | conventional commits; one phase per PR where practical |

## 11. Security model

This is a **client-only demo**. The plan deliberately avoids pretending otherwise.

- No real payments. Demo card fields live in component state only, are never persisted or logged, and are cleared on unmount. “Pay on delivery” is the honest default.
- Passwords are hashed with PBKDF2-SHA256 (150k iterations, per-user 16-byte salt) via Web Crypto. This demonstrates hygiene, not server-grade security; a local attacker with devtools can read the store.
- Demo credentials are public by design and labeled as such.
- CMS import validates JSON with Zod, size limits, and data-URL prefixes. No HTML is rendered from imported data.
- External links use `rel="noopener noreferrer"`.
- CSP + security headers are configured at the host (see §15).
- Dependencies are audited; lockfile committed; Dependabot enabled.
- PII: checkout collects name/email/phone/address for the demo only; a visible notice says not to enter real data. A “Clear demo data” control is always available.

## 12. Decision log

| ID | Decision | Alternatives | Consequences |
|----|----------|--------------|--------------|
| D1 | Vite + TS | CRA + JS, Next.js | Fast HMR, modern tooling; requires P0 migration; Next.js rejected as overkill for a static demo |
| D2 | Tailwind v4 + tokens | CSS Modules, Emotion | Matches reference; utility classes need discipline; tokens keep consistency |
| D3 | React Router v7 | Single page, TanStack Router | Familiar, file-free config, lazy routes; adds a dependency |
| D4 | Zustand + Zod + RHF | Context + reducers, Formik | Small and testable; three tools to learn; schemas pay off for storage/import |
| D5 | sessionStorage + data URLs | IndexedDB, localStorage, backend | Exact session semantics; 5 MB cap; uploads compressed/capped |
| D6 | Local bundled media | Hotlinked Unsplash | Reliable, license-clean if curated; larger repo; needs compression |
| D7 | Demo auth (PBKDF2) + seeded owner | No auth, fake plaintext | Realistic UX and hashing demo; not secure; clearly labeled |
| D8 | SPA + React 19 metadata | Next.js/SSG/prerender | Simple static deploy; weaker crawl guarantees; documented |
| D9 | Native dialog + custom UI | MUI/Chakra/shadcn | Unique design, small bundle, built-in a11y; more components to build |
| D10 | No real payments | Stripe test mode | Safe public demo; checkout is simulated |

## 13. Performance model

**Budgets (mobile, 4G):**

| Metric | Budget |
|--------|--------|
| LCP | < 2.5 s |
| CLS | < 0.1 |
| INP | < 200 ms |
| Initial JS (gzip) | ≤ 250 KB |
| Hero video | ≤ 6 MB, H.264 MP4, `faststart` |
| Poster | ≤ 200 KB WebP |
| Dish image | ≤ 250 KB each |
| Fonts | 2 families, woff2, subset, preloaded |

**Techniques:** eager home route; lazy everything else; poster-first video; `loading="lazy"` + `decoding="async"` below the fold; responsive `srcset`/`sizes`; fixed aspect ratios; self-hosted fonts; no runtime third parties; `content-visibility` only where anchors are unaffected; lucide tree-shaking.

## 14. SEO model

- `index.html`: title, description, canonical placeholder, theme-color, OG/Twitter defaults, favicon, manifest, preloaded fonts, JSON-LD `Restaurant` (name, address, phone, hours, menu URL, price range).
- Per-route `<title>`/`<meta name="description">` via React 19 metadata; canonical uses `location.origin + pathname`.
- `robots.txt` allows public routes, disallows `/admin`.
- `sitemap.xml` lists `/`, `/menu`, `/locations`, `/about`.
- Semantic landmarks, one `<h1>` per page, descriptive link text, alt text for every food image.
- **Caveat:** client-rendered metadata may not be seen by every crawler/social bot. Documented in README; optional prerender (e.g., a static snapshot step) is a post-M4 improvement.

## 15. Deployment topology

```
GitHub ──► CI (typecheck, lint, test, build) ──► Vercel/Netlify
                                                   │
                                                   ├─ /assets/*  → immutable, 1 year
                                                   ├─ /fonts/*   → immutable, 1 year
                                                   ├─ /index.html→ no-cache
                                                   └─ /*         → /index.html (SPA rewrite)
```

**Headers:** `Content-Security-Policy` (self + data: images + inline styles required by the build), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal, HSTS on the host.

**Build:** `npm run typecheck && vite build` → `dist/`. No env secrets. `VITE_DEMO_MODE=true` by default.

## 16. Testing model

| Layer | Tool | Scope |
|-------|------|-------|
| Unit | Vitest | money, hours, bite-of-day, validation, storage, crypto helpers |
| Component | RTL | menu filters, cart drawer, checkout form, CMS forms, guards |
| Integration | RTL | add-to-cart → checkout → confirmation; CMS edit → public menu; reset |
| A11y | jest-axe + manual | key pages and dialogs |
| E2E (optional) | Playwright | happy paths, mobile viewport, new-context session reset |

Coverage targets: `lib/` ≥ 90% lines, stores ≥ 85%, features ≥ 70%. Money/storage/auth helpers aim for 100% branches.

## 17. Migration checklist (P0)

- [ ] Commit current state; create `migrate/vite` branch.
- [ ] Add Vite, React plugin, TypeScript, Tailwind plugin; remove `react-scripts` and Emotion.
- [ ] Create root `index.html` from `public/index.html`; replace `%PUBLIC_URL%`; add `<script type="module" src="/src/main.tsx">`.
- [ ] Rename `src/index.js` → `src/main.tsx`; delete `reportWebVitals` usage.
- [ ] Add `tsconfig.json` (strict, `@/*` paths) and `vite-env.d.ts`.
- [ ] Add `vite.config.ts` (React, Tailwind, alias, build target).
- [ ] Move global styles into `src/styles/`; import Tailwind and `@theme`.
- [ ] Replace `eslintConfig` with `eslint.config.js`; add Prettier.
- [ ] Add Vitest + setup + first smoke test.
- [ ] Add CI workflow.
- [ ] Archive old `container/`/`components/` scaffolding; keep `src/assets`.
- [ ] Verify `dev`, `build`, `preview`, `typecheck`, `lint`, `test` all pass.
- [ ] Update README with the new commands.

Acceptance: no CRA references remain; a Tailwind-styled “hello” page renders; CI is green.
