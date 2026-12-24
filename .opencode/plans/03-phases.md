# 03 — Phases (Level 1)

This is the **Level 1** plan: shippable phases, in order, with exit criteria. Level 2/3 task breakdowns live in files 04–07.

## Phase dependency graph

```
P0 Foundation
 └─► P1 Design system & shell
      └─► P2 Data, seed, persistence
           ├─► P3 Home
           │    └─► P4 Menu ─► P5 Cart & checkout
           ├─► P6 Accounts
           └─► P7 CMS
                └─► P8 Locations & about
                     └─► P9 Quality
                          └─► P10 Launch
```

P4 and P6 can run in parallel once P2 is stable. P7 depends on P2 and benefits from P4 (shared dish form patterns) and P5 (order data).

## Milestones

| Milestone | End of | Demo script |
|-----------|--------|-------------|
| **M1 — Walking skeleton** | P2 | Open a fresh tab → seeded menu renders → reload keeps an edit → reset restores seed |
| **M2 — Orderable demo** | P5 | Browse menu → add two dishes → checkout delivery → confirmation with status |
| **M3 — Owner-ready** | P7 | Owner logs in → adds a dish with photo → edits the Bite of the Day → advances an order → resets data |
| **M4 — Portfolio-ready** | P10 | Deployed, accessible, fast, tested, documented, with a 3-minute reviewer script |

---

## P0 — Foundation & migration

**Objective:** replace CRA with a modern, typed build and make quality gates runnable before feature work.

**Deliverables**

- Vite + React 19 + TypeScript project booting in dev and building for production.
- Tailwind v4 wired with theme tokens.
- ESLint 9 flat config + Prettier + Vitest/RTL/axe setup.
- CI workflow running typecheck, lint, tests, and build.
- Old scaffolding archived; assets preserved.
- Updated scripts and README.

**Exit criteria**

- [ ] `npm run dev` renders a Tailwind-styled placeholder.
- [ ] `npm run build` emits `dist/` with no type errors.
- [ ] `npm run typecheck`, `npm run lint`, `npm run test` pass.
- [ ] CI is green on a PR.
- [ ] No `react-scripts`, CRA config, or Emotion imports remain.
- [ ] Fonts and tokens are ready for P1 (or explicitly deferred with a stub).

**Risks:** migration churn (mitigate by doing it before feature work); Tailwind v4 plugin configuration; stale CRA assumptions (`%PUBLIC_URL%`, `process.env`).

**Estimate:** 0.5–1 day.

---

## P1 — Design system & app shell

**Objective:** make the app feel like One More Bite before adding business logic.

**Deliverables**

- Theme tokens, global styles, self-hosted fonts.
- UI primitives: buttons, links, badges, fields, dialogs/drawers, toasts, skeletons, empty/error states.
- Public shell: header (transparent → solid), mobile nav, cart button, account menu, footer, skip link.
- Router skeleton with lazy routes, guards’ placeholders, 404, error boundary, scroll restoration.
- Route metadata helper.
- Component gallery (dev-only) for visual/regression checks.

**Exit criteria**

- [ ] All primitives render in light/dark contexts and pass keyboard checks.
- [ ] Header transitions correctly over a placeholder hero.
- [ ] Mobile nav and cart drawer trap focus, close on Esc, and restore focus.
- [ ] A deep link to an unknown route shows the branded 404.
- [ ] Toasts announce via `aria-live` and support an action.
- [ ] No layout shift from fonts (fallback metrics checked).

**Risks:** over-building primitives; mitigate by shipping only components listed in `02-design-system.md` and adding later when a page needs them.

**Estimate:** 1–1.5 days.

---

## P2 — Data, seed & session persistence

**Objective:** prove the session-only data model end to end with real content.

**Deliverables**

- Zod schemas + inferred TypeScript types.
- Seed: site content, 5 categories, 21 dishes, 2 locations, 2 users, 3 sample orders, gallery/awards/testimonials, asset registry.
- Storage adapter with validation, versioning, debounce/flush, quota guard, usage meter.
- Boot sequence: seed on first visit, migrate/validate on later loads, prune cart, resolve auth.
- Stores: catalog, account, cart, ui; actions and selectors.
- Image pipeline: resize/compress/encode/data URL, limits, error messages.
- Unit tests for money, hours, Bite of the Day, storage, seed integrity.

**Exit criteria**

- [ ] Fresh tab seeds automatically and looks populated.
- [ ] Reload preserves a catalog edit and a cart.
- [ ] A new browser context/tab starts from seed (or explicitly documents tab duplication).
- [ ] Reset restores seed and clears uploads/orders per option.
- [ ] Corrupt JSON falls back safely without a blank screen.
- [ ] Quota failure rolls back and shows a recoverable toast.
- [ ] Seed integrity test passes (unique IDs/slugs, valid refs, positive prices, image keys exist).
- [ ] Core helpers have high test coverage.

**Risks:** image quota (cap + compress), schema drift (single source of truth), async crypto at boot (precomputed seed hashes).

**Estimate:** 1.5–2 days.

---

## P3 — Home experience

**Objective:** deliver the portfolio’s first impression and the full marketing narrative.

**Deliverables**

- Hero with local video, poster, scroll overlay, header transition, headline, CTAs, scroll cue.
- Bite of the Day section (deterministic daily pick + CMS override).
- Three action cards: Check the menu, Order delivery, Find a location.
- Story/chef section.
- Popular bites carousel.
- Delivery steps + fee/radius/ETA summary.
- Awards/testimonials.
- Gallery + lightbox.
- Locations preview with open-now.
- Newsletter form.
- Footer.
- Home integration tests + Lighthouse baseline.

**Exit criteria**

- [ ] Video plays muted, pauses offscreen, and falls back to the poster on reduced motion or failure.
- [ ] The next section visibly slides over the video while scrolling; no scroll trap or jank.
- [ ] Bite of the Day changes with the date and respects the CMS override.
- [ ] Every CTA routes to the right page/section.
- [ ] Carousel works with buttons, keyboard, touch, and reduced motion.
- [ ] Gallery lightbox is keyboard accessible.
- [ ] Home Lighthouse mobile ≥ 90 Performance and Accessibility (pre-final polish).
- [ ] No external network requests at runtime.

**Risks:** video LCP, sticky behavior on iOS, oversized images, carousel accessibility.

**Estimate:** 2–3 days.

---

## P4 — Menu experience

**Objective:** make browsing and choosing food effortless.

**Deliverables**

- Menu page with category tabs, search, diet filters, sort, results count.
- URL-driven state (`?category=&q=&diet=&sort=&item=`).
- Dish grid/cards with availability, tags, prices, add-to-cart.
- Dish detail dialog with deep link, allergens, calories, quantity, add.
- Empty/loading/error states.
- Integration tests for filtering and adding.

**Exit criteria**

- [ ] Filters combine correctly and survive reload/back/forward via the URL.
- [ ] Search is debounced, accent-insensitive, and clears easily.
- [ ] Sold-out items are clearly marked and cannot be added.
- [ ] Deep link to an item opens the dialog; closing removes the param and restores focus.
- [ ] Adding from grid and dialog updates the cart count and announces it.
- [ ] Empty results show a helpful reset action.
- [ ] Menu page passes keyboard and screen-reader smoke checks.

**Risks:** filter-state complexity; mitigate with one reducer + URL as source of truth.

**Estimate:** 1.5–2 days.

---

## P5 — Cart, checkout & orders

**Objective:** complete the core commercial loop with trustworthy totals.

**Deliverables**

- Cart drawer: lines, steppers, remove, subtotal, minimum-order notice, checkout CTA.
- Pricing engine: subtotal, delivery fee, tax (default 0%), tip, total; integer cents.
- Checkout: contact, fulfillment, address + ZIP coverage, time slots, tip, demo payment, note.
- Order placement: revalidation, snapshot lines, idempotency guard, order number.
- Confirmation page with receipt and status timeline.
- Order history hooks for account/CMS.
- Unit + integration tests for pricing and checkout.

**Exit criteria**

- [ ] Totals match the documented rules for delivery, pickup, free-delivery threshold, tax, and tip.
- [ ] Empty cart cannot reach a submittable checkout.
- [ ] Invalid/unsupported ZIP offers pickup or a clear message.
- [ ] Scheduled times in the past are rejected.
- [ ] Double-clicking “Place order” creates exactly one order.
- [ ] Cart is cleared and confirmation shows the correct order.
- [ ] Order is visible to the owner view and account history (once P6/P7 land).
- [ ] Card fields are never persisted; demo notice is visible.
- [ ] Reloading confirmation still finds the order; a new session shows a friendly fallback.

**Risks:** rounding/tax edge cases, stale cart items, simulated payment confusion; mitigate with tests and explicit copy.

**Estimate:** 2–2.5 days.

---

## P6 — Accounts

**Objective:** demonstrate a complete, honest demo auth flow.

**Deliverables**

- Auth service: PBKDF2-SHA256 hashing, salt, verify, attempt cooldown.
- Register/login/logout with validation and demo notice.
- Seeded customer and owner credentials (precomputed hashes).
- Guards and redirects (`RequireUser`, `RequireOwner`, guest-only auth routes).
- Account overview, profile edit, addresses CRUD, order history/detail.
- Optional favorites.
- Auth/account tests.

**Exit criteria**

- [ ] Register validates name/email/password and prevents duplicate emails.
- [ ] Login errors are generic; five failures trigger a short cooldown.
- [ ] Session user survives reload but disappears on tab close.
- [ ] Protected routes redirect with a safe `from` path and return after login.
- [ ] Customers cannot access `/admin`; owners can.
- [ ] Address CRUD and order history work for the signed-in user.
- [ ] Demo disclaimer is visible on auth screens.

**Risks:** misleading security claims; mitigate with visible copy and README hardening notes. Web Crypto availability on non-secure origins; show a clear message.

**Estimate:** 1.5–2 days.

---

## P7 — CMS

**Objective:** let the owner run the demo without touching code.

**Deliverables**

- Admin shell: sidebar, topbar, storage meter, demo banner, mobile drawer.
- Dashboard: item counts, available/featured, today’s orders/revenue, recent orders, quick actions.
- Menu manager: table/grid, search, category filter, availability/featured toggles, reorder, duplicate, delete + undo.
- Dish editor: RHF + Zod, live preview, slug, price, tags, allergens, image uploader, alt text.
- Category manager with delete guard.
- Bite of the Day editor with override + preview.
- Orders manager: filters, detail, status transitions, cancel.
- Content editor: hero, story, hours, locations, delivery settings, announcement, social.
- Data tools: export, import (validated), reset options, clear session, usage.
- CMS tests and accessibility pass.

**Exit criteria**

- [ ] Owner can add a dish with a photo in under 60 seconds.
- [ ] Edits appear on public pages immediately; availability changes warn the cart.
- [ ] Delete offers undo; category deletion with dishes is blocked with guidance.
- [ ] Unsaved changes are guarded on navigation.
- [ ] Image upload rejects invalid/oversized files and explains why.
- [ ] Import validates, previews counts, and refuses bad data without partial writes.
- [ ] Reset options do exactly what they say; full reset reseeds and signs out.
- [ ] All admin flows are keyboard operable; tables have proper semantics.
- [ ] Storage meter updates after uploads/deletes.

**Risks:** CMS scope creep; mitigate by freezing the screen list above. Large forms; mitigate with sections, sticky save, and a preview column.

**Estimate:** 3–4 days.

---

## P8 — Locations & about

**Objective:** finish the restaurant narrative and practical visit information.

**Deliverables**

- Locations page: hero, location cards, hours + open-now, phone/directions, delivery coverage checker, static map panel, FAQ.
- About page: story, chef, values, gallery, press.
- Reuse hours/coverage logic and components.
- Tests for open-now and coverage.

**Exit criteria**

- [ ] Open-now is correct across midnight and closed days.
- [ ] Coverage checker accepts seeded ZIPs and suggests pickup otherwise.
- [ ] Directions links are external, safe, and labelled.
- [ ] Map panel is local (no API key) and accessible as text.
- [ ] Pages pass responsive and keyboard checks.

**Estimate:** 1–1.5 days.

---

## P9 — Quality hardening

**Objective:** meet the portfolio quality bar before launch.

**Deliverables**

- Accessibility audit and fixes (axe + manual keyboard + screen reader smoke).
- Performance pass against budgets; bundle analysis; image/video/font audit.
- SEO pass: metadata per route, OG, JSON-LD, robots, sitemap, canonicals.
- Security pass: headers, CSP, link hygiene, import validation, dependency audit.
- Responsive matrix and cross-browser smoke.
- Loading/empty/error-state audit.
- Copy proofread and consistency pass.

**Exit criteria**

- [ ] No serious/critical axe violations on key pages.
- [ ] Lighthouse mobile ≥ 90 in all four categories on home, menu, checkout.
- [ ] CLS < 0.1; no layout shift from video/images/fonts.
- [ ] Keyboard-only walkthrough completes all core flows.
- [ ] 200% zoom and 320px width are usable.
- [ ] No console errors/warnings in production build.
- [ ] All external links have safe rel attributes.
- [ ] CSP works on the deployed host.

**Estimate:** 1.5–2 days.

---

## P10 — Launch & portfolio packaging

**Objective:** ship it and make it easy to evaluate.

**Deliverables**

- Full test pass (unit, integration, optional E2E).
- CI pipeline with build artifact.
- Deployment with SPA rewrites, caching, and headers.
- README/case study: screenshots, demo script, stack, architecture, storage model, credentials, limitations, credits.
- Final release checklist.
- Optional short screen recording/GIF for the portfolio.

**Exit criteria**

- [ ] CI green on `main`.
- [ ] Live URL works on direct deep links (`/menu`, `/admin`).
- [ ] Demo credentials work from the README.
- [ ] Fresh browser profile shows seed data; closing and reopening starts clean.
- [ ] README explains what is real vs simulated.
- [ ] All plan docs match the shipped behavior (or deviations are noted).
- [ ] Reviewer script can be completed in under 5 minutes.

**Estimate:** 1–1.5 days.

---

## Post-M4 backlog (not required)

- Promo codes, favorites, reservations, gift cards.
- Drag-and-drop menu ordering.
- IndexedDB upgrade for larger uploads.
- Prerender/SSG for marketing pages.
- Real payment provider in test mode.
- Privacy-friendly analytics.
- Multi-location inventory and delivery zones.
