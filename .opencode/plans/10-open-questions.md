# 10 — Decisions To Confirm

The plan is executable as written. These are the choices that change the most downstream work. Each has a recommended default; if you accept all defaults, Phase 0 can start immediately.

---

## 1. Stack: migrate CRA → Vite + TypeScript?

**Recommendation:** **Yes.** Vite + React 19 + TypeScript + Tailwind v4.

**Why:** CRA is deprecated; Vite is faster and expected in 2026 portfolios; TypeScript prevents the data-shape bugs this app will hit (menu, cart, orders, CMS). The current app is mostly placeholders, so migration cost is low.

**If no:** stay on CRA + JavaScript + CSS Modules. The plan maps 1:1, but P0 changes, Tailwind tasks are replaced, and the portfolio signal is weaker.

**Impact:** P0–P10 tooling, all file extensions, type contracts, test setup.

---

## 2. Styling: Tailwind v4?

**Recommendation:** **Yes**, with CSS-variable tokens.

**Why:** `css.txt` already targets Tailwind v4; it is the fastest path to the reference design; tokens keep public/CMS consistent. Pairing Tailwind v4 with CRA is painful, which reinforces decision 1.

**If no:** CSS Modules + tokens; the design system survives, but every component task rewrites class strategy.

**Impact:** P0-T4, P1, all UI tasks.

---

## 3. Brand and content

**Recommendation:** Keep **One More Bite**, Portland, Oregon; USD; dinner service; the copy from `html.txt` refined into final seed copy.

**Why:** It matches the folder name, the design reference, and the local assets. A specific, coherent brand reads better than a generic “Restaurant.”

**If no:** provide the real restaurant name, city, cuisine, hours, phone, address, and social links; seed data and metadata change, layout does not.

**Impact:** seed content, metadata, JSON-LD, copy review.

---

## 4. Photo sourcing

**Recommendation:** **Curated local photos**: reuse suitable provided assets for ambience/brand, and add ~14–16 licensed food/interior photos (Unsplash/Pexels) downloaded, compressed to WebP, and committed with credits in the README.

**Why:** “Store photos locally” and reliable demos rule out hotlinking. Curated photos match the editorial art direction better than the Gericht template assets.

**Alternatives:**

- Provided assets only: fastest, but food imagery will be weak.
- AI-generated food photos: cohesive, but needs a disclosure and careful food realism.
- Hotlinked Unsplash URLs: violates the local-storage brief and breaks offline.

**Impact:** P2-T3, P3, bundle size, credits.

---

## 5. Accounts and owner access

**Recommendation:** **Demo auth**: customer register/login, plus a seeded owner account (`owner@onemorebite.com` / `Owner1234!`) and customer (`demo@onemorebite.com` / `Demo1234!`). Passwords hashed with PBKDF2 in the tab; credentials public in the README; visible demo disclaimer.

**Why:** Demonstrates auth UX and hashing hygiene without a backend. A separate passcode would be simpler but less realistic and less useful in the portfolio.

**If no:** use a single owner passcode for `/admin` and drop customer accounts (removes P6, order history, addresses).

**Impact:** P6, P7 guards, checkout prefill, README.

---

## 6. Payments

**Recommendation:** **No real processor.** Default “Pay on delivery”; optional “Demo card” with client-side validation only; card fields never stored or logged.

**Why:** Safe to host publicly, no PCI scope, no keys, still exercises checkout UX. A real processor would require a backend or serverless function and test keys.

**If no:** Stripe test mode via a small serverless function; adds backend, secrets, webhooks, and failure states.

**Impact:** P5, security copy, README limitations.

---

## 7. Order tracking

**Recommendation:** **Both**: an auto-simulated timeline for reviewers (compressed minutes) plus manual owner status updates that stop the simulation.

**Why:** A static status is boring; a purely time-based one ignores the CMS. Both shows product thinking.

**If no:** manual-only (simplest) or auto-only (least CMS value).

**Impact:** P5-T7, P7-T8, tests.

---

## 8. Locations and map

**Recommendation:** **Two locations**, local static map panel with pins + external Google Maps directions links. No map SDK.

**Why:** No API key, no third-party requests, predictable performance, accessible text list. Two locations make the “Find a location” job meaningful.

**If no:** one location (less content) or Leaflet/Google embed (network dependency, privacy/keys).

**Impact:** P8, home preview, seed data.

---

## 9. Newsletter and reservations

**Recommendation:** Functional **newsletter** stored in-session and visible in the CMS; **no reservations engine**. “Reserve” links to phone/booking note.

**Why:** Newsletter is cheap and demonstrates a form + persistence; reservations add date/party/availability logic with little portfolio payoff.

**If no:** UI-only newsletter (weaker) or full reservations (scope + CMS requests screen).

**Impact:** P3-T11, P7 content, tests.

---

## 10. SEO strategy

**Recommendation:** **SPA + React 19 metadata + static defaults + JSON-LD**; document the crawl caveat; optional prerender post-M4.

**Why:** Static hosting is simple and the portfolio audience is human. Prerendering now adds build complexity for marginal benefit.

**If no:** add a prerender/SSG step (e.g., static snapshots for `/`, `/menu`, `/locations`, `/about`) or move to a framework.

**Impact:** P9-T3, deployment, README.

---

## 11. Analytics

**Recommendation:** **None** in v1. Optionally add a cookieless page-view counter after launch.

**Why:** Avoid consent banners and third-party scripts; the demo’s value is the product, not traffic data.

**Impact:** P9 security/CSP, privacy copy.

---

## 12. Scope extras

| Extra | Recommendation | Reason |
|-------|----------------|--------|
| About page | **Ship** | Completes the restaurant story; reuses components |
| Favorites | **Stretch after M2** | Nice account feature; not core to ordering |
| Promo codes | **Skip v1** | Adds pricing/CMS complexity for little demo value |
| Reservations | **Skip v1** | Separate availability domain |
| Drag-and-drop reorder | **Skip v1** | Up/down buttons are accessible and sufficient |
| PWA/offline | **Skip** | Conflicts with session-only data semantics |
| i18n | **Skip** | Single-locale demo |
| Dark mode | **Skip** | The brand is already dark/cream |

---

## 13. Deployment host

**Recommendation:** **Vercel** (or Netlify if you prefer). Both support SPA rewrites and PR previews.

**Why:** Zero-config Vite deploys, preview URLs for the portfolio, easy headers.

**Impact:** P10 config, README live link.

---

## 14. Demo credentials in the README

**Recommendation:** **Yes, publish them.** They are demo-only and make evaluation frictionless.

**Why:** A reviewer should not have to “find” the CMS. Label them clearly and explain that data resets per tab.

**Impact:** README, auth copy, security expectations.

---

## 15. Sign-off

Please confirm or override:

- [ ] **D1** Vite + React 19 + TypeScript
- [ ] **D2** Tailwind CSS v4 + tokens
- [ ] **D3** Keep One More Bite / Portland / USD
- [ ] **D4** Curated local photos (licensed, credited)
- [ ] **D5** Demo auth + seeded owner/customer
- [ ] **D6** No real payments (pay on delivery + demo card)
- [ ] **D7** Auto + manual order tracking
- [ ] **D8** Two locations + static map
- [ ] **D9** Newsletter only, no reservations
- [ ] **D10** SPA SEO now, prerender later
- [ ] **D11** No analytics in v1
- [ ] **D12** About page yes; favorites/promo/reservations later
- [ ] **D13** Vercel (or Netlify)

Once confirmed, the first implementation PR is **P0-T1 → P0-T9** from [`04-phase-tasks-foundation.md`](./04-phase-tasks-foundation.md).
