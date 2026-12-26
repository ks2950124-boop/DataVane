# DataVane — Documentation Index

- **Project Version:** v1.0.0 *(Single Source of Truth — individual docs do not duplicate version numbers)*
- **Created Date:** 2026-12-18
- **Last Edit Date:** 2026-12-26

Welcome to the **DataVane** documentation folder. Documents are split into concise, single-responsibility files (~60–100 lines each) so both developers and AI sessions can read only what is needed.

---

## 1. Directory Structure

```text
docs/
├── README.md                           # Master documentation index & project version
├── tracking/                           # Progress checklists & future version logs
│   ├── TASK.md                         # What is finished, in progress, and next to do
│   └── MISTAKES_LOG.md                 # Past mistakes, root causes & rules to never repeat them
├── product/                            # What we build & why (scope & features)
│   └── PRD.md                          # Product Requirements Document
├── architecture/                       # How the system works (stack, state, APIs, DB, env)
│   ├── TECH_STACK.md                   # Core technologies (Next.js, SWR, pg, Tailwind, Vercel)
│   ├── SYSTEM_DESIGN.md                # src/ directory tree, folder boundaries & API specs
│   ├── CONNECTION_SECURITY.md          # AES-256-GCM HttpOnly session cookie & pg lifecycle flow
│   ├── FRONTEND_AND_CACHE.md           # React Context, SWR caching, routing & utility helpers
│   └── AUTH_DB_AND_ENV.md              # Step 5 3-table schema, Guest quotas, .env.example & .gitignore
└── design/                             # How the app looks & behaves (100% Tailwind UI specs)
    ├── assets/                         # Official SVGs (datavane-icon, datavane-logo-full, color-palette)
    ├── BRAND_AND_THEME.md              # Logo rules, themes.ts dictionaries, typography & icons
    ├── BASE_ELEMENTS.md                # Custom <button>, <input>, <textarea>, Dropdown (0 <select>)
    ├── LAYOUT_AND_NAV.md               # Global layout.tsx Sidebar, Hamburger Menu & active route state
    ├── FEATURE_VIEWS.md                # Workspace panels for the 4 core tools & Quick Presets Bar
    └── ONBOARDING_AND_STATES.md        # Intro page simulated animation, Empty State & loading.tsx
```

---

## 2. Document Status & Quick Links

**Status Legend:**
- **Ready:** Approved baseline spec — ready to follow during coding.
- **Active:** Living document updated continuously during development.
- *Planned:* Scheduled to be written next; file not created yet.

| Folder              | Document                                                      | Status     | Summary                                                                                                        |
| :------------------ | :------------------------------------------------------------ | :--------- | :------------------------------------------------------------------------------------------------------------- |
| **`tracking/`**     | [TASK.md](./tracking/TASK.md)                                 | **Active** | Master checklist of completed work, current focus, and MVP Steps 1–5.                                          |
| **`tracking/`**     | [MISTAKES_LOG.md](./tracking/MISTAKES_LOG.md)                 | **Active** | Security & design mistakes, root causes, fixes, and "never again" rules. Read before coding.                   |
| **`product/`**      | [PRD.md](./product/PRD.md)                                    | **Ready**  | MVP problem statement, 4 core testing tools, `Safe`/`Normal` modes, and build order.                           |
| **`architecture/`** | [TECH_STACK.md](./architecture/TECH_STACK.md)                 | **Ready**  | Next.js, Node.js API routes, `SWR`, pure Tailwind CSS, `pg`, `@faker-js/faker`, Supabase, Vercel.              |
| **`architecture/`** | [SYSTEM_DESIGN.md](./architecture/SYSTEM_DESIGN.md)           | **Active** | `src/` modular codebase tree, client/server boundaries, and `/api/*` contracts.                                |
| **`architecture/`** | [CONNECTION_SECURITY.md](./architecture/CONNECTION_SECURITY.md) | **Ready**  | AES-256-GCM `HttpOnly` session cookie lifecycle, `pg.Client` flowcharts & HTTP security headers.               |
| **`architecture/`** | [FRONTEND_AND_CACHE.md](./architecture/FRONTEND_AND_CACHE.md) | **Ready**  | `ThemeContext` & `ConnectionContext`, `SWR` schema cache vs `no-store` tests, `usePathname`, & `utils/`.       |
| **`architecture/`** | [AUTH_DB_AND_ENV.md](./architecture/AUTH_DB_AND_ENV.md)       | **Ready**  | Step 5 3-table schema (`profiles`, `saved_connections`, `test_presets`), Guest cookie quota, & `.env.example`. |
| **`design/`**       | [BRAND_AND_THEME.md](./design/BRAND_AND_THEME.md)             | **Ready**  | Official SVG logos, `src/lib/themes.ts` (`DataVane`/`Light`/`Dark`), fonts & icon rules.                       |
| **`design/`**       | [BASE_ELEMENTS.md](./design/BASE_ELEMENTS.md)                 | **Ready**  | 100% Tailwind resets for `<button>`, `<input>`, `<textarea>`, custom `Dropdown` (`0 <select>`), & tables.      |
| **`design/`**       | [LAYOUT_AND_NAV.md](./design/LAYOUT_AND_NAV.md)               | **Ready**  | Global `layout.tsx` Collapsible Sidebar, Hamburger Overlay, active nav state, & `matchMedia` hook.             |
| **`design/`**       | [FEATURE_VIEWS.md](./design/FEATURE_VIEWS.md)                 | **Ready**  | Split-pane panels for RLS, SQL Function, Data Generator (20+ tables), Concurrency, & Presets.                  |
| **`design/`**       | [ONBOARDING_AND_STATES.md](./design/ONBOARDING_AND_STATES.md) | **Ready**  | `/` Intro page simulated tutorial animation, Guided Empty State, `loading.tsx`, & error callouts.              |

---

## 3. Living Documentation Rules

1. **Single Version Source:** `Project Version` is stored **only** at the top of `docs/README.md`. Individual docs track `Created Date` and `Last Edit Date` only.
2. **Keep Files Short & Modular:** Keep individual `.md` files focused and concise (~60–100 lines). Split new topics into dedicated files rather than creating bloated 200-line docs.
3. **Keep Tasks & Docs Synced:** Check off completed items in [TASK.md](./tracking/TASK.md) and bump `Last Edit Date` whenever a doc changes.
