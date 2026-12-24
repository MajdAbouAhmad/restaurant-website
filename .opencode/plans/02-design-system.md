# 02 — Design System

## 1. Direction

**Editorial seasonal kitchen.** Dark forest greens, warm cream paper, a sharp lime accent, oversized Playfair Display headlines with italic accents, and generous whitespace. Photography is the hero; chrome is quiet. The CMS inherits the same tokens but uses a calmer, denser layout optimized for speed.

Reference: `html.txt` (page composition) and `css.txt` (Tailwind theme + utilities). The tokens below formalize that reference so public pages and the CMS stay consistent.

## 2. Design tokens

### Color

| Token | Value | Usage | Notes |
|-------|-------|-------|-------|
| `--color-ink` | `#16291b` | Primary text on light, buttons | Near-black green |
| `--color-forest-900` | `#0d1b12` | Footer, deepest surfaces | |
| `--color-forest-800` | `#132017` | Hero base | |
| `--color-forest-700` | `#182b1e` | Dark sections (menu, delivery) | |
| `--color-cream` | `#f0ecdf` | Main light surface | |
| `--color-paper` | `#f4f0e5` | Cards on dark, footer wordmark | |
| `--color-lime` | `#d6f06f` | Primary accent, focus on dark | High contrast on ink |
| `--color-olive` | `#617526` | Italic accents on cream | Large text/accents only |
| `--color-moss` | `#526056` | Body text on cream | Verify ≥ 4.5:1 |
| `--color-line-dark` | `rgba(255,255,255,.15)` | Dividers on dark | |
| `--color-line-light` | `rgba(22,41,27,.18)` | Dividers on cream | |
| `--color-danger` | `#a42820` | Errors, destructive actions | On cream |
| `--color-danger-on-dark` | `#ff8a80` | Errors on dark | |
| `--color-success` | `#2e6b3f` | Success, open-now | |
| `--color-warning` | `#8a5a00` | Storage warnings | |

**Rules:** lime is an accent, not a body-text color. Olive is for large italic accents only. Every text/background pair is checked with a contrast tool during P9; target WCAG AA (4.5:1 body, 3:1 large).

### Typography

| Token | Value |
|-------|-------|
| `--font-display` | `"Playfair Display", Georgia, serif` |
| `--font-sans` | `"DM Sans", system-ui, -apple-system, sans-serif` |

| Role | Size | Line height | Tracking | Weight |
|------|------|-------------|----------|--------|
| Hero display | `clamp(4.4rem, 10vw, 10rem)` | 0.73 | -0.055em | 500 |
| Section display | `clamp(3.2rem, 6.5vw, 7.5rem)` | 0.88 | -0.045em | 500 |
| Card title | `1.875rem` (30px) | 1.1 | -0.02em | 500 |
| Body large | `1.0625rem` (17px) | 1.65 | 0 | 400 |
| Body | `1rem` (16px) | 1.6 | 0 | 400 |
| Small | `0.875rem` (14px) | 1.55 | 0 | 400 |
| Eyebrow | `0.6875rem` (11px) | 1.4 | 0.24em | 700, uppercase |
| Button | `0.6875rem` (11px) | 1 | 0.16em | 700, uppercase |
| Price display | `1.5rem` | 1 | 0 | 500 italic (display font) |

**Fonts:** self-host woff2 (DM Sans 400/500/700; Playfair Display 500 + 500 italic), latin subset, `font-display: swap`, preload the two files used above the fold. No Google Fonts runtime request.

### Spacing, radius, layout

| Token | Value |
|-------|-------|
| Spacing base | 4px; scale `1,2,3,4,6,8,12,16,20,24,32` |
| Section padding | 80px mobile / 120–144px desktop |
| Container | `max-w-[1400px]` editorial, `max-w-[1500px]` full-bleed carousels |
| Gutter | 20px mobile / 40px desktop |
| Radius sm/md/lg/xl/pill | 8 / 16 / 24 / 40 / 9999px |
| Section top radius | 40px mobile / 64px desktop (overlap sections) |
| Shadow | None by default; use layering and gradients |
| Breakpoints | `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536` |

### Motion

| Token | Value |
|-------|-------|
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` |
| Fast | 150 ms (hover, focus) |
| Base | 250 ms (buttons, chips) |
| Slow | 400 ms (drawers, dialogs) |
| Reveal | 600–700 ms (image scale, section reveal) |

**Rules:** motion explains hierarchy, never blocks input. No autoplaying carousels. `prefers-reduced-motion: reduce` disables video autoplay, parallax, reveals, and smooth scrolling.

### Z-index

`base 0` → `sticky header 30` → `overlay/backdrop 40` → `dialog 50` → `toast 60`.

## 3. Component inventory

All live under `src/components/ui` unless noted. Each component ships with variants, disabled/loading/error states where relevant, and keyboard behavior.

### Primitives

| Component | Variants | Notes |
|-----------|----------|-------|
| `Button` | primary, secondary, ghost, danger, icon | Renders `<button>`; `asChild`-style `LinkButton` for navigation |
| `LinkButton` | same visual variants | Uses router `<Link>` or `<a>` |
| `IconButton` | ghost, outline | Requires `aria-label` |
| `Badge` | lime, cream, outline, danger | Non-interactive labels |
| `Tag` | diet/allergen | Icon + label; readable text, not color-only |
| `Price` | display, inline, total | Uses `formatMoney`; `aria-label` includes full price |
| `Eyebrow` | — | Uppercase label with optional lime color |
| `SectionHeading` | display, compact | `h1`/`h2` with optional italic accent |
| `Container` | editorial, wide, narrow | Max-width + gutters |
| `Section` | light, dark, lime | Vertical rhythm + optional top radius |
| `Divider` | light, dark | |
| `Skeleton` | text, block, circle | Respects reduced motion |
| `Spinner` | sm, md | `aria-label="Loading"` |
| `EmptyState` | default, compact | Icon, title, body, action |
| `ErrorState` | default | Retry + back actions |
| `StatusBadge` | order statuses | Text + color, never color alone |

### Forms

| Component | Notes |
|-----------|-------|
| `Field` | Label + control + hint + error; wires `id`, `aria-describedby`, `aria-invalid` |
| `Input`, `Textarea`, `Select` | 44px min height; focus ring; invalid styles |
| `Checkbox`, `RadioGroup`, `Switch` | Native controls, custom visuals; label click target |
| `QuantityStepper` | − / value / +; min 1 max 20; `aria-live` on value |
| `FormErrorSummary` | Focusable summary of all errors on submit |
| `PasswordInput` | Show/hide toggle with accessible label |
| `ImageDropzone` | Drag/drop + file picker + preview + replace/remove (CMS) |

### Overlays & feedback

| Component | Notes |
|-----------|-------|
| `Dialog` | Native `<dialog>` + `showModal()`; focus trap/Esc/backdrop built in; labelled by title |
| `Drawer` | Native dialog styled as a side sheet (cart, mobile nav, CMS editor) |
| `ConfirmDialog` | Destructive confirmation; optional type-to-confirm |
| `Toast` / `Toaster` | `aria-live="polite"`; queue max 3; 5s default; optional undo action; pause on hover/focus |
| `StorageMeter` | Usage bar with green/amber/red thresholds (CMS) |

### Navigation & commerce

| Component | Notes |
|-----------|-------|
| `SiteHeader` | Transparent over hero → solid cream/ink after 80px; cart count; account menu |
| `MobileNav` | Drawer; closes on route change; focus return |
| `SiteFooter` | Brand, nav, hours, contact, social, demo notice, owner demo link |
| `CategoryTabs` | Scrollable on mobile; `aria-current` |
| `FilterChips` | Multi-select diet filters; visible pressed state |
| `DishCard` | 4:5 image, name, description, price, diet tags, add button, sold-out overlay |
| `DishDialog` | Detail + quantity + add; deep-linkable via `?item=slug` |
| `CartButton` | Icon + count; `aria-label` includes count |
| `CartLineItem` | Thumb, name, price, stepper, remove |
| `OrderSummary` | Lines, subtotal, fee, tax, tip, total; sticky on desktop |
| `TipSelector` | 0/10/15/20/custom; custom validated |
| `FulfillmentToggle` | Delivery / pickup segmented control |
| `OrderStatusTimeline` | Received → preparing → out/ready → delivered; `aria-current="step"` |
| `ResponsiveImage` | `srcset`/`sizes`, aspect ratio, blur/solid placeholder, lazy by default |
| `VideoHero` | Poster-first, muted/loop/playsInline, pause offscreen, reduced-motion poster |
| `GalleryLightbox` | Native dialog; arrow keys; focus return; captions/alt |

### CMS

| Component | Notes |
|-----------|-------|
| `AdminLayout` | Sidebar + topbar; mobile drawer; “View site” + storage meter |
| `AdminSidebar` | Dashboard, Menu, Categories, Orders, Content, Settings |
| `DataTable` | Semantic table on desktop; card list on mobile; row actions |
| `StatCard` | KPI label, value, delta/hint |
| `MenuItemForm` | RHF + Zod; live preview; slug; image; availability/featured |
| `CategoryForm` | Name, description, order, active |
| `BiteOfDayEditor` | Date + item + preview + clear override |
| `OrderDetailDrawer` | Customer, lines, totals, status transitions, cancel |
| `ImportDialog` | File picker → validation report → preview counts → confirm |
| `ResetDialog` | Explicit options; type-to-confirm for full reset |

## 4. Page templates

### Home

```
[announcement bar — optional, dismissible]
[header: transparent over hero]
┌──────────────────────────── hero (sticky video) ────────────────────────────┐
│ eyebrow · city        JUST ONE / MORE BITE.                short intro       │
│                                                              [View menu]    │
│ scroll cue                                                                  │
└─────────────────────────────────────────────────────────────────────────────┘
   ▼ next section slides over the video
┌──────────────────────── cream, rounded top ────────────────────────┐
│ BITE OF THE DAY     image | name, description, tags, price, CTA     │
│ [Check the menu] [Order delivery] [Find a table / Locations]        │
│ OUR STORY           copy | chef portrait + signature                │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────── forest ─────────────────────────────────────┐
│ POPULAR BITES       horizontal carousel of DishCards                │
│ HOW DELIVERY WORKS  3 steps + fee / radius / ETA                    │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────── cream ──────────────────────────────────────┐
│ AWARDS / PRESS      testimonial quotes                              │
│ GALLERY             masonry + lightbox                              │
│ LOCATIONS           flagship card + hours + open-now                │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────── lime ───────────────────────────────────────┐
│ NEWSLETTER / RESERVE  email form + visit info                       │
└─────────────────────────────────────────────────────────────────────┘
[footer: wordmark, nav, hours, contact, social, demo notice]
```

### Menu

```
[header solid]
eyebrow · THE MENU
h1 Familiar food, made surprising.
[search........] [sort ▾]
[All] [Vegan] [Vegetarian] [Gluten-free] [Spicy]
[Small Plates] [From the Fire] [Pasta] [Sweets] [Sips]
“18 dishes” (aria-live)
┌─────────┐ ┌─────────┐ ┌─────────┐
│ dish    │ │ dish    │ │ dish    │   3 / 2 / 1 columns
│ name $  │ │ name $  │ │ name $  │
└─────────┘ └─────────┘ └─────────┘
[item dialog when ?item=slug]
```

### Checkout

```
[header solid]
h1 Checkout
[ Delivery | Pickup ]
1 Contact      name / email / phone
2 Address      street / apt / city / state / ZIP     (delivery only)
3 Time         ASAP / scheduled slots
4 Payment      demo card | pay on delivery + notice
5 Note         optional
┌──────────── sticky summary ────────────┐
│ lines, subtotal, delivery, tax, tip    │
│ total                                  │
│ [Place order]                          │
└────────────────────────────────────────┘
mobile: summary collapsible below the form
```

### CMS

```
┌───────────┬──────────────────────────────────────────────┐
│ Brand     │ breadcrumb        storage ▓▓▓░   View site   │
│ Dashboard │                                              │
│ Menu      │  page title                     [Primary]    │
│ Categories│  ┌────────┐ ┌────────┐ ┌────────┐            │
│ Orders    │  │ stat   │ │ stat   │ │ stat   │            │
│ Content   │  └────────┘ └────────┘ └────────┘            │
│ Settings  │  table / form / empty state                  │
│           │                                              │
│ Reset     │                                              │
└───────────┴──────────────────────────────────────────────┘
```

## 5. Content & voice

- Warm, sensory, concise. Prefer concrete nouns (“charred sourdough, cultured butter”) over adjectives (“delicious”).
- Sentence case for body and headings; uppercase only for eyebrows, buttons, and small labels.
- Buttons say what happens: “Add to cart”, “Place order”, “Save dish”, “Delete dish”. Avoid “Submit”, “OK”, “Yes”.
- Empty states explain the next action: “No dishes yet. Add your first dish.”
- Error messages say what to fix, not just that something failed.
- Demo copy is honest: “Demo only — changes live in this tab and reset when you close it.”
- No lorem ipsum in the shipped seed. All seed copy is real, reviewable content.

## 6. Imagery

| Use | Ratio | Size | Notes |
|-----|-------|------|-------|
| Dish card | 4:5 | 800×1000 | WebP, ≤ 250 KB |
| Dish detail | 4:5 or 1:1 | 1400×1750 | Reuse card image at larger `srcset` |
| Story chef | 4:5 | 1000×1250 | |
| Story kitchen | 4:3 | 1400×1050 | |
| Gallery | mixed | 800–1200 | Masonry; consistent treatment |
| Hero poster | 16:9 | 2000×1125 | ≤ 200 KB |
| Hero video | 16:9 | 1920×1080 | H.264, ≤ 6 MB, no audio |

Alt text rules: describe the food/space, not “image”. CMS requires alt text for uploads; seed assets carry alt text in the registry. Decorative shapes use empty alt + `aria-hidden`.

## 7. Accessibility rules (WCAG 2.2 AA)

- **Focus:** 2px ring, lime on dark / ink on light, 3px offset; never remove without replacement.
- **Targets:** ≥ 44×44 px for primary controls; ≥ 24×24 px minimum everywhere.
- **Dialogs:** native `<dialog>`; labelled title; focus moves in; Esc closes; focus returns to trigger.
- **Forms:** every input has a visible label; hint and error wired with `aria-describedby`; `aria-invalid`; error summary focused on failed submit; `autocomplete` tokens.
- **Live regions:** cart count, toasts, filter result counts, order status changes. Avoid duplicate announcements.
- **Carousels:** no autoplay; buttons + arrow keys; visible focus; scroll-snap; “Drag or swipe” hint.
- **Motion:** honor `prefers-reduced-motion`; video shows poster instead of autoplaying.
- **Media:** video is decorative (`aria-hidden`), muted, no captions required; all meaningful images have alt text.
- **Structure:** one `h1` per page, logical heading order, landmarks (`header/nav/main/footer`), skip link, route-change focus to `<main>`.
- **Zoom/reflow:** usable at 200% zoom and 320px width; no horizontal scroll except intentional carousels.
- **Color:** never the only indicator; status badges include text/icons.
- **Tables:** `<caption>`, `<th scope>`, row actions labelled with item names.
- **Errors:** plain language, specific, adjacent to the field.

## 8. Responsive rules

- Mobile-first; design at 320, 390, 768, 1024, 1440.
- Hero uses `svh` units with a `vh` fallback; sticky overlay disabled if it causes scroll-jank on low-end devices (feature-detect + reduced motion).
- Nav collapses to a drawer below `md`; cart becomes a full-height sheet.
- Menu grid: 1 → 2 → 3 columns; filters scroll horizontally with snap.
- Checkout: single column; summary becomes a collapsible panel pinned above the submit button.
- CMS: sidebar becomes a drawer below `lg`; tables become cards; form + preview stack.
- No text smaller than 12px; body ≥ 16px on mobile.
- Test with browser zoom, not just device width.

## 9. Do / don’t

| Do | Don’t |
|----|-------|
| Let one oversized headline anchor each section | Compete with three equal-weight headlines |
| Use lime for one action per view | Paint large lime backgrounds with body text |
| Use real dish names and prices | Use lorem ipsum or “Item 1” |
| Animate one property at a time | Animate layout properties or chain bounces |
| Keep CMS forms in a single column with a preview | Cram a 12-field grid into one screen |
| Confirm destructive actions with context | Use “Are you sure?” with no object name |
| Show storage usage before it fails | Let uploads fail silently |
