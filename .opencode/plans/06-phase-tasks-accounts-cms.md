# 06 — Phase Tasks: Accounts & CMS (P6–P7)

Level 2 tasks with Level 3 detail for authentication, customer accounts, and the owner CMS.

---

# P6 — Accounts

## P6-T1 — Auth service

**Files:** `src/lib/crypto.ts`, `src/lib/validation/auth.ts`, tests

### L3 — hashing

```ts
const ITERATIONS = 150_000;

async function derive(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, ITERATIONS);
  return { algo: 'PBKDF2-SHA256', iterations: ITERATIONS, saltB64: toB64(salt), hashB64: toB64(hash) };
}

export async function verifyPassword(password: string, record: PasswordRecord) {
  const salt = fromB64(record.saltB64);
  const expected = fromB64(record.hashB64);
  const actual = await derive(password, salt, record.iterations);
  return timingSafeEqual(actual, expected);
}
```

- `timingSafeEqual` compares byte arrays with a constant-time loop.
- Normalize email: trim + lowercase.
- Password policy: 8–72 chars, at least one letter and one number. Show a live checklist, not a strength meter with arbitrary colors.
- Generic login error: “Email or password is incorrect.” Never reveal whether the email exists.
- Attempt cooldown: in-memory map `email → { count, lockedUntil }`; 5 failures → 60 s; reset on success. Not persisted.
- `crypto.subtle` unavailable (non-secure origin): show “Secure sign-in requires HTTPS or localhost” and disable submit.

> This is demo-only auth. The hash is readable by anyone with devtools; real systems need a server, Argon2/bcrypt, HttpOnly cookies, CSRF protection, and rate limiting. Say so in the README and on the auth screen.

**Acceptance:** hash/verify tests (correct, wrong, malformed, case), cooldown test, no plaintext in source.

## P6-T2 — Account store actions

**Files:** `src/store/account.ts`

- `register({ name, email, password })` → validates, checks duplicate, hashes, creates user, signs in, persists synchronously.
- `login({ email, password })` → cooldown check, verify, set `currentUserId`, persist.
- `logout()` → clear `currentUserId` (keep users/orders), persist.
- `updateProfile({ name, email })` → duplicate check excluding self.
- `addAddress`, `updateAddress`, `deleteAddress`, `setDefaultAddress` (max 5).
- `toggleFavorite` (stretch).
- `deleteAccount` (stretch): confirm, remove user + their orders, sign out.
- On boot, if `currentUserId` no longer exists → sign out silently.

**Acceptance:** actions return `{ ok, error? }`; persistence failures surface; user data never mutated in place.

## P6-T3 — Auth page

**Files:** `src/pages/AuthPage.tsx`, `src/features/auth/*`

- One page, two tabs (Login / Create account); routes `/login` and `/register` select the tab.
- Fields: name (register), email, password (+ show/hide), confirm password (register).
- Inline validation; error summary on submit; demo notice card.
- Submit loading state; disable duplicate submits.
- Success: redirect to a safe `from` path or `/account` (customer) / `/admin` (owner).
- Link between tabs preserves email if typed.
- `autocomplete`: `email`, `current-password`, `new-password`, `name`.
- Owner login uses the same form; if the signed-in role is owner, route to `/admin`.

**Acceptance:** all validation paths; keyboard-only; screen-reader errors; owner redirected to admin.

## P6-T4 — Guards

**Files:** `src/app/guards.tsx`

```tsx
function RequireUser({ children }: { children: ReactNode }) {
  const userId = useAccount(s => s.currentUserId);
  const location = useLocation();
  if (!userId) return <Navigate to="/login" state={{ from: safeFrom(location) }} replace />;
  return children;
}
```

- `safeFrom(location)` returns `pathname + search` only if it starts with `/` and not `//`.
- `RequireOwner`: no user → `/admin/login`; customer → `<Forbidden />` with “Sign in as the demo owner” + sign-out action.
- Guest-only routes: authenticated users redirect to `/account` or `/admin`.
- After login, consume `state.from` once; fall back to the role home.

**Acceptance:** open redirect attempts (`//evil.com`) are ignored; guards do not flash protected content.

## P6-T5 — Account layout & overview

**Files:** `src/pages/account/AccountLayout.tsx`, `AccountOverviewPage.tsx`

- Header + secondary tabs: Overview, Orders, Addresses, Favorites (if shipped).
- Overview: greeting, default address, last order status, quick links, sign out.
- Mobile: tabs scroll horizontally; content single column.
- `PageMeta` `noindex` for account pages.

**Acceptance:** empty states for no orders/addresses; sign out returns home with a toast.

## P6-T6 — Order history

**Files:** `src/pages/account/OrdersPage.tsx`, `OrderDetailPage.tsx`, `src/features/orders/*`

- List: order number, date, status badge, total, item count; newest first.
- Detail: reuse receipt + timeline; address/pickup; reorder button (adds available items back to cart, warns about unavailable ones).
- Empty: “No orders yet” + menu link.
- Access: only the current user’s orders; a valid ID belonging to someone else shows not found (do not leak).

**Acceptance:** seeded demo order visible; new order appears; reorder handles sold-out items.

## P6-T7 — Addresses

**Files:** `src/pages/account/AddressesPage.tsx`, `src/features/account/AddressForm.tsx`

- Card list with default badge; add/edit in a dialog or inline panel; delete with confirm.
- Validation mirrors checkout (shared schema).
- Default address is prefilled at checkout.
- Max 5 addresses; friendly limit message.

**Acceptance:** CRUD works; default is unique; checkout prefill verified.

## P6-T8 — Profile & favorites (favorites stretch)

- Profile: name/email edit; email uniqueness; success toast.
- Favorites: heart on dish cards/dialog (if shipped); account list; empty state.
- Do not ship favorites before M2; it is optional scope.

**Acceptance:** profile updates reflect in the header menu; no duplicate emails.

## P6-T9 — Seed credentials

Already covered by P2-T9. Confirm README lists:

| Role | Email | Password |
|------|-------|----------|
| Customer | `demo@onemorebite.com` | `Demo1234!` |
| Owner | `owner@onemorebite.com` | `Owner1234!` |

**Acceptance:** both accounts work from a fresh tab; credentials are labeled demo-only.

## P6-T10 — Account tests

- register → auto-login → reload → still signed in.
- duplicate email; weak password; wrong password; cooldown.
- guard redirect + safe `from`.
- customer blocked from `/admin`; owner allowed.
- address CRUD + checkout prefill.
- order history access control.
- axe smoke on auth/account pages.

**Acceptance:** tests pass; no PII in console logs.

---

# P7 — CMS

## P7-T1 — Admin shell

**Files:** `src/components/layout/AdminLayout.tsx`, `src/features/cms/*`

- Sidebar: Dashboard, Menu, Categories, Orders, Content, Settings; icons + labels; active state; collapse to a drawer below `lg`.
- Topbar: breadcrumb, storage meter, “View site”, account menu (sign out).
- Persistent demo banner: “Demo CMS — changes live in this tab only and reset when it closes.” Dismissible for the session.
- `<main>` with skip link; page titles as `h1`; `PageMeta` `noindex`.
- Route-level error boundary with “Back to dashboard”.

**Acceptance:** mobile drawer keyboard accessible; active nav correct; storage meter updates.

## P7-T2 — Dashboard

**Files:** `src/pages/admin/DashboardPage.tsx`, `src/hooks/useDashboardStats.ts`

- Stat cards: total dishes, available dishes, orders today, revenue today (completed/non-cancelled), maybe “featured”.
- Recent orders table (last 5) with status + total; link to Orders.
- Quick actions: Add dish, Edit Bite of the Day, Edit content, View site.
- Storage card: used / budget, upload count, “Manage data”.
- Empty states if no orders (seed includes 3 sample orders, so usually populated).
- Label sample orders clearly (“Sample”) so reviewers do not think revenue is real.

**Acceptance:** numbers derive from stores; revenue excludes cancelled orders; links work.

## P7-T3 — Menu manager

**Files:** `src/pages/admin/MenuPage.tsx`, `src/features/cms/menu/*`

- Toolbar: search, category filter, status filter (all/available/sold out/featured), “Add dish” primary button.
- Desktop table columns: photo, name, category, price, diet tags, available (switch), featured (star toggle), actions.
- Mobile: cards with the same actions.
- Row actions: Edit, Duplicate, Move up/down, Delete.
- Inline toggles update immediately with a toast; failure rolls back.
- Reorder: swap `sort` values and normalize `0..n`; disable at boundaries; announce the move.
- Duplicate: name “{name} (copy)”, unique slug, insert after the original, keep availability.
- Delete: confirm naming the dish → remove → toast with **Undo** (8 s). Undo restores at the same sort position. Only the most recent delete is undoable.
- Empty state: “No dishes yet — add your first dish.”

**Acceptance:** search/filter correct; toggles persist; undo works; keyboard operable; table semantics.

## P7-T4 — Dish editor

**Files:** `src/pages/admin/MenuItemEditorPage.tsx`, `src/features/cms/menu/MenuItemForm.tsx`

**Fields**

| Field | Rule |
|-------|------|
| Name | 2–80, required |
| Slug | auto from name until manually edited; unique; lowercase/hyphen |
| Category | required, active category |
| Price | dollars string → cents; > 0; ≤ $1000; max 2 decimals |
| Description | 10–240 chars |
| Diet tags | multi-select (vegan, vegetarian, gluten-free, spicy, contains-nuts/dairy/shellfish) |
| Allergens | multi-select |
| Calories | optional, 0–5000 |
| Image | optional upload; placeholder if absent; alt required when present |
| Available | switch, default true |
| Featured | switch, default false |
| Sort | derived by position; not hand-edited |

- Layout: two columns on `lg` (form + live preview card); single column on mobile.
- Sticky footer: Cancel, Save; Save disabled when pristine; “Saving…” state.
- Validation: RHF + Zod; error summary; focus first invalid field.
- Unsaved changes: block SPA navigation (`useBlocker`) + `beforeunload` when dirty; confirm dialog names the dish.
- Save: create/update → synchronous catalog write → success toast → navigate to `/admin/menu` (or stay for “Save & add another” on create).
- Delete from editor: confirm; undo toast; navigate back.
- Image failure does not block saving text; show the error inline.

**L3 — slug**

```ts
function slugify(name: string) {
  return name
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
```

If the slug is taken, append `-2`, `-3`, …; if the user edits the slug manually, stop auto-syncing it.

**Acceptance:** create/edit/duplicate all validate; live preview matches the public card; dirty guard works; slug collisions resolved.

## P7-T5 — Image uploader

**Files:** `src/features/cms/ImageDropzone.tsx`, `src/lib/image.ts`

- Drop zone + click-to-browse + paste from clipboard (if supported).
- Accept JPEG/PNG/WebP ≤ 8 MB; show file name/size before processing.
- Preview full + thumb; replace/remove actions; alt text input (required when an image exists).
- Progress/“Optimizing…” state; compression result size shown.
- Errors: wrong type, too large, too many uploads (6), quota exceeded, decode failure — all plain language with a next step.
- On save, orphan images are cleaned; on cancel after upload, the image remains until cleanup? Prefer: upload immediately to the image store, clean orphans on catalog save and on editor unmount if unreferenced.
- Uses the pipeline from P2-T8; no cropping in v1 (documented).

**Acceptance:** valid image becomes a ≤350 KB data URL; invalid files rejected; storage meter updates; alt required.

## P7-T6 — Category manager

**Files:** `src/pages/admin/CategoriesPage.tsx`, `src/features/cms/categories/*`

- Table/cards: name, slug, item count, active, order, actions.
- Create/edit dialog: name, description, active; slug auto + unique.
- Reorder up/down; normalize sort.
- Delete: blocked when items exist, with “Move 4 dishes first” guidance; otherwise confirm.
- Deactivating a category hides it from public filters but keeps items accessible by direct link? Decide: hidden category + its items hidden from the menu. Show a warning in the confirm.
- Empty state.

**Acceptance:** delete guard; inactive category behavior matches the public menu; counts correct.

## P7-T7 — Bite of the Day editor

**Files:** `src/pages/admin/BitePage.tsx` (or a section in Content), `src/features/cms/bite/*`

- Date picker (default today, restaurant timezone); item picker limited to available dishes.
- Preview of the public card.
- Save override for that date; Clear override.
- Show whether today is currently using an override or the automatic rotation.
- Explain rotation: “If no override is set, the featured dishes rotate daily.”
- If the chosen item becomes unavailable, show a warning and fall back to rotation publicly.

**Acceptance:** override applies to the correct date; clear restores rotation; preview accurate.

## P7-T8 — Orders manager

**Files:** `src/pages/admin/OrdersPage.tsx`, `src/features/cms/orders/*`

- Filters: status, search by number/customer; list sorted newest first.
- Table/cards: number, customer, fulfillment, time, total, status; click opens a detail drawer.
- Detail: customer contact, address/pickup location, lines, note, totals, timeline, payment label.
- Status controls: only valid next states; confirm cancel; status update writes immediately and adds to `statusHistory`; manual status stops auto-progress.
- Cancel: confirm; refund copy is demo-only.
- Empty: “No orders yet — orders placed in this tab appear here.”
- Seed sample orders are labeled “Sample”.

**L3 — transitions**

```
received          → preparing | cancelled
preparing         → ready (pickup) | out-for-delivery (delivery) | cancelled
ready             → delivered | cancelled
out-for-delivery  → delivered | cancelled (confirm strongly)
delivered         → terminal
cancelled         → terminal
```

Delivery cannot enter `ready`; pickup cannot enter `out-for-delivery`. Invalid buttons are not rendered.

**Acceptance:** transitions enforced; confirmation page reflects manual status; cancellation removes revenue from dashboard.

## P7-T9 — Site content editor

**Files:** `src/pages/admin/ContentPage.tsx`, `src/features/cms/content/*`

Sections (one form, grouped cards, single sticky save):

1. **Brand & hero** — name, tagline, eyebrow, title lines, subtitle, hero video/poster (fixed seed assets in v1; upload optional later).
2. **Announcement** — enabled, text, optional link.
3. **Story** — eyebrow, title, accent, body, chef name/title/bio, images (seed picker or upload).
4. **Hours** — per weekday open/close (`HH:mm`) or closed; validate close ≠ open; overnight allowed.
5. **Locations** — name, address, phone, hours override, map URL, delivery/pickup enabled; add/edit/remove with guards.
6. **Delivery** — fee, free-over threshold, minimum order, tax rate (bps), prep minutes, delivery minutes, radius ZIPs (chips input), enforce-hours toggle.
7. **Contact & social** — email, phone, Instagram/Facebook/TikTok URLs.
8. **Newsletter** — heading, blurb.

- Live preview for hero/story copy.
- Validation: money inputs, ZIP list, URLs (`https://`), hours format.
- Save: synchronous catalog write; toast; no navigation.
- Dirty guard + “Reset section” (reverts to last saved values, not seed).
- Location deletion blocked if it is the only pickup location or has active orders? Keep: block if only one location; otherwise confirm.

**Acceptance:** public pages reflect changes immediately; invalid hours/ZIPs/URLs rejected; dirty guard works.

## P7-T10 — Data tools

**Files:** `src/pages/admin/SettingsPage.tsx`, `src/features/cms/data/*`

**Storage card:** used bytes, percent, upload count, per-key breakdown (catalog/account/cart/images), “Remove unused images”, “Clear cart”.

**Export:** download `one-more-bite-backup-YYYYMMDD.json` containing `{ app, schemaVersion, seedVersion, exportedAt, catalog, account, images }`. Warn that images make the file large.

**Import:** file ≤ 4 MB → parse → Zod validate → version check → preview counts (dishes, categories, orders, uploads) → confirm replaces **all** data → synchronous writes → toast → dashboard. On any failure: no changes, show field-level issues.

**Reset options**

| Option | Effect |
|--------|--------|
| Restore sample menu & content | Reseed catalog only; keep accounts, orders, cart, uploads? Clear uploads referenced only by seed (all uploads) to avoid orphans |
| Clear orders | Remove all orders; keep everything else |
| Clear uploaded photos | Remove image records; replace upload refs with placeholders |
| Reset everything | Remove all `omb:v1:*` keys, reseed, sign out, navigate home |

- “Reset everything” requires typing `RESET` and names what will be lost.
- Offer “Download backup first” in the confirm dialog.
- Never auto-reset without explicit confirmation.

**Acceptance:** export/import round-trips; invalid imports leave data untouched; reset options match their labels; quota errors are recoverable.

## P7-T11 — CMS tests & accessibility

**Unit:** slug uniqueness, price parsing, status transition guard, category delete guard, import validation, reset semantics, image limits.

**Integration:**
1. Owner login → add dish with image → appears on `/menu`.
2. Toggle sold out → menu card disabled + cart warning.
3. Delete dish → undo restores.
4. Edit Bite of the Day → home card changes.
5. Advance order → confirmation timeline updates.
6. Export → import → data identical.
7. Reset content → menu back to seed; accounts preserved.
8. Reset everything → signed out; fresh seed.

**A11y:** axe on dashboard/menu/editor/orders/content/settings; keyboard-only create-edit-delete; dialog focus; table headers; error summary.

**Acceptance:** all pass; no destructive action without confirmation; no console errors.
