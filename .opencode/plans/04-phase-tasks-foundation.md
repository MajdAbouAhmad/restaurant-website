# 04 — Phase Tasks: Foundation (P0–P2)

Level 2 tasks with Level 3 implementation detail for Phases 0–2. Task IDs are stable; reference them in commits/PRs.

---

# P0 — Foundation & migration

## P0-T1 — Baseline and branch

**Files:** git, `.nvmrc`, `README.md`

1. Commit the current scaffold so the migration is reversible.
2. Create `migrate/vite` branch.
3. Add `.nvmrc` with the current Node LTS (22 at planning time).
4. Record the current asset inventory (`src/assets`) and decide which files move to `src/assets/{brand,food,space,media}`.

**Acceptance:** clean working tree; branch created; no behavior changes.

## P0-T2 — Migrate CRA to Vite

**Files:** `package.json`, `index.html`, `vite.config.ts`, `src/main.tsx`, `public/`, delete `public/index.html` (replaced)

**Dependencies:** add `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`; remove `react-scripts`, `web-vitals`, `@emotion/*`.

**Scripts**

```json
{
  "dev": "vite",
  "build": "npm run typecheck && vite build",
  "preview": "vite preview",
  "typecheck": "tsc --noEmit -p tsconfig.app.json",
  "lint": "eslint .",
  "format": "prettier --write .",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

**Steps**

1. Create root `index.html`:
   - `<html lang="en">`, viewport, theme-color, description, OG defaults.
   - `<div id="root"></div>`.
   - `<script type="module" src="/src/main.tsx"></script>`.
   - Preload the two font files; JSON-LD placeholder.
2. Rename `src/index.js` → `src/main.tsx`; remove `reportWebVitals`.
3. Move global CSS into `src/styles/globals.css`; import from `main.tsx`.
4. Add `vite.config.ts`:
   ```ts
   import { fileURLToPath, URL } from 'node:url';
   import { defineConfig } from 'vite';
   import react from '@vitejs/plugin-react';
   import tailwindcss from '@tailwindcss/vite';

   export default defineConfig({
     plugins: [react(), tailwindcss()],
     resolve: {
       alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
     },
     build: { target: 'es2020', sourcemap: true },
   });
   ```
5. Replace `%PUBLIC_URL%` references with root-relative paths.
6. Confirm Vite handles `src/assets` imports; move large media to `src/assets/media` and import via the registry (P2-T3).
7. Delete CRA `public/index.html`, `src/App.css` scaffolding that is no longer used, and `src/setupTests.js` (replaced in P0-T7).

**L3 pitfalls**

- Vite ESM config: use `fileURLToPath`, not `__dirname`.
- CSS `url()` in imported CSS resolves relative to the CSS file; keep assets close or use the registry.
- Video imports can be large; prefer `public/media/hero.mp4` or `?url` if hashing causes double downloads.
- `process.env.*` must become `import.meta.env.*`.
- CRA absolute imports (`src/...`) must become `@/...` or relative.

**Acceptance:** dev server boots; production build emits `dist/`; no CRA references remain.

## P0-T3 — TypeScript configuration

**Files:** `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `src/vite-env.d.ts`

- `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`.
- Paths: `"@/*": ["./src/*"]`.
- Include `src`, exclude `dist`.
- Add `src/vite-env.d.ts` with `/// <reference types="vite/client" />` and typed env (`VITE_DEMO_MODE`).

**Acceptance:** `npm run typecheck` passes; editor resolves `@/`.

## P0-T4 — Tailwind v4 + theme tokens

**Files:** `src/styles/theme.css`, `src/styles/globals.css`, `vite.config.ts`

1. Add `@tailwindcss/vite` to the Vite plugins.
2. In `theme.css`:
   ```css
   @import "tailwindcss";

   @theme {
     --color-ink: #16291b;
     --color-forest-900: #0d1b12;
     --color-forest-800: #132017;
     --color-forest-700: #182b1e;
     --color-cream: #f0ecdf;
     --color-paper: #f4f0e5;
     --color-lime: #d6f06f;
     --color-olive: #617526;
     --color-moss: #526056;
     --font-sans: "DM Sans", system-ui, sans-serif;
     --font-display: "Playfair Display", Georgia, serif;
     --radius-card: 1.5rem;
     --ease-out: cubic-bezier(.22, 1, .36, 1);
   }
   ```
3. `globals.css`: box-sizing reset, body background/color, selection, focus-visible baseline, `scroll-behavior` guarded by reduced motion, image defaults, `.hide-scrollbar`, `.eyebrow`, `.primary-button`, `.nav-link` (ported from `css.txt`).
4. Add `@media (prefers-reduced-motion: reduce)` overrides.

**Acceptance:** a test element using `bg-cream text-ink font-display` renders correctly; no console warnings.

## P0-T5 — Self-hosted fonts

**Files:** `public/fonts/*.woff2`, `src/styles/fonts.css`

- Download latin subsets: DM Sans 400/500/700, Playfair Display 500 + 500 italic.
- `@font-face` with `font-display: swap`, `unicode-range` for latin.
- Preload only the two above-the-fold faces in `index.html`.
- Remove the Google Fonts `@import` from old CSS.
- Add fallback stack with metric-friendly fallbacks (Georgia/system-ui).

**Acceptance:** no external font request in DevTools; text renders before fonts load without layout shift.

## P0-T6 — Lint, format, editor config

**Files:** `eslint.config.js`, `.prettierrc`, `.editorconfig`

- ESLint flat config with `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-jsx-a11y`.
- Rules: no unused vars, no `any` (warn → error by P9), react-hooks exhaustive deps, jsx-a11y recommended.
- Prettier: single quotes, trailing commas, 100 print width.
- Add `lint:fix` and `format:check` scripts.

**Acceptance:** `npm run lint` and `npm run format:check` pass.

## P0-T7 — Test harness

**Files:** `vitest.config.ts` (or Vite `test` block), `src/test/setup.ts`, `src/test/render.tsx`

- `environment: 'jsdom'`, `setupFiles`, `globals: true`, coverage with v8.
- Add `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` (v14+), `jest-axe`.
- `renderWithProviders` helper: router (memory), toast provider, stores reset between tests.
- First smoke test: renders the placeholder app.
- Polyfill/mocks: `matchMedia`, `HTMLDialogElement.showModal/close` (jsdom support), `crypto.subtle` (Node webcrypto), `createImageBitmap`, canvas.

**Acceptance:** `npm run test` passes locally and in CI.

## P0-T8 — CI

**Files:** `.github/workflows/ci.yml`

Steps: checkout → setup-node (with npm cache) → `npm ci` → `npm run typecheck` → `npm run lint` → `npm run test` → `npm run build`. Upload `dist/` as an artifact.

**Acceptance:** workflow is green on the migration PR.

## P0-T9 — Archive old scaffolding & update README

- Move unused `src/container`, `src/components` files to `archive/` or delete after confirming assets are safe.
- Keep `src/assets` and `html.txt`/`css.txt` (reference only).
- Update README: commands, Node version, stack, “plans live in `.opencode/plans`”.

**Acceptance:** no dead imports; build passes; README is accurate.

---

# P1 — Design system & shell

## P1-T1 — Global styles and utilities

**Files:** `src/styles/globals.css`, `src/lib/cn.ts`

- Focus-visible ring token, selection colors, scrollbar hiding, reduced motion.
- `cn(...classes)` using `clsx` + `tailwind-merge`.
- Fluid type helpers via arbitrary values or component classes.

**Acceptance:** focus ring visible on keyboard only; reduced motion disables smooth scroll.

## P1-T2 — Primitives (batch 1)

**Files:** `src/components/ui/{Button,LinkButton,IconButton,Badge,Tag,Price,Eyebrow,SectionHeading,Container,Section,Divider}.tsx`

- `Button` variants: primary (ink/lime), secondary (outline), ghost, danger; sizes sm/md/lg; `loading` disables and shows spinner; `fullWidth`.
- `LinkButton` uses router `Link` for internal and `<a>` for external with `rel`.
- `Price`: compact (`$38`) vs full (`$38.00`); `aria-label` with the full value.
- `Tag`: icon + text; diet tags have accessible names (“Vegan”, “Gluten-free”).
- `Section`: `light | dark | lime`; optional `roundedTop`.

**L3:** never encode meaning with color alone; disabled buttons remain readable; icon-only buttons require `aria-label`.

**Acceptance:** component gallery shows all variants and states.

## P1-T3 — Form primitives

**Files:** `src/components/ui/{Field,Input,Textarea,Select,Checkbox,RadioGroup,Switch,QuantityStepper,FormErrorSummary,PasswordInput}.tsx`

- `Field` generates an id, wires `label`, `hint`, `error`, `aria-describedby`, `aria-invalid`.
- Inputs: 44px min height, 16px text on mobile (prevents iOS zoom), invalid border + icon + text.
- `QuantityStepper`: −/+ buttons, value in a live region, min/max, long-press not required.
- `FormErrorSummary`: renders a focusable list, receives focus on failed submit, links to fields.
- `PasswordInput`: toggle with `aria-pressed` and a clear label.

**Acceptance:** keyboard and screen-reader labels verified; errors announced once.

## P1-T4 — Dialogs, drawers, toasts

**Files:** `src/components/ui/{Dialog,Drawer,ConfirmDialog,Toast,Toaster}.tsx`, `src/store/ui.ts`

**L3 — native dialog pattern**

```ts
const ref = useRef<HTMLDialogElement>(null);

useEffect(() => {
  const dialog = ref.current;
  if (!dialog) return;
  if (open && !dialog.open) dialog.showModal();
  if (!open && dialog.open) dialog.close();
}, [open]);

// onCancel: preventDefault + onClose()
// onClick: if (event.target === dialog) onClose()  // backdrop
// onClose: call onClose() once; focus returns automatically to the trigger
```

- `showModal()` provides focus trap, inert background, Esc, and top layer.
- Lock body scroll with `overflow: hidden` + scrollbar-width compensation while open.
- Label the dialog with `aria-labelledby`; describe with `aria-describedby` when useful.
- Drawer: same primitive, side-sheet styling, `data-side="right|left"`.
- ConfirmDialog: names the object (“Delete Fire-Roasted Ribeye?”), destructive button label repeats the verb.
- Toast: queue max 3, `aria-live="polite"`, 5s default, pause on hover/focus, optional `action: { label, onClick }`, dismiss button.

**Acceptance:** focus returns to trigger; Esc and backdrop close; background is not tabbable; toasts are announced.

## P1-T5 — Feedback components

**Files:** `src/components/feedback/{Skeleton,EmptyState,ErrorState,Spinner,StatusBadge}.tsx`

- Skeletons match final dimensions to avoid CLS.
- Empty states always include a next action.
- Error states include retry + a safe back link.
- Status badges: text + icon + color.

**Acceptance:** gallery route shows each; reduced motion disables shimmer.

## P1-T6 — Public layout shell

**Files:** `src/components/layout/{SiteHeader,MobileNav,AnnouncementBar,SiteFooter,CartButton,AccountMenu,SkipLink}.tsx`

- Header: fixed/sticky; transparent over the hero, solid cream + ink once the first cream section reaches the header (IntersectionObserver sentinel); solid from the start on non-home routes. Always visible (no hide-on-scroll).
- Nav: Menu, Order, Locations, About; right side: cart (count), account, “Order now”.
- Mobile: hamburger opens a dialog drawer; closes on navigation.
- Footer: brand wordmark, nav, hours, contact, social, demo notice, small “Owner demo” link.
- Skip link: first focusable element, jumps to `#main`.
- Announcement bar: dismissible for the session (stored in `ui` or sessionStorage `omb:v1:ui` optional; can be ephemeral).

**L3:** cart count uses `aria-label="Cart, 3 items"`; account menu is a labelled disclosure; header contrast checked over video.

**Acceptance:** header state changes at the right scroll point; mobile nav keyboard accessible.

## P1-T7 — Router skeleton

**Files:** `src/app/{App,router,providers,boot-gate,error-boundary}.tsx`, `src/pages/*`

- `createBrowserRouter` with a root layout + `errorElement`.
- Lazy routes for everything except home.
- Placeholder pages for Menu, Order, Confirmation, Locations, About, Auth, Account, Admin, 404.
- `ScrollRestoration`, scroll-to-hash helper with header offset.
- `providers.tsx`: error boundary, toaster, boot gate.
- Route guards stubbed (`RequireUser`, `RequireOwner`) and wired to placeholder auth state.

**Acceptance:** every route renders its placeholder; deep links work in dev; 404 catches unknown paths.

## P1-T8 — Metadata, error, and 404

**Files:** `src/components/seo/PageMeta.tsx`, `src/pages/NotFound.tsx`, `src/app/error-boundary.tsx`

- `PageMeta`: title, description, canonical, OG title/description; uses React 19 hoisting.
- Error boundary: friendly copy, “Reload”, “Go home”, dev-only error detail.
- 404: brand illustration/typography, links to Menu/Home, `noindex`.

**Acceptance:** titles change per route; boundary catches a thrown test error; 404 has correct status semantics in the UI.

## P1-T9 — Component gallery & tests

- Dev-only route `/dev/ui` (excluded from production nav, guarded by `import.meta.env.DEV`).
- Render every primitive in light/dark contexts.
- Tests: Button keyboard, Field error wiring, Dialog focus return, Toast live region.
- axe smoke test on the gallery.

**Acceptance:** gallery is useful for visual review; tests pass.

---

# P2 — Data, seed & persistence

## P2-T1 — Domain schemas

**Files:** `src/data/schema.ts`

- Zod schemas for every type in [`08-data-contracts.md`](./08-data-contracts.md).
- Export inferred types; export `CURRENT_SCHEMA_VERSION`, `SEED_VERSION`.
- Shared primitives: `Cents` (int ≥ 0), `IsoDate`, `IsoDateTime`, `Slug`, `HexColor?`, `DataUrl`.
- Refinements: unique IDs/slugs enforced by a catalog-level `superRefine`; category references exist; prices > 0; `sort` integers; hours format `HH:mm`.

**L3:** validate at boundaries only (storage, import, form submit), not on every render. Use `safeParse` and map issues to field paths.

**Acceptance:** schema unit tests accept seed and reject malformed fixtures.

## P2-T2 — Seed content

**Files:** `src/data/seed/{index,site,menu,locations,users,orders}.ts`

- Site content: brand, hero copy, story, delivery config, hours, contact, social, newsletter, gallery, awards, testimonials.
- 5 categories, 21 dishes (see [`08-data-contracts.md`](./08-data-contracts.md#3-seed-inventory)).
- 2 locations with hours and map links.
- 2 users with precomputed PBKDF2 records (P2-T9).
- 3 sample orders with recent timestamps and different statuses (clearly demo).
- All copy is final-quality; no lorem ipsum.

**Acceptance:** `seedCatalog`, `seedAccount` validate against schemas; seed integrity test passes.

## P2-T3 — Asset registry

**Files:** `src/data/assets.ts`, `src/assets/**`

- Typed `SEED_ASSETS` map: key → `{ src, alt, width, height }`.
- Keys for dish photos, story, gallery, awards, hero poster/video, logo.
- Import via Vite (`import ribeye from '@/assets/food/ribeye.webp'`).
- Fallback placeholder asset for missing images.
- Alt text lives here for seed images; CMS uploads carry their own alt.

**Acceptance:** every seed image reference resolves; build fails on a missing key (TypeScript union).

## P2-T4 — Storage adapter

**Files:** `src/lib/storage/{keys,adapter,quota,migrate}.ts`

**Keys**

```ts
export const STORAGE = {
  meta: 'omb:v1:meta',
  catalog: 'omb:v1:catalog',
  account: 'omb:v1:account',
  cart: 'omb:v1:cart',
  images: 'omb:v1:images',
} as const;
```

**L3 — write policy**

- `readJson<T>(key, schema)`: `sessionStorage.getItem` → parse → `schema.safeParse`; return `{ ok, data }` or `{ ok: false, reason }`.
- `writeJson(key, value)`: serialize, estimate size, `try/catch` quota; returns `{ ok, error? }`.
- Catalog/account/images writes: **synchronous on save** (CMS needs success/failure before showing a toast).
- Cart writes: debounced 200 ms; flush on `pagehide` and `visibilitychange(hidden)`.
- Never write during boot before hydration completes.
- `usage()`: sum of `key.length + value.length` for `omb:v1:*` keys, or `Blob` size; expose `{ bytes, percent }`.
- `resetAll()`, `resetContent()`, `clearImages()`.
- In-memory fallback when `sessionStorage` throws on access (private mode/quota 0): keep data in a module-level map and show a persistent banner “Changes won’t survive reload.”

**Quota**

```ts
export function isQuotaError(error: unknown): boolean {
  return error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
}
```

On failure: do not leave the store claiming success. CMS save actions await the write and show an error toast with “Remove a photo” / “Reset demo”.

**Acceptance:** unit tests cover valid read, corrupt JSON, quota failure, reset, and fallback.

## P2-T5 — Boot, seeding, migration

**Files:** `src/lib/storage/seed.ts`, `src/app/boot-gate.tsx`, `src/app/providers.tsx`

**L3 — boot sequence**

```ts
async function initializeSession() {
  const meta = readMeta();
  if (!meta) return seedAndHydrate();

  if (meta.schemaVersion < CURRENT_SCHEMA_VERSION) {
    const migrated = migrate(meta.schemaVersion);
    if (!migrated.ok) return seedAndHydrate();
  }

  const catalog = readJson(STORAGE.catalog, CatalogSchema);
  const account = readJson(STORAGE.account, AccountSchema);
  const cart = readJson(STORAGE.cart, CartSchema);
  const images = readJson(STORAGE.images, ImagesSchema);

  // per-slice recovery: reseed only the invalid slice
  hydrate({ catalog, account, cart, images });
  resolveCurrentUser();
  pruneCartAgainstCatalog();
  writeMeta({ ...meta, lastActiveAt: new Date().toISOString() });
}
```

- Seed writes catalog/account/cart/images/meta in one pass.
- Corruption: dev `console.warn` with the Zod issues; production silently reseeds that slice.
- `pruneCartAgainstCatalog()` removes deleted items and clamps quantities; returns notices for the cart drawer.
- Expose a `bootError` state only if even seeding fails (e.g., storage unavailable) → render a recoverable error screen with “Continue in memory”.

**Acceptance:** fresh tab, reload, corrupt slice, version mismatch, and storage-disabled paths all render a usable app.

## P2-T6 — Stores

**Files:** `src/store/{catalog,account,cart,ui}.ts`, `src/store/selectors.ts`

**Catalog actions:** `updateSite`, `updateDelivery`, `addCategory`, `updateCategory`, `deleteCategory` (guarded), `reorderCategory`, `addItem`, `updateItem`, `deleteItem`, `duplicateItem`, `toggleAvailability`, `toggleFeatured`, `reorderItem`, `setBiteOverride`, `clearBiteOverride`, `replaceCatalog` (import/reset).

**Account actions:** `register`, `login`, `logout`, `updateProfile`, `addAddress`, `updateAddress`, `deleteAddress`, `placeOrder`, `updateOrderStatus`, `cancelOrder`, `subscribeNewsletter`, `toggleFavorite`.

**Cart actions:** `add`, `remove`, `setQty`, `clear`, `replaceLines` (revalidation).

**UI actions:** `openCart`, `closeCart`, `toast`, `dismissToast`, `setAdminNavOpen`, `setPendingUndo`.

**Rules**

- Actions validate inputs and return `{ ok, error? }`; no throwing across UI boundaries.
- Catalog mutations write synchronously and return the persistence result.
- Cart mutations update memory immediately and queue a debounced write.
- Order placement snapshots prices/names and clears the cart in one action.
- Seed/reset actions replace whole slices and flush.

**Acceptance:** store unit tests cover add/remove/clamp, delete-with-undo, order snapshot, and reset.

## P2-T7 — Selectors & hooks

**Files:** `src/store/selectors.ts`, `src/hooks/*`

| Hook | Returns | Notes |
|------|---------|-------|
| `useMenuItems()` | available/unavailable items sorted | |
| `useMenuFilters(params)` | filtered + sorted items, counts | pure, memoized |
| `useCartLines()` | lines joined with items, removed/price-changed notices | |
| `useCartPricing()` | subtotal, fee, tax, tip, total, min-order gap | pure function from `lib/money` |
| `useBiteOfDay()` | item + date key + source (`override|rotation`) | recompute on focus/visibility |
| `useOpenNow(hours, tz)` | `{ isOpen, label, nextChange }` | recompute every 60s while mounted |
| `useStorageUsage()` | bytes/percent/level | updates on image/catalog writes |
| `useOrderProgress(order)` | derived status for demo timeline | respects manual status |
| `useDashboardStats()` | counts, today’s orders/revenue | CMS |

**L3 — Bite of the Day**

```ts
const todayKey = formatInTimeZone(new Date(), TZ, 'yyyy-MM-dd'); // en-CA gives YYYY-MM-DD
const overrideId = biteOverrides[todayKey];
const override = overrideId ? items.find(i => i.id === overrideId && i.available) : undefined;
if (override) return override;

const pool = items.filter(i => i.featured && i.available).sort((a, b) => a.sort - b.sort);
if (pool.length === 0) return null; // section hides
const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
return pool[dayNumber % pool.length];
```

Edge cases: override points to a deleted/sold-out item → fall back to rotation; no eligible items → hide section; timezone/date change → recompute on `visibilitychange` and on focus.

**L3 — open-now** (handles overnight hours)

```ts
function isOpen(hours: WeekHours, now: Date, tz: string) {
  const { weekday, minutes } = zonedParts(now, tz);
  const today = hours[weekday];
  if (!today.open || !today.close) return false;
  const open = toMinutes(today.open);
  const close = toMinutes(today.close);
  if (close > open) return minutes >= open && minutes < close;
  // overnight: open today after `open`, or still within yesterday's window
  if (minutes >= open) return true;
  const yesterday = previousWeekday(weekday);
  const y = hours[yesterday];
  return !!y.open && !!y.close && toMinutes(y.close) <= toMinutes(y.open) && minutes < toMinutes(y.close);
}
```

**Acceptance:** selector tests cover rotation determinism, overrides, sold-out fallbacks, overnight hours, and empty states.

## P2-T8 — Image pipeline

**Files:** `src/lib/image.ts`, `src/features/cms/ImageDropzone.tsx` (P7 wires UI)

**L3 pipeline**

```
file
 ├─ type check (jpeg/png/webp) and size ≤ 8 MB
 ├─ decode (createImageBitmap; fallback Image + canvas)
 ├─ resize longest edge → 1400 (full) and 480 (thumb)
 ├─ encode WebP q0.80 → if > budget, retry q0.75 / q0.70
 ├─ enforce full ≤ 350 KB, thumb ≤ 60 KB
 ├─ toDataUrl via FileReader
 └─ return { id, fullDataUrl, thumbDataUrl, width, height, bytes, alt }
```

- Hard cap 6 stored uploads; reject with “Remove a photo first.”
- Verify data-URL prefix and estimated size on import.
- Orphan cleanup: after catalog save, delete image records not referenced by any item/story/gallery.
- Display: `thumbDataUrl` in tables/cards; `fullDataUrl` in detail/lightbox.
- Errors: plain language (“That image is too large — try one under 8 MB.”).

**Acceptance:** unit tests with mocked canvas cover resize, budget fallback, type rejection, and quota rejection.

## P2-T9 — Demo credentials

**Files:** `scripts/hash-password.mjs`, `src/data/seed/users.ts`, `README.md`

- Use `node:crypto` PBKDF2-SHA256, 150,000 iterations, 16-byte salt, 32-byte key; output base64.
- Precompute:
  - Customer: `demo@onemorebite.com` / `Demo1234!`
  - Owner: `owner@onemorebite.com` / `Owner1234!`
- Store `{ algo, iterations, saltB64, hashB64 }` in seed users. Never store plaintext.
- Add a test that verifies the precomputed hashes against the documented passwords.
- README labels these as public demo credentials.

**Acceptance:** login works from a fresh seed; hash test passes; no plaintext in source.

## P2-T10 — Foundation tests

**Unit**

- `money`: parse, format, totals (delivery/pickup, free threshold, tip, 0% and non-zero tax, rounding).
- `hours`: open/closed, overnight, closed day, DST-safe zoned parts.
- `biteOfDay`: deterministic, override, fallback, empty.
- `storage`: valid/corrupt/missing/quota/reset/fallback.
- `schema`: seed validates; malformed fixtures rejected; duplicate IDs/slugs rejected.
- `image`: resize/encode budget mocks.
- `crypto`: hash/verify, wrong password, malformed hash.

**Integration**

- Boot fresh → seeded catalog visible.
- Edit catalog → reload → edit persists.
- Corrupt one slice → only that slice reseeds.

**Acceptance:** coverage targets from [`09-edge-cases-qa.md`](./09-edge-cases-qa.md) met for `lib/` and stores.
