# 09 — Edge Cases & QA

Use this file as the acceptance checklist for each phase and the final release. Every row should either pass or have a documented, accepted deviation.

---

## 1. Edge-case matrix

### Storage & session

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| S1 | First visit, no `omb:v1:*` keys | Seed catalog/account/orders/images, then render | Integration |
| S2 | Reload after edits | Edits persist (sessionStorage survives reload) | Integration |
| S3 | Close tab and reopen | Browser clears sessionStorage → fresh seed | Manual (new browser context) |
| S4 | Duplicate tab | Copy of current session; tabs diverge independently | Manual + docs |
| S5 | Browser crash/session restore | May retain data; Reset control available | Manual + docs |
| S6 | Corrupt JSON in one slice | That slice reseeds; other slices survive; no blank screen | Unit |
| S7 | Schema version older | Migrate; on failure reseed affected slice | Unit |
| S8 | Quota exceeded on upload/save | No partial write; state unchanged; toast with recovery actions | Unit + manual |
| S9 | Storage blocked (private mode) | In-memory fallback + persistent banner; app still works | Manual |
| S10 | Reset content | Catalog reseeded; accounts/orders kept | Integration |
| S11 | Reset everything | All keys removed, reseed, sign out | Integration |
| S12 | Export → import round-trip | Identical catalog/account/images | Integration |
| S13 | Import invalid/oversized | Refuse, explain, no changes | Unit |
| S14 | Orphaned uploads | Cleaned on catalog save / explicit “remove unused” | Unit |
| S15 | Timezone/date change while open | Bite of the Day and open-now recompute on visibility/focus | Unit |

### Menu

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| M1 | No dishes match filters | Empty state + “Clear filters” | Component |
| M2 | Invalid URL params (`?category=nope`) | Ignore invalid values; show all | Unit |
| M3 | Sold-out item add attempt | Blocked with message; no cart change | Component |
| M4 | Item deleted while in cart | Pruned on boot/revalidation; notice shown | Integration |
| M5 | Item becomes sold out while in cart | Line flagged; checkout blocks until removed | Integration |
| M6 | Duplicate slug on create | Auto-suffix or validation error; never two same slugs | Unit |
| M7 | Price 0 / negative / > $1000 | Rejected with inline error | Unit |
| M8 | Missing/broken image | Placeholder with alt; layout stable | Component |
| M9 | Very long name/description | Clamped in cards; full text in dialog | Visual |
| M10 | Search with accents/case | Accent- and case-insensitive match | Unit |
| M11 | Multiple diet filters | AND semantics; count updates | Unit |
| M12 | Deep link to missing item | Param removed; menu usable | Component |
| M13 | Carousel at either end | No crash; buttons no-op or disabled | Component |
| M14 | Rapid double-add | Correct quantity; no duplicate toasts spam | Component |
| M15 | Inactive category | Hidden publicly; items not reachable via filters | Integration |

### Cart & pricing

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| C1 | Quantity below 1 / above 20 | Clamped or remove; never 0/negative | Unit |
| C2 | Remove last item | Empty cart state; checkout blocked | Component |
| C3 | Price changed after add | Current price used; totals update; order snapshot at placement | Unit |
| C4 | Free-delivery boundary ($60.00) | Fee becomes $0 at exactly the threshold | Unit |
| C5 | Pickup | No fee, no minimum, no address | Unit |
| C6 | Tax 0 bps | Row hidden; total = subtotal + fee + tip | Unit |
| C7 | Tax 850 bps | Rounded once; example matches contract | Unit |
| C8 | Custom tip invalid | Inline error; total unchanged | Component |
| C9 | 50-line cap | Friendly limit message | Unit |
| C10 | Cart persistence fails | In-memory cart works; banner shown | Manual |

### Checkout & orders

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| O1 | Empty cart → `/order` | Empty state with menu CTA; no form | Component |
| O2 | Missing/invalid contact fields | Inline errors + summary; focus first error | Component |
| O3 | ZIP outside radius | Delivery blocked; “Switch to pickup” works | Component |
| O4 | Invalid ZIP format | Format error, not coverage error | Unit |
| O5 | Scheduled time in the past | Rejected; slots refresh | Unit |
| O6 | Restaurant closed + `enforceHours` | Only future slots; clear message | Unit |
| O7 | Restaurant closed + demo mode | ASAP allowed with subtle demo note | Component |
| O8 | Card fields filled | Never persisted/logged; cleared after order/unmount | Integration + storage inspection |
| O9 | Double-click place order | Exactly one order; button disabled | Integration |
| O10 | Item sells out during checkout | Abort with specific message; cart refreshed | Integration |
| O11 | Persistence fails at placement | No navigation; cart preserved; error toast | Unit |
| O12 | Confirmation reload | Order still found | Integration |
| O13 | Confirmation in a new session | Friendly “can’t find that order” fallback | Integration |
| O14 | Owner advances status | Confirmation reflects it; auto-progress stops | Integration |
| O15 | Cancel order | Status cancelled; dashboard revenue excludes it | Integration |
| O16 | Order number collision | Regenerated; unique | Unit |
| O17 | Print receipt | Readable print layout (optional) | Manual |

### Accounts & auth

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| A1 | Duplicate email (case-insensitive) | Rejected with clear error | Unit |
| A2 | Weak password | Inline checklist; submit blocked | Component |
| A3 | Wrong password | Generic error; no account enumeration | Unit |
| A4 | 5 failed attempts | 60 s cooldown; message shows remaining time | Unit |
| A5 | Register | Auto-login; redirect to safe `from` or account | Integration |
| A6 | Open redirect (`//evil.com`) | Ignored; internal fallback | Unit |
| A7 | Customer visits `/admin` | Forbidden page / owner login; no admin UI flash | Integration |
| A8 | Deleted session user | Auto sign-out on boot | Unit |
| A9 | Web Crypto unavailable | Clear HTTPS/localhost message; no crash | Manual |
| A10 | Logout | Session user cleared; protected routes redirect | Integration |
| A11 | Profile email change to existing | Rejected | Unit |
| A12 | 6th address | Limit message; no silent drop | Unit |

### CMS

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| D1 | Unsaved changes + navigation | Confirm dialog; cancel stays; leave discards | Component |
| D2 | Delete dish → Undo within 8 s | Restored at same position | Component |
| D3 | Undo after expiry | Toast gone; delete stands | Component |
| D4 | Delete category with dishes | Blocked with count + guidance | Unit |
| D5 | Reorder at boundaries | Buttons disabled; order unchanged | Component |
| D6 | Duplicate dish | “(copy)” name, unique slug, after original | Unit |
| D7 | Upload non-image / > 8 MB | Rejected with reason | Unit |
| D8 | Upload SVG | Rejected (XSS hygiene) | Unit |
| D9 | Upload 7th photo | Rejected; “remove one first” | Unit |
| D10 | Missing alt with image | Validation error | Unit |
| D11 | Quota during save | Save fails; previous data intact; recovery toast | Unit |
| D12 | Import wrong app/version/schema | Refused; no partial writes | Unit |
| D13 | Reset everything | Typed confirmation; reseed; sign out | Integration |
| D14 | Bite override on deleted item | Falls back to rotation; warning in CMS | Unit |
| D15 | Invalid status transition | Not offered; store rejects | Unit |
| D16 | Two tabs edit same dish | Last write wins; documented; no crash | Manual |
| D17 | Invalid hours (`close == open`) | Validation error | Unit |
| D18 | Invalid social URL | Rejected (https only) | Unit |
| D19 | Delete the only location | Blocked | Unit |
| D20 | Storage meter | Updates after upload/delete; thresholds correct | Component |
| D21 | Mobile CMS table | Card layout; all actions reachable | Visual |
| D22 | Toast after save | Announced once; focus stays predictable | A11y |

### Media & home

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| H1 | Autoplay blocked | Poster remains; page complete | Manual |
| H2 | Reduced motion | No autoplay/parallax/reveal/smooth scroll | Manual |
| H3 | Video 404/decode error | Poster/fallback background; no layout shift | Component |
| H4 | Slow 3G | Poster LCP; content usable before video | Lighthouse |
| H5 | iOS URL bar resize | `svh` prevents jump; sticky works | Manual |
| H6 | Sticky unsupported | Static hero; content still readable | Manual |
| H7 | Lightbox arrow keys/Esc | Navigate/close; focus returns | Component |
| H8 | Missing gallery image | Placeholder; grid stable | Component |
| H9 | No featured items | Bite of the Day hidden; carousel falls back | Unit |
| H10 | Newsletter duplicate | Friendly “already on the list” | Unit |

### Routing & resilience

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| R1 | Hard refresh on `/menu` | Host rewrite serves app; page renders | Deploy |
| R2 | Unknown route | Branded 404; links home/menu | Component |
| R3 | Hash link under sticky header | Offset correct; smooth (unless reduced motion) | Manual |
| R4 | Back/Forward with filters | URL state restored | Integration |
| R5 | Lazy chunk fails | Error boundary with retry/reload | Manual |
| R6 | Admin deep link unauthenticated | Redirect to admin login; return after auth | Integration |
| R7 | Scroll restoration | New route starts at top; back restores | Manual |
| R8 | `#main` skip link | Focus moves to main | A11y |

### Security

| # | Scenario | Expected behavior | Verify |
|---|----------|-------------------|--------|
| X1 | HTML in CMS name/description | Rendered as text; no execution | Unit + manual |
| X2 | Imported `javascript:` URL | Rejected by URL validation | Unit |
| X3 | External links | `noopener noreferrer`; labelled | Code review |
| X4 | Card data in storage | Absent | Test |
| X5 | PII in console | Absent | Manual |
| X6 | CSP deployed | App works; no inline script violations | Deploy |
| X7 | `npm audit` | No high/critical unresolved | CI/manual |
| X8 | Secrets in repo | None | Code review |

---

## 2. Test plan

### Unit (Vitest)

- `money`: parse/format, totals matrix (delivery/pickup × tax 0/850 × tip 0/15/custom × free threshold boundary).
- `hours`: open, closed, overnight, closed day, DST-safe zoned parts, slot generation.
- `biteOfDay`: determinism across dates, override, sold-out fallback, empty pool.
- `storage`: valid/corrupt/missing/quota/reset/fallback, usage estimate.
- `schema`: seed validates; malformed fixtures fail; duplicate IDs/slugs.
- `crypto`: hash/verify, wrong password, malformed record, timing-safe compare.
- `orders`: snapshot, number format/collision, transition guard, auto-progress.
- `slug`: accents, punctuation, uniqueness suffix.

### Component (RTL)

- Button/LinkButton keyboard + disabled.
- Field error wiring (`aria-describedby`, `aria-invalid`).
- Dialog focus trap/return, Esc/backdrop.
- Menu filters + result count + empty state.
- Dish dialog deep link.
- Cart stepper/remove/min-order.
- Checkout validation + fulfillment switch.
- Auth form errors + show password.
- CMS dish form validation, delete undo, image dropzone errors.
- Storage meter thresholds.
- axe smoke on key components.

### Integration

1. Boot fresh → seed → home renders.
2. Edit catalog → reload → persists.
3. Add to cart → checkout → confirmation → cart empty.
4. Pickup flow (no fee/address).
5. ZIP block → pickup.
6. Register → order → history.
7. Owner login → add dish → public menu.
8. Toggle sold out → cart warning.
9. Delete dish → undo.
10. Bite override → home.
11. Advance order → confirmation.
12. Export → import → identical.
13. Reset content vs reset everything.
14. New storage context → no previous data.
15. Corrupt slice → partial reseed.

### E2E (Playwright, optional)

- Desktop happy path: home → menu → cart → checkout → confirmation.
- Mobile viewport: nav drawer, menu filters, cart sheet, checkout.
- Owner path: login → add dish with photo → public check → reset.
- New browser context isolation.
- Console error budget: zero.

### Coverage targets

| Area | Lines | Branches |
|------|-------|----------|
| `src/lib/**` | ≥ 90% | ≥ 85% |
| `src/store/**` | ≥ 85% | ≥ 80% |
| `src/features/**` | ≥ 70% | ≥ 60% |
| Critical modules (money, hours, bite, storage, crypto) | 100% | 100% |

---

## 3. Accessibility checklist (WCAG 2.2 AA)

- [ ] Skip link is first focusable and targets `<main id="main">`.
- [ ] One `<h1>` per page; heading levels do not skip.
- [ ] Landmarks: header, nav, main, footer; admin has nav + main.
- [ ] All interactive elements reachable and operable by keyboard.
- [ ] Focus visible on every surface (video, cream, forest, lime); no `outline: none` without replacement.
- [ ] Dialogs: labelled, focus moves in, trap works, Esc/backdrop closes, focus returns.
- [ ] Mobile nav/cart drawer: background inert; scroll lock; focus return.
- [ ] Forms: visible labels, hints, `aria-describedby`, `aria-invalid`, error summary focused on failure.
- [ ] `autocomplete` tokens on contact/address/password fields.
- [ ] Errors are specific and announced once.
- [ ] Cart count, toasts, result counts, order status use polite live regions.
- [ ] Carousel: buttons, arrow keys, no autoplay, visible focus.
- [ ] Lightbox: arrow keys, Esc, counter announced, focus return.
- [ ] Tables: `<caption>`, `<th scope>`, row action labels include the item name.
- [ ] Status is not conveyed by color alone (text + icon).
- [ ] Images: meaningful alt; decorative images `alt=""`/`aria-hidden`.
- [ ] Video: decorative, muted, no captions needed; poster alternative.
- [ ] Reduced motion: no autoplay/parallax/reveal/smooth scroll.
- [ ] Contrast ≥ 4.5:1 body, ≥ 3:1 large; disabled text still readable.
- [ ] Target size ≥ 24×24 (primary controls ≥ 44×44).
- [ ] 200% zoom and 320px reflow: no loss of content/function; no horizontal page scroll.
- [ ] Text spacing overrides do not clip.
- [ ] Route changes update `document.title` and move focus to main.
- [ ] No keyboard trap outside dialogs.
- [ ] Forced-colors mode: content and focus remain visible (smoke).

**Tools:** axe DevTools, Lighthouse, keyboard only, NVDA + Chrome, VoiceOver + Safari, contrast checker.

---

## 4. Performance budgets & measurement

| Metric | Budget | Tool |
|--------|--------|------|
| LCP | < 2.5 s | Lighthouse mobile |
| CLS | < 0.1 | Lighthouse / DevTools |
| INP | < 200 ms | DevTools / field data if available |
| TBT | < 200 ms | Lighthouse |
| Initial JS (gzip) | ≤ 250 KB | Build output |
| Hero video | ≤ 6 MB | `ffprobe`/file size |
| Poster | ≤ 200 KB | File size |
| Dish image | ≤ 250 KB | File size |
| Fonts | 2 families, woff2 | Network panel |
| Lighthouse | ≥ 90 × 4 | Mobile, production build |

**Measurement routine**

1. `npm run build && npm run preview`.
2. Lighthouse mobile (throttled) on `/`, `/menu`, `/order`.
3. Bundle visualizer: confirm route chunks and no duplicate vendor code.
4. Network panel: zero third-party requests.
5. Slow 3G + 4× CPU: hero content readable before video; menu interactions responsive.
6. Verify caching headers on the deployed host.

**Common regressions to watch:** unoptimized CMS uploads, video preload set to `auto`, missing image dimensions, font FOIT, re-rendering the whole menu on each keystroke, large icon imports.

---

## 5. Browser & device matrix

| Viewport | Chrome | Safari | Firefox | Edge |
|----------|--------|--------|---------|------|
| 320×568 | ✓ | ✓ | ✓ | ✓ |
| 390×844 | ✓ | ✓ (iOS) | — | — |
| 768×1024 | ✓ | ✓ | ✓ | ✓ |
| 1024×768 | ✓ | ✓ | ✓ | ✓ |
| 1440×900 | ✓ | ✓ | ✓ | ✓ |
| 1920×1080 | ✓ | ✓ | ✓ | ✓ |

Focus areas: sticky + `svh` on iOS, native dialog backdrop, scroll snap, video autoplay policy, reduced motion, 16px inputs (no iOS zoom), print receipt.

---

## 6. Release quality gates

- [ ] Typecheck, lint, tests, and build pass in CI.
- [ ] No serious/critical axe issues on key pages.
- [ ] Lighthouse budgets met.
- [ ] Keyboard walkthrough complete.
- [ ] Screen-reader smoke complete.
- [ ] All edge cases above pass or are documented.
- [ ] No console errors in production.
- [ ] Deep links and SPA rewrites verified.
- [ ] Demo credentials and reset flows verified.
- [ ] README/case study current.
- [ ] No real card data or secrets stored.
- [ ] Credits/licenses complete.
