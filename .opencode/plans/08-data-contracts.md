# 08 — Data Contracts

Single source of truth for types, seed content, pricing, storage, validation, and order behavior. Implementation lives in `src/data/schema.ts` (Zod + inferred types); this file explains intent.

---

## 1. Core types

```ts
export type Cents = number;          // integer USD minor units
export type IsoDate = string;        // YYYY-MM-DD
export type IsoDateTime = string;    // ISO 8601 with offset
export type Slug = string;           // lowercase, hyphenated, unique

export type Weekday = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface DayHours {
  open: string | null;               // "17:00"
  close: string | null;              // "23:00" or "01:00" (overnight)
}

export type WeekHours = Record<Weekday, DayHours>;

export interface PostalAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;                     // 2-letter US state
  zip: string;                       // 12345 or 12345-6789
  instructions?: string;
}

export interface Address extends PostalAddress {
  id: string;
  label: string;                     // "Home", "Work"
  isDefault: boolean;
}
```

### Assets

```ts
export type SeedAssetKey = string;   // constrained by SEED_ASSETS in code

export type AssetRef =
  | { kind: 'seed'; key: SeedAssetKey; alt: string }
  | { kind: 'upload'; imageId: string; alt: string };

export interface ImageRecord {
  id: string;
  fullDataUrl: string;               // data:image/webp;base64,…
  thumbDataUrl: string;
  width: number;
  height: number;
  bytes: number;                     // decoded estimate
  alt: string;
  createdAt: IsoDateTime;
}
```

### Site content

```ts
export interface DeliveryConfig {
  feeCents: Cents;                   // 499
  freeOverCents: Cents;              // 6000
  minOrderCents: Cents;              // 2500
  taxRateBps: number;                // 0 (Oregon) — basis points, 850 = 8.5%
  prepMinutes: number;               // 15
  deliveryMinutes: number;           // 30
  radiusZips: string[];
  enforceHours: boolean;             // false for the demo
}

export interface Award {
  id: string;
  title: string;
  note: string;
  image: AssetRef;
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  detail: string;                    // "Regular since 2021"
}

export interface SiteContent {
  brand: { name: string; tagline: string; logoAlt: string };
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    videoAsset: SeedAssetKey;
    posterAsset: SeedAssetKey;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
  announcement: { enabled: boolean; text: string; href?: string };
  story: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    body: string[];
    chefName: string;
    chefTitle: string;
    chefBio: string;
    images: AssetRef[];
  };
  delivery: DeliveryConfig;
  hours: WeekHours;                  // default; locations may override
  contact: { email: string; phone: string };
  social: { instagram?: string; facebook?: string; tiktok?: string };
  newsletter: { heading: string; blurb: string };
  gallery: AssetRef[];
  awards: Award[];
  testimonials: Testimonial[];
}

export interface Location {
  id: string;
  slug: Slug;
  name: string;
  address: PostalAddress;
  phone: string;
  hours: WeekHours;
  image: AssetRef;
  mapUrl: string;                    // Google Maps search link
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  note?: string;
}
```

### Menu

```ts
export type DietTag = 'vegan' | 'vegetarian' | 'gluten-free' | 'spicy';
export type Allergen =
  | 'gluten' | 'dairy' | 'eggs' | 'fish' | 'shellfish'
  | 'tree-nuts' | 'peanuts' | 'soy' | 'sesame';

export interface Category {
  id: string;
  name: string;
  slug: Slug;
  description: string;
  sort: number;
  active: boolean;
}

export interface MenuItem {
  id: string;
  slug: Slug;
  name: string;
  description: string;
  priceCents: Cents;
  categoryId: string;
  image: AssetRef | null;            // null → placeholder
  diet: DietTag[];
  allergens: Allergen[];
  calories?: number;
  ageRestricted: boolean;            // 21+ badge
  available: boolean;
  featured: boolean;
  sort: number;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
```

### Accounts

```ts
export interface PasswordRecord {
  algo: 'PBKDF2-SHA256';
  iterations: number;                // 150000
  saltB64: string;
  hashB64: string;
}

export interface User {
  id: string;
  name: string;
  email: string;                     // normalized lowercase
  role: 'customer' | 'owner';
  password: PasswordRecord;
  addresses: Address[];
  favoriteItemIds: string[];
  createdAt: IsoDateTime;
}
```

### Cart & orders

```ts
export interface CartLine {
  itemId: string;
  qty: number;                       // 1..20
}

export type Fulfillment = 'delivery' | 'pickup';

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'ready'
  | 'out-for-delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderLine {
  itemId: string;
  name: string;                      // snapshot
  unitPriceCents: Cents;             // snapshot
  qty: number;
}

export interface OrderTotals {
  subtotalCents: Cents;
  deliveryFeeCents: Cents;
  taxCents: Cents;
  tipCents: Cents;
  totalCents: Cents;
}

export interface Order {
  id: string;
  number: string;                    // OMB-YYMMDD-XXXX
  userId?: string;
  customer: { name: string; email: string; phone: string };
  fulfillment: Fulfillment;
  locationId: string;                 // delivery → flagship; pickup → chosen
  address?: PostalAddress;           // delivery only
  slot: { type: 'asap' | 'scheduled'; at?: IsoDateTime };
  lines: OrderLine[];
  totals: OrderTotals;
  status: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    at: IsoDateTime;
    by: 'system' | 'owner' | 'customer';
  }>;
  placedAt: IsoDateTime;
  note?: string;
  paymentMethod: 'cash' | 'demo-card';
}
```

### Store payloads & meta

```ts
export interface CatalogState {
  site: SiteContent;
  locations: Location[];
  categories: Category[];
  items: MenuItem[];
  biteOverrides: Record<IsoDate, string>;   // date → itemId
}

export interface AccountState {
  users: User[];
  currentUserId: string | null;
  orders: Order[];
  newsletter: string[];
}

export interface CartState {
  lines: CartLine[];
}

export interface SessionMeta {
  schemaVersion: number;
  seedVersion: number;
  createdAt: IsoDateTime;
  lastActiveAt: IsoDateTime;
}
```

---

## 2. Storage contract

| Key | Payload | Write policy |
|-----|---------|--------------|
| `omb:v1:meta` | `SessionMeta` | On boot, reset |
| `omb:v1:catalog` | `CatalogState` | Synchronous on CMS save/reset |
| `omb:v1:account` | `AccountState` | Synchronous on auth/order/profile changes |
| `omb:v1:cart` | `CartState` | Debounced 200 ms; flush on hide |
| `omb:v1:images` | `Record<string, ImageRecord>` | Synchronous on upload/delete |

**Rules**

- All reads validated with Zod; invalid slices are reseeded independently.
- No writes before hydration completes.
- Namespace centralized in `keys.ts`; no ad-hoc storage calls.
- `resetAll()` removes only keys with the `omb:v1:` prefix.
- Usage = serialized size of all prefixed keys; budget 4.2 MB (of ~5 MB).
- If storage access throws, fall back to an in-memory adapter + persistent banner.

**Reset semantics**

| Action | Catalog | Account/users | Orders | Cart | Images |
|--------|---------|---------------|--------|------|--------|
| Restore sample menu & content | reseed | keep | keep | keep | clear |
| Clear orders | keep | keep | clear | keep | keep |
| Clear uploaded photos | replace uploads with placeholder | keep | keep | keep | clear |
| Reset everything | reseed | reseed + sign out | reseed (3 samples) | clear | clear |

---

## 3. Seed inventory

### Categories

| id | name | slug | sort |
|----|------|------|------|
| `cat-small-plates` | Small Plates | `small-plates` | 0 |
| `cat-fire` | From the Fire | `from-the-fire` | 1 |
| `cat-pasta` | Pasta & Grains | `pasta-and-grains` | 2 |
| `cat-sweets` | Sweet Finishes | `sweet-finishes` | 3 |
| `cat-sips` | Sips | `sips` | 4 |

### Dishes (21)

| # | Name | Category | Price | Diet | Allergens | Flags |
|---|------|----------|-------|------|-----------|-------|
| 1 | Charred Sourdough & Cultured Butter | Small Plates | $9.00 | vegetarian | gluten, dairy | |
| 2 | Smoked Beet Tartare | Small Plates | $14.00 | vegan, gluten-free | — | |
| 3 | Crispy Squash Blossoms | Small Plates | $13.00 | vegetarian | dairy, eggs | |
| 4 | Portland Crab Toast | Small Plates | $18.00 | — | shellfish, gluten, dairy | |
| 5 | Fire-Roasted Ribeye | From the Fire | $38.00 | gluten-free | — | featured |
| 6 | Cedar-Plank Salmon | From the Fire | $29.00 | gluten-free | fish | |
| 7 | Half Chicken Under a Brick | From the Fire | $26.00 | gluten-free | — | |
| 8 | Ember Mushroom Steak | From the Fire | $24.00 | vegan, gluten-free | — | |
| 9 | Lamb Shoulder for Two | From the Fire | $52.00 | gluten-free | — | |
| 10 | Wild Herb Gnocchi | Pasta & Grains | $26.00 | vegetarian | gluten, dairy, eggs | featured |
| 11 | Hand-Cut Pappardelle | Pasta & Grains | $24.00 | — | gluten, dairy, eggs | |
| 12 | Farro & Roasted Carrots | Pasta & Grains | $21.00 | vegan | gluten | |
| 13 | Smoked Cacio e Pepe | Pasta & Grains | $23.00 | vegetarian | gluten, dairy | |
| 14 | Strawberry Nocturne | Sweet Finishes | $16.00 | vegetarian | gluten, dairy, eggs | featured |
| 15 | Burnt Honey Panna Cotta | Sweet Finishes | $14.00 | vegetarian, gluten-free | dairy | |
| 16 | Olive Oil Chocolate Cake | Sweet Finishes | $15.00 | vegetarian | gluten, dairy, eggs | |
| 17 | Pear & Bay Leaf Sorbet | Sweet Finishes | $12.00 | vegan, gluten-free | — | |
| 18 | Garden After Rain | Sips | $12.00 | vegan, gluten-free | — | |
| 19 | Smoked Old Fashioned | Sips | $16.00 | — | — | 21+ |
| 20 | Alder Negroni | Sips | $15.00 | — | — | 21+ |
| 21 | Sparkling Elderflower | Sips | $9.00 | vegan, gluten-free | — | |

**Bite-of-the-Day rotation pool:** available + featured, sorted by `sort` → Ribeye, Gnocchi, Strawberry Nocturne. Rotation = days-since-epoch mod pool length; CMS override per date.

### Locations

| id | name | Address | Hours | Services |
|----|------|---------|-------|----------|
| `loc-alder` | Alder Street (flagship) | 204 Alder St, Portland, OR 97205 | Tue–Sun 5:00 pm–10:00 pm; Mon closed | delivery + pickup |
| `loc-pearl` | Pearl District | 1122 NW Marshall St, Portland, OR 97209 | Wed–Sun 5:00 pm–11:00 pm; Mon–Tue closed | pickup + delivery |

### Users

| Role | Name | Email | Password (public demo) |
|------|------|-------|------------------------|
| Customer | Jordan Lee | `demo@onemorebite.com` | `Demo1234!` |
| Owner | Sam Rivera | `owner@onemorebite.com` | `Owner1234!` |

Precompute PBKDF2 records with `scripts/hash-password.mjs`; never store plaintext.

### Sample orders (relative timestamps at seed time)

| Number | Fulfillment | Status | Placed | Notes |
|--------|-------------|--------|--------|-------|
| `OMB-…-A1B2` | delivery | delivered | now − 1 day | demo customer, 2 lines |
| `OMB-…-C3D4` | pickup | preparing | now − 20 min | guest |
| `OMB-…-E5F6` | delivery | out-for-delivery | now − 35 min | guest |

Seed orders are labeled “Sample” in the CMS. Their totals are computed with the same pricing function to keep the dashboard honest.

### Site content defaults

- Brand: One More Bite; tagline “Seasonal kitchen · Portland”.
- Hero: “Just one / more bite.”; subtitle “Food made slowly, shared freely, and remembered long after the last plate is cleared.”
- Story: “Familiar food, made surprising.” with 2 paragraphs and chef Sam Rivera.
- Delivery: fee $4.99, free over $60, min $25, tax 0 bps, prep 15 min, delivery 30 min, ZIPs `97201, 97204, 97205, 97209, 97210, 97212, 97214, 97217, 97227, 97232, 97239`, `enforceHours: false`.
- Newsletter: “Updates, secret menus & late-night dinners.”
- Gallery: 6 local images. Awards: 3. Testimonials: 3.

---

## 4. Pricing contract

```
subtotal    = Σ (unitPriceCents × qty)
deliveryFee = pickup ? 0 : (subtotal >= freeOverCents ? 0 : feeCents)
tax         = round(subtotal × taxRateBps / 10_000)
tip         = clamp(tipCents, 0, 10_000)
total       = subtotal + deliveryFee + tax + tip
minimumMet  = pickup || subtotal >= minOrderCents
```

**Example** (delivery, 0% tax):

| Line | Qty | Unit | Line |
|------|-----|------|------|
| Fire-Roasted Ribeye | 2 | $38.00 | $76.00 |
| Wild Herb Gnocchi | 1 | $26.00 | $26.00 |
| Pear & Bay Leaf Sorbet | 1 | $12.00 | $12.00 |

Subtotal $114.00 · delivery $0.00 (free over $60) · tax $0.00 · tip 15% $17.10 · **total $131.10**.

**Example** (pickup, 8.5% tax for logic testing): subtotal $50.00 → tax $4.25 → no fee → tip $5.00 → total $59.25.

**Rules:** integer cents only; round tax once; never tax the tip; the tax row is hidden when 0; the minimum applies to delivery only; the free-delivery threshold applies after discounts (no discounts in v1).

---

## 5. Order lifecycle

```
                 ┌──────────── cancelled ◄─────────────┐
                 │                                     │
received ──► preparing ──► ready ──► delivered          │
                 │              (pickup)                │
                 └──► out-for-delivery ──► delivered    │
                          (delivery)                    │
```

| From | Allowed to |
|------|------------|
| received | preparing, cancelled |
| preparing | ready (pickup), out-for-delivery (delivery), cancelled |
| ready | delivered, cancelled |
| out-for-delivery | delivered, cancelled (strong confirm) |
| delivered | — |
| cancelled | — |

**Auto-progress (demo, when not manually overridden):** received 0 s → preparing 60 s → out-for-delivery/ready 240 s → delivered 600 s. A 30 s ticker (paused when hidden) derives the status from `placedAt`, catches up once on load, and writes each change to `statusHistory` with `by: 'system'`. If the latest history entry was made by the owner or customer (manual change or cancellation), auto-progress stops for that order.

**Snapshots:** line names/prices are frozen at placement. Later CMS edits never change past orders.

**Order number:** `OMB-${YYMMDD}-${base36(4)}`; regenerate on collision (practically impossible, still checked).

---

## 6. Hours & time

- Timezone: `America/Los_Angeles` (constant `RESTAURANT_TZ`).
- Store times as `HH:mm`; display with `Intl.DateTimeFormat` (“5:00 pm”).
- Overnight window: `close <= open` means the window crosses midnight (e.g., 17:00–01:00). Open if `now >= open` today, or `now < close` and yesterday’s window crossed midnight.
- Closed day: `open === null || close === null`.
- `enforceHours` default **false** for the demo so reviewers can order at any hour; the logic and UI still support enforcement.
- Slot generation: 15-minute increments from `open + prepMinutes` to `close − deliveryMinutes`, for the next 7 open days; scheduled times must be in the future.
- Recompute open-now and slots on visibility change and at minute boundaries.

---

## 7. Validation contract

### Auth

| Field | Rule | Message |
|-------|------|---------|
| Name | 2–80 chars | “Enter your name.” |
| Email | RFC-ish, ≤ 254, unique (case-insensitive) | “Enter a valid email.” / “An account with this email already exists.” |
| Password | 8–72, letter + number | “Use at least 8 characters with a letter and a number.” |
| Confirm | equals password | “Passwords don’t match.” |
| Login | generic failure | “Email or password is incorrect.” |

### Checkout

| Field | Rule | Message |
|-------|------|---------|
| Name | 2–80 | “Enter the name for the order.” |
| Email | valid | “Enter a valid email for the receipt.” |
| Phone | 7–15 digits | “Enter a phone number we can reach you on.” |
| Line 1 | 3–120 | “Enter a street address.” |
| City | 2–80 | “Enter a city.” |
| State | 2 letters | “Use a 2-letter state.” |
| ZIP | 5 or 5+4; in radius for delivery | “We don’t deliver to that ZIP yet — try pickup.” |
| Slot | future, within hours (if enforced) | “Choose a time in the future.” |
| Tip | 0–$100 | “Enter a tip up to $100.” |
| Card | 16 digits + Luhn; future expiry; CVC 3–4 | “Check your card details.” |
| Note | ≤ 300 | “Keep notes under 300 characters.” |

### CMS dish

| Field | Rule |
|-------|------|
| Name | 2–80 |
| Slug | unique, `[a-z0-9-]`, 2–60 |
| Category | must exist and be active |
| Price | > 0, ≤ $1000, ≤ 2 decimals |
| Description | 10–240 |
| Calories | 0–5000 or empty |
| Image | optional; if present, alt 3–120 |
| Diet/allergens | known enum values only |

### Import

- File ≤ 4 MB; JSON object with `app: 'one-more-bite'`.
- `schemaVersion` supported; unknown → refuse.
- Validate catalog/account/images with Zod; image data URLs must start with `data:image/(webp|jpeg|png);base64,`.
- Max 6 uploads; each ≤ 400 KB.
- Preview counts before replacing; any failure → no writes.

---

## 8. Limits & constants

```ts
export const RESTAURANT_TZ = 'America/Los_Angeles';
export const CURRENCY = 'USD';
export const SCHEMA_VERSION = 1;
export const SEED_VERSION = 1;

export const MAX_CART_QTY = 20;
export const MAX_CART_LINES = 50;
export const MAX_UPLOADS = 6;
export const MAX_UPLOAD_SOURCE_BYTES = 8 * 1024 * 1024;
export const IMAGE_FULL_MAX_BYTES = 350 * 1024;
export const IMAGE_THUMB_MAX_BYTES = 60 * 1024;
export const IMAGE_FULL_EDGE = 1400;
export const IMAGE_THUMB_EDGE = 480;
export const SESSION_BUDGET_BYTES = 4.2 * 1024 * 1024;
export const LOGIN_MAX_ATTEMPTS = 5;
export const LOGIN_COOLDOWN_MS = 60_000;
```

---

## 9. Error message conventions

- Say what happened and what to do next.
- Name the object in destructive confirmations.
- Never expose stack traces in production.
- Centralize strings in `src/lib/messages.ts` so tests can assert them.

Examples:

| Situation | Copy |
|-----------|------|
| Quota | “Demo storage is full. Remove a photo or reset the demo data.” |
| Storage unavailable | “This browser is blocking local storage. Changes won’t survive a reload.” |
| Sold out | “That dish just sold out. Try another.” |
| Min order | “Add $8.00 more to place a delivery order.” |
| ZIP | “We don’t deliver to 97299 yet. Pickup is available.” |
| Wrong login | “Email or password is incorrect.” |
| Import invalid | “This backup doesn’t match the current data format.” |
| Order missing | “We can’t find that order in this session.” |
| Image too large | “That image is too large. Try one under 8 MB.” |
| Too many uploads | “You can keep up to 6 uploaded photos in this demo.” |
