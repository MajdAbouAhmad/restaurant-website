# 05 — Phase Tasks: Public Experience (P3–P5)

Level 2 tasks with Level 3 detail for the home page, menu, cart, checkout, and orders.

---

# P3 — Home experience

## P3-T1 — Home composition

**Files:** `src/pages/HomePage.tsx`, `src/features/home/*`

Compose sections in this order (the order is part of the brief):

1. `Hero`
2. `BiteOfTheDay`
3. `QuickActions` (menu / order / locations)
4. `Story`
5. `PopularBites`
6. `DeliverySteps`
7. `AwardsAndTestimonials`
8. `Gallery`
9. `LocationsPreview`
10. `NewsletterCta`
11. `SiteFooter` (layout-level)

Add `PageMeta` with the restaurant title/description. Use `<main id="main">` and section landmarks.

**Acceptance:** all sections render from seed; anchors work with the sticky header offset.

## P3-T2 — Hero with video + scroll overlay

**Files:** `src/features/home/Hero.tsx`, `src/components/media/VideoHero.tsx`, `src/components/layout/SiteHeader.tsx`

### L3 — layout mechanics

```tsx
<section className="relative h-[160svh] bg-forest-900 text-white">
  <div className="sticky top-0 h-svh overflow-hidden">
    <VideoHero poster={poster} src={video} />
    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,13,8,.65),rgba(5,13,8,.12)_40%,rgba(5,13,8,.8))]" />
    <div className="relative z-10 mx-auto flex h-full max-w-[1500px] items-end px-5 pb-20 md:px-10">
      {/* eyebrow, h1, intro, CTAs, scroll cue */}
    </div>
  </div>
</section>
```

- The next section uses `relative z-10 -mt-[10svh] rounded-t-[2.5rem] md:-mt-[12vh] md:rounded-t-[4rem]` and an opaque background. As it scrolls up, it covers the pinned video — the “overlay” effect.
- The hero container is taller than the viewport (`160svh`) so the sticky child has room to stay pinned while the next section slides over it.
- Header is global/fixed (`z-30`): transparent while over the hero, solid cream/ink when the first cream section reaches it (sentinel + `IntersectionObserver`). Do not use a raw scroll listener.

### L3 — video behavior

- `poster` is a local WebP; the `<video>` is `muted`, `loop`, `playsInline`, `preload="metadata"`, `aria-hidden="true"`, `tabIndex={-1}`.
- Start playback when the hero is visible; pause when it leaves the viewport (IntersectionObserver). Recompute on visibility change.
- If `play()` rejects (battery saver/autoplay policy), leave the poster; do not show an error.
- `prefers-reduced-motion: reduce`: no autoplay, no parallax/scale; show the poster and an optional user-initiated play button.
- Optional progressive enhancement:
  ```css
  @supports (animation-timeline: scroll()) {
    .hero-media { animation: hero-settle linear both; animation-timeline: scroll(root); animation-range: 0 90svh; }
    @keyframes hero-settle { to { transform: scale(1.05); filter: brightness(.9); } }
  }
  ```
  Disable under reduced motion. The page must look complete without it.
- Encode the local `meal.mp4`:
  ```bash
  ffmpeg -i meal.mp4 -vf "scale=1920:-2" -c:v libx264 -crf 26 -preset slow -an -movflags +faststart hero.mp4
  ffmpeg -ss 1 -i hero.mp4 -frames:v 1 -vf "scale=2000:-2" hero-poster.webp
  ```
  Target ≤ 6 MB; keep a 720p source if mobile data is a concern.

### L3 — content

- Eyebrow: “Seasonal kitchen · Portland”.
- H1: “Just one / more bite.” with the second line italic lime.
- Intro: one short sentence.
- CTAs: “View menu” (primary) and “Order delivery” (secondary). Both are real links.
- Scroll cue: “Scroll to taste” + a 1px line; hidden on reduced motion? Keep static.
- Contrast: white/75 minimum for small copy over the gradient; verify.

**Acceptance:** overlay works on Chrome/Safari/Firefox and iOS Safari; no scroll trap; poster is the LCP element; no CLS.

## P3-T3 — Bite of the Day

**Files:** `src/features/home/BiteOfTheDay.tsx`, `src/hooks/useBiteOfDay.ts`

- Card layout: image (4:5), eyebrow “Bite of the day · Friday”, name, description, diet tags, price, “Add to cart”, “See the full menu”.
- Badge: “Today only”.
- Data: `useBiteOfDay()` (rotation + CMS override).
- Add uses the cart action; toast with “View cart”.
- If no eligible item: render nothing (do not show an empty section).
- If the item is sold out: fall back to rotation; never show a broken card.
- Recompute the date on focus/visibility so a tab left open overnight updates.

**Acceptance:** deterministic per date; override works; hidden when empty; add-to-cart announces.

## P3-T4 — Quick actions

**Files:** `src/features/home/QuickActions.tsx`

Three large cards with icon/image, title, one-line description, and arrow:

| Card | Route | Copy |
|------|-------|------|
| Check the menu | `/menu` | “Small plates, fire-cooked mains, and sweets.” |
| Order delivery | `/order` | “Hot food at your door in about 30 minutes.” |
| Find a location | `/locations` | “Two rooms in Portland. Walk-ins welcome.” |

- Hover/focus lifts the card and moves the arrow; the whole card is one link (no nested interactive elements).
- On mobile, stack; each card ≥ 44px target.

**Acceptance:** keyboard focus outlines the whole card; routes correct.

## P3-T5 — Story / chef

**Files:** `src/features/home/Story.tsx`

- Two-column editorial layout: eyebrow, large headline with italic accent, two paragraphs, “Read our story” → `/about`.
- Images: kitchen (4:3) + chef portrait (4:5) with reveal animation; local assets; alt text.
- Signature asset if available (`sign.png`) with a descriptive alt or `aria-hidden` if decorative.

**Acceptance:** images lazy-load below the fold; no layout shift; copy is final.

## P3-T6 — Popular bites carousel

**Files:** `src/features/home/PopularBites.tsx`, `src/components/commerce/DishCard.tsx`

- Horizontal scroll container with `scroll-snap-type: x mandatory`, hidden scrollbar, 82vw cards on mobile.
- Prev/next buttons call `scrollBy({ left: width * 0.72 * direction, behavior: 'smooth' })`; respect reduced motion (`auto`).
- Keyboard: the container is focusable (`tabIndex={0}`) with arrow-key scrolling; buttons have labels.
- No autoplay. “Drag or swipe” hint.
- Cards: image, index badge, name, description, price, “Order now” link to the item dialog or `/menu?item=slug`.
- Use featured items; if fewer than 3, fall back to top-sorted available items.

**Acceptance:** buttons disabled/hidden at ends? (Optional; keep enabled but no-op is fine.) Keyboard scroll works; no horizontal page scroll.

## P3-T7 — Delivery steps

**Files:** `src/features/home/DeliverySteps.tsx`

- Dark section with eyebrow, headline, and three numbered steps: Choose your dishes → We cook it fresh → Delivered hot.
- Pull fee, free-over threshold, minimum order, and ETA from `site.delivery`.
- Include a ZIP coverage mini-check (reuse `CoverageChecker`) and CTA “Start an order”.
- Closed-now state: show next opening without blocking the CTA (demo orders allowed by default; see `enforceHours`).

**Acceptance:** numbers match config; ZIP check gives immediate feedback; no fake countdowns.

## P3-T8 — Awards & testimonials

**Files:** `src/features/home/AwardsAndTestimonials.tsx`

- 3–4 award marks (local images) with name and a one-line note.
- 3 testimonial quotes with first name + initial; mark as sample content in the footer/README, not on every card.
- Avoid fake star ratings unless labeled demo.

**Acceptance:** responsive grid; images have alt text or are decorative.

## P3-T9 — Gallery + lightbox

**Files:** `src/features/home/Gallery.tsx`, `src/components/media/GalleryLightbox.tsx`

- 6 local images in an asymmetric grid; hover scale (reduced-motion safe).
- Clicking opens a native `<dialog>` lightbox with the full image, counter, prev/next, close.
- Arrow keys navigate; Esc closes; focus returns to the thumbnail.
- Thumbnails are buttons with `aria-label="View photo: …"`.

**Acceptance:** keyboard-only navigation works; no focus escape; images have dimensions to prevent CLS.

## P3-T10 — Locations preview

**Files:** `src/features/home/LocationsPreview.tsx`

- Flagship card: name, address, phone, hours, open-now badge, “Get directions” (external, safe rel), “All locations”.
- Use the static map panel or a local image; no third-party map script.
- Open-now recomputes every minute.

**Acceptance:** open/closed label correct; phone link uses `tel:`; directions open a new tab.

## P3-T11 — Newsletter CTA

**Files:** `src/features/home/NewsletterCta.tsx`, `src/features/newsletter/*`

- Lime section with headline, short blurb, email input, submit.
- Validate email; prevent duplicates (case-insensitive); store in `account.newsletter`; success toast.
- Privacy note: “Demo only — this email stays in this tab.”
- If storage fails, still show a clear error; do not pretend success.

**Acceptance:** invalid email inline error; duplicate handled; success announced.

## P3-T12 — Home tests

- Renders hero headline and CTAs.
- Bite of the Day renders from seed and hides when no items.
- Quick action links route correctly.
- Carousel buttons change scroll position (mock `scrollBy`).
- Newsletter validates and stores.
- axe smoke on home.

**Acceptance:** tests pass; Lighthouse baseline captured in the phase notes.

---

# P4 — Menu experience

## P4-T1 — Menu page shell

**Files:** `src/pages/MenuPage.tsx`, `src/features/menu/*`

- Compact hero strip: eyebrow “The menu”, h1, one-line intro.
- Sticky filter bar below the global header (account for header height).
- Sections: search + sort, diet chips, category tabs, result count, grid.
- `PageMeta` with menu-specific title/description.

**Acceptance:** page works at 320px with no horizontal page scroll.

## P4-T2 — URL state

**Files:** `src/features/menu/useMenuParams.ts`

**L3**

- Params: `category` (slug), `q`, `diet` (comma-separated), `sort` (`recommended|price-asc|price-desc|name`), `item` (slug).
- Read with `useSearchParams`; validate against known categories/diets/sorts; ignore invalid values.
- Write with `setSearchParams(next, { replace: true })` for typing (avoid history spam); use push for category changes so Back is meaningful.
- Opening/closing an item updates only `item`; closing restores focus to the card.
- Reset button clears all except `category`? Clear everything and scroll to top of results.

**Acceptance:** Back/Forward restore filters and the open item; reload preserves state; shareable URLs.

## P4-T3 — Search, filters, sort

**Files:** `src/features/menu/{MenuFilters,SearchField,CategoryTabs,FilterChips}.tsx`, `src/store/selectors.ts`

**L3 — filtering**

```ts
const normalize = (s: string) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

const filtered = items
  .filter(i => category === 'all' || i.categoryId === categoryId)
  .filter(i => diets.every(d => i.diet.includes(d)))       // AND semantics
  .filter(i => !query || normalize(`${i.name} ${i.description}`).includes(normalize(query)))
  .sort(sortFn);
```

- Debounce search 200 ms; keep the input controlled and responsive.
- Result count in an `aria-live="polite"` region: “18 dishes”.
- Category tabs scroll horizontally on mobile; `aria-current="page"` on the active tab.
- Diet chips: toggle buttons with `aria-pressed`; include a “Clear filters” action when any are active.
- Sort select with a visible label.
- Empty state: “No dishes match those filters” + “Clear filters” + “See everything”.

**Acceptance:** combined filters are correct; no results state is helpful; counts announce once per change.

## P4-T4 — Dish grid and cards

**Files:** `src/features/menu/MenuGrid.tsx`, `src/components/commerce/DishCard.tsx`

- Grid: 1 / 2 / 3 columns at base / md / xl; gap 20–32px.
- Card: 4:5 image, sold-out overlay, featured badge, name, description (2-line clamp), diet tags (max 3 + “+n”), price, add button.
- Sold out: image desaturated, overlay “Sold out today”, add disabled with an accessible reason.
- The card is not a single link; the title/image open the dialog, and the add button is separate.
- Images: `ResponsiveImage` with `srcset` at 400/800/1200, `sizes` matching the grid, `loading="lazy"`, fixed aspect ratio.

**Acceptance:** no nested interactive elements; add and detail are independently keyboard reachable.

## P4-T5 — Dish detail dialog

**Files:** `src/features/menu/DishDialog.tsx`

- Deep link: `?item=slug`. Invalid slug → ignore and remove the param.
- Content: full image, name, description, price, diet tags, allergens, calories (if present), quantity stepper, add button.
- Allergen note: “Please tell us about allergies before ordering.” Not a medical guarantee.
- Add: adds `qty`, closes? Keep open with a confirmation toast and “View cart” action; choose **close** for speed on mobile. Document the choice.
- Focus returns to the card that opened it (store the trigger id or rely on native dialog return behavior; verify).
- Body scroll locked while open; Esc/backdrop close.

**Acceptance:** deep link opens on load; closing removes only `item`; focus returns correctly.

## P4-T6 — Cart integration

- Add from card/dialog calls `cart.add(itemId, qty)`.
- Toast: “Added Fire-Roasted Ribeye” + “View cart”.
- Cart button count updates; `aria-live` announcement is throttled (no spam on rapid adds).
- If the item became unavailable between render and click, reject with “That dish just sold out.”

**Acceptance:** count and toast correct; no double-add from double-click (button disables briefly or action is idempotent per click).

## P4-T7 — Menu tests

- Filters: category, query, diet AND, sort.
- URL round-trip: set filters → reload → same results.
- Sold-out item cannot be added.
- Dialog deep link + close.
- Empty state reset.
- axe smoke.

**Acceptance:** tests pass; menu Lighthouse a11y ≥ 95.

---

# P5 — Cart, checkout & orders

## P5-T1 — Cart drawer

**Files:** `src/features/cart/{CartDrawer,CartLineItem,CartButton}.tsx`

- Native `<dialog>` side sheet; opens from the header cart button and after “View cart” toasts.
- Line: thumb, name, unit price, quantity stepper, line total, remove button.
- Footer: subtotal, minimum-order progress (“Add $8.00 more for delivery”), free-delivery progress, “Checkout” button.
- Empty: illustration/icon, “Your cart is empty”, “Browse the menu”.
- Removing the last item keeps the drawer open with the empty state.
- `aria-live` for line changes; focus moves to the drawer title on open and returns to the trigger on close.

**Acceptance:** quantity clamps 1–20; remove works; totals update; checkout disabled below minimum with an explanation.

## P5-T2 — Pricing engine

**Files:** `src/lib/money.ts`, tests

### L3 — rules

```
subtotal      = Σ (item.priceCents × qty)
deliveryFee   = fulfillment === 'pickup' ? 0
              : subtotal >= freeOverCents ? 0
              : feeCents
taxable       = subtotal
tax           = round(taxable × taxRateBps / 10_000)
tip           = clamp(tipCents, 0, 100_00)
total         = subtotal + deliveryFee + tax + tip
minimumMet    = fulfillment === 'pickup' || subtotal >= minOrderCents
```

- All values are integer cents; only the final display formats currency.
- Tax defaults to **0 bps** (Oregon has no sales tax) but is configurable in the CMS. Show the tax row only when `tax > 0`.
- Tip presets 0/10/15/20%; default **0** (no pre-selected guilt tip); custom input validated to ≤ $100.
- Fee/tax apply to food only; tip is never taxed. Document this in code comments and the README.
- Rounding: `Math.round` once, at the tax step; never round intermediate line totals.
- Tests: whole/odd cents, free threshold boundary, pickup, 0% and 8.5% tax, custom tip, min order.

**Acceptance:** property-style tests (`qty 1..20`, random prices) produce no negative/NaN totals.

## P5-T3 — Checkout page shell

**Files:** `src/pages/CheckoutPage.tsx`, `src/features/checkout/*`

- If cart empty: branded empty state with “Start your order” → `/menu` and popular items.
- Layout: form column + sticky summary (`lg`); summary collapses into a `<details>` panel on mobile.
- Sections numbered 1–5: Contact, Fulfillment/Address, Time, Payment, Note.
- Submit label: “Place order · $131.10” (total included).
- Demo notice near payment: “Demo checkout — no payment will be taken.”
- `PageMeta` `noindex` for checkout/confirmation.

**Acceptance:** keyboard order is logical; summary total matches the submit label.

## P5-T4 — Contact, fulfillment, address

**Files:** `src/features/checkout/{ContactSection,FulfillmentToggle,AddressForm}.tsx`, `src/lib/validation/checkout.ts`

**Validation**

| Field | Rule |
|-------|------|
| Name | 2–80 chars, required |
| Email | valid format, ≤ 254 |
| Phone | 7–15 digits after stripping spaces/dashes/parens; allow leading `+` |
| Line 1 | 3–120 |
| Line 2 | ≤ 120, optional |
| City | 2–80 |
| State | 2 uppercase letters (US) |
| ZIP | `12345` or `12345-6789`; must be in `radiusZips` for delivery |
| Instructions | ≤ 300, optional |

- Fulfillment toggle: Delivery (default) / Pickup. Pickup hides the address and fee, shows the location picker.
- Delivery is fulfilled by the flagship location (the first location with `deliveryEnabled`); pickup requires choosing a location with `pickupEnabled`.
- ZIP outside coverage: inline warning + “Switch to pickup” action; submit blocked.
- Prefill from the signed-in user’s default address; never overwrite user edits on re-render.
- `autocomplete`: `name`, `email`, `tel`, `street-address`, `address-line2`, `address-level2`, `address-level1`, `postal-code`.

**Acceptance:** errors appear on blur/submit, are announced, and focus moves to the summary; switching fulfillment preserves valid shared fields.

## P5-T5 — Time, tip, payment, note

**Files:** `src/features/checkout/{TimeSection,TipSelector,PaymentSection,NoteSection}.tsx`, `src/lib/hours.ts`

**Time slots**

- Generate 15-minute slots from `open + prepMinutes` to `close - deliveryMinutes` for the next 7 open days.
- ASAP shows an ETA (“25–35 min”); scheduled requires a valid future slot.
- If closed and `enforceHours` is true, only future slots are offered; if false (demo default), ASAP is allowed with a subtle “Demo orders accepted anytime” note.
- Slots are recomputed when the day changes or the tab becomes visible.

**Payment**

- Default: “Pay on delivery” (cash/card at the door).
- Optional “Demo card”: number (16 digits, Luhn check), expiry (future), CVC (3–4). Values live in component state only; never written to the store, storage, logs, or order. Clear on unmount.
- No real processor. Copy states this plainly.

**Tip**

- Presets 0/10/15/20 + custom; default 0; shows the resulting total immediately.
- Pickup also allows a tip (optional), but no delivery fee.

**Note**

- ≤ 300 chars; counter; included in the order and CMS detail.

**Acceptance:** past slots rejected; card data absent from sessionStorage after placement (verify in DevTools/test); tip updates totals.

## P5-T6 — Place order

**Files:** `src/store/account.ts` (`placeOrder`), `src/lib/orders.ts`

### L3 — action sequence

1. Guard `isPlacing` (component + store) to prevent double submits.
2. Re-read cart + catalog; if any line is missing/sold out, abort with a specific message and refresh the cart.
3. Recompute totals server-side-style from current prices (never trust displayed totals).
4. Validate the full checkout payload with Zod.
5. Check minimum order, ZIP coverage, and time slot again.
6. Generate `id` (UUID) and `number` (`OMB-YYMMDD-XXXX`, base36, collision-checked).
7. Snapshot each line: `{ itemId, name, unitPriceCents, qty, note? }`.
8. Create the order with `status: 'received'`, `statusHistory`, `placedAt`, `paymentMethod`, `userId?`.
9. Persist the account slice **synchronously**; if persistence fails, do not navigate — show an error and keep the cart.
10. Clear the cart (persist) and navigate to `/order/confirmation/:id` with `replace: true`.
11. Show a success toast.

**Edge cases:** item price changed since the cart was rendered → show “Prices updated” and require a second confirm? Keep it simple: recompute and display the new total on the confirmation; tests cover it. Deleted item → abort with a clear message.

**Acceptance:** exactly one order per submit; totals match; cart clears only on success.

## P5-T7 — Confirmation & tracking

**Files:** `src/pages/OrderConfirmationPage.tsx`, `src/components/commerce/OrderStatusTimeline.tsx`, `src/hooks/useOrderProgress.ts`

- Header: “Order confirmed”, order number, ETA, fulfillment method.
- Timeline labels adapt: `ready` → “Ready for pickup”, `out-for-delivery` → “On the way”, `delivered` → “Delivered” (or “Picked up” for pickup orders).
- Receipt: lines, totals, address/pickup location, note, payment method label (“Pay on delivery”).
- Actions: “Back to menu”, “View order history” (if signed in), “Print receipt” (`window.print` with print styles) — optional.
- Missing order (new tab/session): friendly “We can’t find that order in this session” + menu link; no crash.
- Auto-progress (demo): a single app-level ticker (every 30 s, paused when hidden) derives the next status from `placedAt` — received 0 s, preparing 60 s, out/ready 240 s, delivered 600 s — and writes it with `by: 'system'` when it changes. On load, catch up once. If the latest history entry was made by the owner or customer (manual change or cancellation), stop auto-progress for that order.
- Status changes are announced via `aria-live` only when the status actually changes.

**Acceptance:** reload finds the order; new session shows fallback; timeline is accurate and accessible.

## P5-T8 — Order history hooks

- `useOrdersForUser(userId)` → newest first.
- `useOrderById(id)` → order or `undefined`.
- Reuse the timeline and receipt components in account/CMS.
- Orders are session-scoped; no cross-tab sync promise.

**Acceptance:** demo customer sees the seeded sample order; a new order appears immediately.

## P5-T9 — Cart/checkout tests

**Unit:** pricing matrix, slot generation, ZIP validation, order number format, snapshot integrity.

**Integration:**
1. Add two items → cart totals → checkout delivery → place → confirmation → cart empty.
2. Pickup hides address and fee; min order ignored.
3. Unsupported ZIP blocks delivery, pickup unblocks.
4. Double-click place → one order.
5. Reload confirmation → order still found.
6. New session (fresh storage) → order not found fallback.
7. Card fields never persisted (inspect storage).
8. axe smoke on cart dialog and checkout.

**Acceptance:** all pass; no console errors.
