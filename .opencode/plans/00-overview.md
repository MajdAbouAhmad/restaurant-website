# 00 — Overview

## 1. Product snapshot

| Item | Value |
|------|-------|
| Product | **One More Bite** — seasonal restaurant website + demo ordering + owner CMS |
| Type | Single-page React application (multi-route SPA) |
| Purpose | Portfolio piece for a front-end / full-stack job search |
| Audience | Restaurant reviewers, hiring managers, restaurant owners (demo) |
| Brand | Seasonal kitchen, Portland, Oregon; warm, editorial, unfussy |
| Data | Seeded locally; persisted **only for the current browser tab session** |
| Hosting | Static host (Vercel or Netlify) with SPA rewrites |
| Success | A reviewer can explore, order, and run the CMS in minutes; the code and UX read as production-minded |

## 2. Problem & opportunity

Most restaurant portfolio sites stop at a pretty menu. This project demonstrates the full product loop:

1. A visitor lands on a cinematic hero, sees today’s featured bite, and understands the three primary jobs in one scroll.
2. They browse a real menu with prices, dietary information, and availability.
3. They build a cart and complete a delivery or pickup order.
4. They can create an account and see their order history.
5. The “owner” can open a CMS and change the menu, photos, hours, delivery rules, and order status — and watch the public site update immediately.

Everything runs locally with zero backend, which makes the demo safe to host publicly. Session-only storage keeps it self-cleaning: close the tab, and the next visitor gets the curated starter experience.

## 3. Goals

| ID | Goal | Measure |
|----|------|---------|
| G1 | Cinematic first impression | Video hero with scroll overlay; no layout shift; poster fallback |
| G2 | Complete ordering loop | Browse → cart → checkout → confirmation in under 2 minutes |
| G3 | Owner autonomy | Add a dish with photo in under 60 seconds, no code |
| G4 | Trustworthy demo data | First visit always looks populated; reset restores seed |
| G5 | Portfolio-grade quality | Lighthouse mobile ≥ 90 across categories; WCAG 2.2 AA smoke pass |
| G6 | Clear engineering story | README + plan docs explain architecture, trade-offs, and limits |

## 4. Personas & jobs

### Visitor (“Maya”, hiring manager)
- “Show me the food and prices quickly.”
- “Prove this person can build real interactions, not just a landing page.”
- “Let me try the owner tools without signing up for anything.”

### Customer (“Jordan”, diner)
- “What’s good today?”
- “Can you deliver to my ZIP, and how much is it?”
- “I want to save my address and reorder.”

### Owner (“Sam”, restaurant operator)
- “Change tonight’s menu and mark items sold out.”
- “Upload a photo without fighting an image editor.”
- “See today’s demo orders and move them along.”

## 5. Scope

### In scope (v1)

- Home: header, video hero with scroll overlay, Bite of the Day, three action cards, story/chef, popular dishes carousel, delivery steps, awards/testimonials, gallery, locations preview, newsletter, footer.
- Menu page: categories, search, dietary filters, sort, item detail, availability, add to cart.
- Cart drawer and checkout: delivery/pickup, address, time slot, tip, demo payment, validation, totals, confirmation, simulated tracking.
- Accounts: register, login, logout, profile, saved addresses, order history.
- Owner CMS: dashboard, menu CRUD, category CRUD, photo upload, Bite of the Day override, orders and status, site content, delivery settings, import/export, reset.
- Session-only persistence with schema validation, quota handling, and seed data.
- Locations page and About page.
- 404, error boundary, empty/loading/error states.
- Accessibility, performance, SEO basics, tests, CI, deployment docs.

### Out of scope (explicit non-goals)

- Real payments or a payment processor.
- Real authentication/authorization security (no server).
- Real database, email, SMS, maps API, or delivery integration.
- PWA/offline mode (conflicts with session-only data).
- Multi-language, dark mode, reservations engine, loyalty program.
- Analytics that collect personal data (optional privacy-friendly analytics later).

### Stretch (only after M4)

- Promo codes, favorites, gift cards, table reservations, multi-location inventory, drag-and-drop CMS ordering, prerendered marketing pages.

## 6. Experience principles

1. **Food first.** Photography and typography carry the design; chrome stays quiet.
2. **One obvious next step per section.** Every section ends with a clear action.
3. **Owner tools feel like a product, not a form dump.** Plain labels, big targets, undo, previews.
4. **Demo-safe by default.** No real payments, no real personal data, clear disclaimers.
5. **Fast on a mid-range phone.** Poster-first video, compressed images, route-level code splitting.
6. **Accessible is the baseline.** Keyboard, focus, contrast, reduced motion, screen-reader labels.

## 7. Key decisions (summary)

Full rationale lives in [`01-architecture.md`](./01-architecture.md#12-decision-log).

| ID | Decision | Why | Alternative rejected |
|----|----------|-----|----------------------|
| D1 | Migrate CRA → **Vite + React 19 + TypeScript** | CRA is deprecated; Vite is fast, modern, and expected in portfolios; TS prevents data-shape bugs | Stay on CRA + JS |
| D2 | **Tailwind CSS v4** with CSS-variable tokens | `css.txt` already targets Tailwind v4; fastest path to the reference design; tokens keep it consistent | CSS Modules only, styled-components |
| D3 | **React Router v7** with lazy routes | Real multi-page feel, deep links, URL-driven filters, guards | Single scrolling page, hand-rolled router |
| D4 | **Zustand + Zod + React Hook Form** | Small, well-known, testable; schemas double as runtime validation for storage/import | Context-only state, Formik, Yup |
| D5 | **sessionStorage-first** persistence; uploads compressed to data URLs | Exactly matches “cleared when the tab closes”; simple and synchronous | IndexedDB (persists; needs cleanup hacks), localStorage |
| D6 | **All media bundled locally** | Meets “store photos locally”; no hotlinks; reliable demo offline-ish | Unsplash hotlinks from `html.txt` |
| D7 | **Client-side demo auth** with PBKDF2 hashes + seeded owner | Demonstrates auth UX and hashing hygiene without a server; clearly labeled demo | Fake plaintext passwords, no accounts |
| D8 | **SPA with React 19 document metadata** + static SEO defaults | Simple static hosting; good enough for a portfolio; documented crawl caveat | Full SSR/SSG migration |
| D9 | **Native `<dialog>` + custom primitives** | Built-in focus trap/Esc/top-layer; no component-library look; small bundle | MUI/Chakra, headless kit |
| D10 | **No real payments**; demo card or pay-on-delivery | Safe to host; avoids PCI scope; still demonstrates checkout UX | Stripe test mode (needs keys/backend) |

> These are recommendations. If any is rejected, the affected tasks are marked in [`10-open-questions.md`](./10-open-questions.md).

## 8. Constraints & assumptions

- **Session-only:** `sessionStorage` is per-tab, survives reload, clears on tab close. It can survive a browser crash/session restore; provide an explicit reset.
- **Quota:** ~5 MB of characters per origin. Uploads are capped (6 images, compressed) and the CMS shows usage.
- **No backend:** all “server” behavior is simulated in the tab; CMS changes affect only that tab.
- **Single restaurant brand:** One More Bite, Portland; USD; dinner hours; Oregon sales tax is 0% by default but the rate is configurable.
- **Demo credentials are public** in the README; they are not secrets.
- **Video:** use the local `meal.mp4`, re-encoded and paired with a local poster; never block first paint on it.
- **Photos:** need a local, licensed set. Provided Gericht assets can cover ambience/brand, but dish photography must be curated or generated with clear rights.

## 9. Risks & mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| sessionStorage quota exceeded by photos | Upload fails mid-demo | Compress to ≤350 KB, cap 6 uploads, thumbnails, usage meter, friendly rollback, “remove photo” path |
| Session data survives a browser restore | “Old” demo state confuses reviewers | Footer + CMS “Reset demo data”; document browser behavior |
| Duplicated tabs copy sessionStorage | Two divergent demos | Document per-tab isolation; CMS shows “this tab only” notice; no cross-tab sync promises |
| Video hurts LCP / mobile data | Slow first impression | Poster-first, `preload="metadata"`, ≤6 MB H.264, pause offscreen, reduced-motion poster |
| SPA metadata is weak for some crawlers | Weaker SEO/OG previews | Static defaults + React 19 metadata + JSON-LD; optional prerender documented |
| Client auth looks insecure to reviewers | Credibility hit | Visible demo disclaimer, PBKDF2 hashing, no card storage, README “real-world hardening” section |
| Scope creep (reservations, promo codes, maps) | Delays launch | Explicit non-goals; stretch list after M4 |
| Photo licensing | Takedown/credit issue | Use licensed sources; record credits in README; no hotlinking |
| Tailwind v4 + CRA friction | Build instability | Migrate to Vite in P0 before UI work |
| Accessibility regressions in custom dialogs/tables | Quality bar missed | Native `<dialog>`, axe tests, keyboard checklist, manual smoke |

## 10. Deliverables

1. Deployed site (Vercel/Netlify) with SPA rewrites.
2. Source repository with CI (typecheck, lint, tests, build).
3. This plan set, kept current.
4. README/case study: screenshots, demo script, stack, architecture, storage model, credentials, limitations, credits.
5. Seed content that makes the first visit feel finished.

## 11. Definition of done (project)

- [ ] All routes render without console errors.
- [ ] Fresh tab shows seeded menu, images, Bite of the Day, locations, and sample orders.
- [ ] Reload preserves edits; new browser context starts clean; reset restores seed.
- [ ] Browse → cart → checkout → confirmation works for delivery and pickup.
- [ ] Register/login/logout, profile, addresses, and order history work.
- [ ] Owner can add, edit, duplicate, reorder, hide, and delete dishes with photos.
- [ ] Owner can update orders and site content; public pages reflect changes.
- [ ] Export/import/reset work and are validated.
- [ ] Lighthouse mobile ≥ 90 Performance / Accessibility / Best Practices / SEO (home, menu, checkout).
- [ ] Keyboard-only walkthrough passes for home, menu, cart, checkout, auth, and CMS.
- [ ] No real card data is persisted; demo disclaimer is visible.
- [ ] CI is green; deployment is documented; demo credentials are listed.

## 12. Next step

Confirm the five highest-impact decisions in [`10-open-questions.md`](./10-open-questions.md) (stack, styling, persistence approach, photo sourcing, auth model). Then start **Phase 0** from [`03-phases.md`](./03-phases.md).
