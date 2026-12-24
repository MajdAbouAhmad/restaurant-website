# One More Bite — Architecture & Delivery Plans

Multi-level build plan for **One More Bite**, a portfolio-grade restaurant website built with React.

> **Status:** implemented. Phases P0–P10 are complete; deviations from the plan are recorded below and in [`11-implementation-notes.md`](./11-implementation-notes.md).

## What this plan covers

- Public restaurant site: video hero with scroll overlay, Bite of the Day, menu, delivery ordering, locations, story, gallery.
- Customer accounts: register, sign in, profile, saved addresses, order history.
- Owner CMS: dashboard, menu CRUD, categories, photos, orders, site content, import/export/reset.
- Session-only local persistence with rich starter data.
- Accessibility, performance, SEO, testing, CI, and deployment.

## Reading order

| # | File | Purpose |
|---|------|---------|
| 00 | [`00-overview.md`](./00-overview.md) | Product brief, goals, scope, key decisions, risks |
| 01 | [`01-architecture.md`](./01-architecture.md) | Stack, routing, state, persistence, folder structure, conventions |
| 02 | [`02-design-system.md`](./02-design-system.md) | Brand, tokens, components, page templates, motion, a11y rules |
| 03 | [`03-phases.md`](./03-phases.md) | **Level 1** phase plan, milestones, acceptance criteria |
| 04 | [`04-phase-tasks-foundation.md`](./04-phase-tasks-foundation.md) | **Level 2/3** tasks for Phases 0–2 |
| 05 | [`05-phase-tasks-public.md`](./05-phase-tasks-public.md) | **Level 2/3** tasks for Phases 3–5 |
| 06 | [`06-phase-tasks-accounts-cms.md`](./06-phase-tasks-accounts-cms.md) | **Level 2/3** tasks for Phases 6–7 |
| 07 | [`07-phase-tasks-polish-launch.md`](./07-phase-tasks-polish-launch.md) | **Level 2/3** tasks for Phases 8–10 |
| 08 | [`08-data-contracts.md`](./08-data-contracts.md) | Types, seed inventory, pricing, storage keys, validation |
| 09 | [`09-edge-cases-qa.md`](./09-edge-cases-qa.md) | Edge-case matrix, test plan, quality gates |
| 10 | [`10-open-questions.md`](./10-open-questions.md) | Decisions confirmed before implementation |
| 11 | [`11-implementation-notes.md`](./11-implementation-notes.md) | Shipped state, deviations, and follow-ups |

## Level legend

- **L1 — Phase:** a shippable slice with a demo-able outcome and exit criteria.
- **L2 — Task:** a unit of work that maps to files/modules and has a clear deliverable.
- **L3 — Detail:** algorithms, state transitions, validation rules, edge cases, and acceptance checks inside a task.

## Phase map

| Phase | Name | Demo outcome | Estimate |
|-------|------|--------------|----------|
| P0 | Foundation & migration | Vite + TS + Tailwind app boots; lint/test/CI green | 0.5–1 day |
| P1 | Design system & shell | Branded shell, primitives, routing, 404, toasts | 1–1.5 days |
| P2 | Data, seed & persistence | Fresh tab seeds; reload persists; reset works | 1.5–2 days |
| P3 | Home experience | Hero video overlay, Bite of the Day, all home sections | 2–3 days |
| P4 | Menu experience | Browse, search, filter, item detail, add to cart | 1.5–2 days |
| P5 | Cart & checkout | Cart drawer, pricing, checkout, confirmation | 2–2.5 days |
| P6 | Accounts | Register/login, profile, addresses, order history | 1.5–2 days |
| P7 | CMS | Owner dashboard, menu CRUD, orders, content tools | 3–4 days |
| P8 | Locations & about | Location pages, open-now, coverage checker, story | 1–1.5 days |
| P9 | Quality hardening | A11y, perf, SEO, responsive, security pass | 1.5–2 days |
| P10 | Launch & packaging | Tests, CI, deploy, README/case study | 1–1.5 days |

**Total:** ~17–25 focused development days for one developer.

## Milestones

| Milestone | Reached at | Meaning |
|-----------|------------|---------|
| M1 — Walking skeleton | end of P2 | Real data flows through real routes; session lifecycle proven |
| M2 — Orderable demo | end of P5 | A reviewer can browse → cart → checkout → confirmation |
| M3 — Owner-ready | end of P7 | Owner can run the whole demo from the CMS |
| M4 — Portfolio-ready | end of P10 | Accessible, fast, tested, deployed, documented |

## Current repository state (shipped)

| Area | State |
|------|-------|
| Build | Vite 8 + React 19 + TypeScript 6.0.3 (pinned) + Tailwind CSS v4 |
| UI | Full public site, accounts, checkout, and owner CMS |
| Styling | Tailwind theme tokens plus layered base/component CSS in `src/styles` |
| Assets | Locally optimized WebP photography, hero MP4 + poster, OG image |
| Routing | React Router 8 with route-level code splitting and guards |
| State/persistence | Five Zustand stores on `sessionStorage` (`omb:v1:*`) with Zod repair |
| Tests | 56 Vitest tests across 9 files |
| Quality | Lighthouse 100/100/100 (mobile), 0 lint warnings, 0 audit vulnerabilities |

## How to use this plan

1. Confirm the decisions in [`10-open-questions.md`](./10-open-questions.md).
2. Execute phases in order; do not start a phase until its dependency exit criteria are met.
3. For each L2 task, read the matching L3 detail before writing code.
4. Update task status in the phase file as work lands.
5. Run the quality gates in [`09-edge-cases-qa.md`](./09-edge-cases-qa.md) before calling a phase done.
