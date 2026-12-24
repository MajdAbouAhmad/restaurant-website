# 07 — Phase Tasks: Polish & Launch (P8–P10)

Level 2 tasks with Level 3 detail for locations/about, quality hardening, and release.

---

# P8 — Locations & about

## P8-T1 — Locations page

**Files:** `src/pages/LocationsPage.tsx`, `src/features/locations/*`

- Hero strip: eyebrow “Find us”, h1, short intro.
- Location cards (2 seed locations): image, name, address, phone, hours table, open-now badge, delivery/pickup badges, “Get directions”, “Call”.
- Flagship highlighted first.
- Hours table: each weekday, open–close or “Closed”; today’s row emphasized; overnight hours displayed clearly (e.g., “5:00 pm – 1:00 am”).
- “Open now” recomputes every minute and on visibility change.
- Directions: `https://www.google.com/maps/search/?api=1&query=<encoded address>` in a new tab with `rel="noopener noreferrer"`.
- Phone: `tel:` link.

**Acceptance:** open/closed correct across midnight; phone/directions accessible; no map API key required.

## P8-T2 — Coverage checker

**Files:** `src/features/locations/CoverageChecker.tsx`, reuse in home delivery section

- ZIP input with validation; checks `site.delivery.radiusZips`.
- Success: “We deliver to 97205 — about 30 minutes.”
- Failure: “We don’t reach 97205 yet. Pickup is available at Alder Street.” + pickup link.
- Empty/invalid input: inline hint, no error until submit/blur.
- `aria-live` for the result.
- No geolocation prompt (privacy and demo simplicity).

**Acceptance:** seeded ZIPs pass; unknown ZIP gives a useful alternative; result announced.

## P8-T3 — Map panel

**Files:** `src/components/media/StaticMap.tsx`, local asset

**Decision:** local static map illustration (SVG or optimized image) with labeled pins, plus a text list of addresses and external directions. No Leaflet/Google script in v1.

- Why: no API key, no third-party cookies, no runtime network dependency, predictable performance.
- The map is decorative; the accessible information is the list of locations and links.
- Optional post-M4 enhancement: Leaflet + OSM tiles with a privacy note and lazy loading.

**Acceptance:** map has `role="img"` + descriptive label or is `aria-hidden` with adjacent text; no external requests.

## P8-T4 — FAQ

- 5–6 questions: delivery area, minimum order, allergens, reservations, parking, large parties.
- Accordion using native `<details>`/`<summary>` or buttons with `aria-expanded`; keyboard accessible.
- Answers are final copy, no lorem ipsum.

**Acceptance:** keyboard toggle; content matches delivery config.

## P8-T5 — About page

**Files:** `src/pages/AboutPage.tsx`, `src/features/about/*`

- Story hero with local imagery.
- Chef section: portrait, bio, signature.
- Values: 3 short principles (seasonal, local, generous).
- Gallery strip reusing the lightbox.
- Press/awards strip.
- CTA: menu + locations.

**Acceptance:** responsive; images lazy; one `h1`; metadata set.

## P8-T6 — Tests

- `useOpenNow` overnight and closed-day cases (unit).
- Coverage checker (component).
- Locations page renders both locations and open-now.
- axe smoke.

**Acceptance:** tests pass; no hard-coded times in components (all from seed/config).

---

# P9 — Quality hardening

## P9-T1 — Accessibility audit

**Automated**

- Run axe on: Home, Menu, Cart dialog, Checkout, Confirmation, Login, Register, Account, Locations, About, Admin Dashboard, Menu editor, Orders, Content, Settings.
- Target: zero serious/critical violations. Fix moderate issues where practical.

**Manual keyboard walkthrough**

1. Skip link appears on first Tab and jumps to main.
2. Header nav, mobile menu, cart, account menu.
3. Menu: search, chips, tabs, sort, cards, dialog, quantity, add.
4. Cart: open, stepper, remove, checkout.
5. Checkout: all fields, fulfillment switch, slots, tip, payment, submit.
6. Auth: tabs, show password, errors.
7. CMS: sidebar, table actions, editor, image dropzone, dialogs, toasts, save.
8. Confirmation: timeline, links.
9. 404 and error boundary.

**Screen reader smoke** (NVDA + Chrome or VoiceOver + Safari)

- Landmarks and heading order.
- Form labels, hints, errors announced once.
- Dialog title announced; focus returns.
- Cart count and toast announcements are not duplicated.
- Order status changes announced.
- Tables announce headers.

**Visual/zoom**

- 200% zoom on 1440 and 1024 widths.
- 320px reflow; no horizontal page scroll.
- Text spacing override (1.5 line height, 0.12em letter spacing) does not clip.
- Contrast check for: moss on cream, olive on cream (large only), white/70 on forest, lime on ink, error colors, disabled states.
- Focus ring visible on all surfaces (video, cream, forest, lime).

**Motion**

- `prefers-reduced-motion`: no video autoplay, no reveal/parallax, no smooth scroll, dialogs appear instantly.
- No flashing content.

**Acceptance:** checklist completed and recorded; fixes merged.

## P9-T2 — Performance pass

**Measure**

- `npm run build`; serve `dist/`; Lighthouse mobile (throttled) on Home, Menu, Checkout.
- Bundle analysis (`rollup-plugin-visualizer` or `vite-bundle-visualizer`).
- DevTools performance trace for hero load and menu filtering.
- Image/video/font inventory with sizes.

**Targets**

| Metric | Budget |
|--------|--------|
| LCP | < 2.5 s |
| CLS | < 0.1 |
| INP | < 200 ms |
| Initial JS (gzip) | ≤ 250 KB |
| Hero video | ≤ 6 MB |
| Poster | ≤ 200 KB |
| Dish image | ≤ 250 KB |
| Lighthouse | ≥ 90 all categories |

**Fixes to expect**

- Route-level lazy loading verified in the build output.
- Hero poster `fetchpriority="high"`; video deferred/`preload="metadata"`.
- Below-fold images lazy + `srcset` + fixed dimensions.
- Fonts: preload 2, `font-display: swap`, check fallback shift.
- Remove unused dependencies; verify lucide tree-shaking.
- Avoid re-rendering the whole menu on search keystrokes (memoized selectors, debounce).
- Image compression runs off the critical path; show progress.
- `content-visibility: auto` only for gallery/testimonials if anchor scrolling stays correct.
- No third-party requests at runtime.

**Acceptance:** budgets met on a production build; scores recorded in README.

## P9-T3 — SEO pass

- `PageMeta` on every public route: unique title (≤ 60 chars), description (≤ 155), canonical.
- `noindex` on auth, account, checkout, confirmation, admin, 404.
- `index.html` defaults + OG/Twitter image (1200×630 local).
- JSON-LD `Restaurant`: name, address, telephone, openingHoursSpecification, servesCuisine, priceRange, menu URL, sameAs social.
- `robots.txt`: allow public, disallow `/admin`, `/account`, `/order`.
- `sitemap.xml`: `/`, `/menu`, `/locations`, `/about` with the production origin.
- Semantic headings and link text; no “click here”.
- Validate with Lighthouse SEO, Rich Results Test, and a social preview debugger.
- Document the SPA crawl caveat and optional prerender.

**Acceptance:** no missing titles/descriptions; JSON-LD valid; robots/sitemap reachable.

## P9-T4 — Security pass

- CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`.
- Headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geolocation off), HSTS at the host.
- All external links: `target="_blank"` + `rel="noopener noreferrer"` where appropriate.
- No `dangerouslySetInnerHTML`; all CMS/imported strings render as text.
- Upload allowlist: JPEG/PNG/WebP only; reject SVG (data-URL XSS hygiene).
- Import: size cap, Zod validation, version check, no partial writes.
- No secrets in the repo; no real payment fields persisted.
- `npm audit`; update or document exceptions; Dependabot enabled.
- Confirm session data is not logged.

**Acceptance:** headers verified on the deployed URL; no high/critical audit findings; CSP does not break the app.

## P9-T5 — Responsive & cross-browser QA

| Viewport | Focus |
|----------|-------|
| 320×568 | No horizontal scroll; nav/cart; checkout |
| 390×844 | iOS Safari: `svh`, sticky hero, dialog, video |
| 768×1024 | Tablet: menu grid, admin tables |
| 1024×768 | Small laptop |
| 1440×900 | Primary desktop |
| 1920×1080 | Max-width behavior |

Browsers: Chrome, Safari (iOS + macOS), Firefox, Edge.

Specific checks:

- Sticky hero overlay on iOS Safari (URL bar resize).
- Native `<dialog>` backdrop and focus behavior.
- `scroll-snap` carousels.
- `backdrop-filter` fallbacks (if used).
- Form zoom prevention (16px inputs on mobile).
- Reduced motion on each browser.
- Print styles for the receipt (optional).

**Acceptance:** matrix recorded; no blocking issues.

## P9-T6 — State & copy audit

- Every list has loading, empty, and error states (where applicable).
- No dead buttons; every action either works or is removed.
- Disabled states explain why (title/helper text).
- Consistent price formatting, date formatting, capitalization, and button verbs.
- No lorem ipsum, placeholder names, or “TODO” in UI.
- Demo disclaimers present on auth, checkout, CMS, footer.
- 404 and error pages have real navigation.

**Acceptance:** audit list complete; copy proofread.

---

# P10 — Launch & packaging

## P10-T1 — Full test pass

- Unit + component + integration suites green.
- Optional Playwright smoke:
  1. Home loads; hero headline visible; no console errors.
  2. Menu filter + add to cart.
  3. Checkout delivery → confirmation.
  4. Register → order history.
  5. Owner login → add dish → public menu shows it.
  6. Reset everything → seed restored.
  7. Mobile viewport run.
  8. New browser context → no previous session data.
- Verify no `test.only`, skipped tests, or leaked console logs.

**Acceptance:** CI green; E2E (if enabled) green.

## P10-T2 — CI/CD

- CI: typecheck → lint → test → build on every PR; cache npm.
- Optional: Playwright job on `main` or nightly.
- Deploy previews per PR (Vercel/Netlify).
- Protect `main`; require CI.

**Acceptance:** PR preview works; direct deep link works.

## P10-T3 — Deployment configuration

**Vercel (`vercel.json`)**

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

**Netlify (`public/_redirects`)**

```
/*  /index.html  200
```

- Set the production origin in `sitemap.xml` and canonical defaults.
- Verify `/menu`, `/locations`, `/admin` on a hard refresh.
- Confirm hashed assets are cached and `index.html` is not.
- Add the CSP at the host level (or a `<meta http-equiv>` fallback, noting meta CSP limitations).

**Acceptance:** production URL passes the smoke checklist.

## P10-T4 — README / case study

Outline:

1. **Hero:** name, one-line pitch, live link, screenshot/GIF.
2. **What it does:** visitor, customer, owner bullets.
3. **Demo credentials + 5-step reviewer script.**
4. **Stack & architecture:** diagram, routes, stores, persistence.
5. **Session-only data model:** what is stored, why it clears, limits, reset.
6. **CMS tour:** screenshots of menu manager and editor.
7. **Quality:** Lighthouse scores, a11y notes, test commands.
8. **Decisions & trade-offs:** link to these plans; demo auth/payment disclaimers.
9. **What I’d build with a backend:** real auth, payments (Stripe), DB, image storage, email, maps, delivery integration.
10. **Run locally:** Node version, install, dev, test, build.
11. **Credits:** photo/font licenses, template inspiration, seed content note.
12. **Limitations:** SPA SEO, session restore, tab duplication, 5 MB quota.

**Acceptance:** a reviewer can clone, run, and evaluate without asking questions.

## P10-T5 — Demo script

Write a 3–5 minute script:

1. Land on home; scroll through the hero overlay; point out Bite of the Day.
2. Open the menu, filter vegan, open a dish, add two items.
3. Checkout delivery, show validation, place order, show confirmation/tracking.
4. Create an account (or sign in as demo), show order history.
5. Open the CMS, add a dish with a photo, show it on the public menu, edit the Bite of the Day, advance an order.
6. Show storage meter, reset, and explain session-only persistence.

**Acceptance:** script timed and rehearsed; screenshots captured.

## P10-T6 — Release checklist

- [ ] `main` deployed; CI green.
- [ ] All routes load on hard refresh.
- [ ] Demo credentials work.
- [ ] Fresh browser profile → seed; close/reopen → clean.
- [ ] Checkout and CMS happy paths work.
- [ ] Reset options work.
- [ ] Lighthouse budgets met; scores recorded.
- [ ] No serious axe violations.
- [ ] No console errors in production.
- [ ] README accurate; screenshots current.
- [ ] Plan docs match shipped behavior.
- [ ] License/credits complete.
- [ ] `npm audit` reviewed.
- [ ] Backup of the final data seed committed.
- [ ] Social preview checked.

**Acceptance:** all boxes checked; tag `v1.0.0`.

## P10-T7 — Post-launch (optional)

- Add a privacy-friendly analytics page-view counter (no cookies) only if desired.
- Monitor console errors via a lightweight tool or manual checks.
- Collect 3–5 reviewer notes; convert into a post-M4 backlog.
- Keep the plan docs updated with deviations.
