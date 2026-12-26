# DataVane — Project Task Tracker

- **Created Date:** 2026-12-19
- **Last Edit Date:** 2026-12-26

**Status Legend:** `[x]` Done | `[-]` In Progress | `[ ]` To Do

> **Current Focus:** Step 1 — Connection Security Redesign (`HttpOnly` AES-256-GCM session cookie, `/api/connect`, `/api/session`, `/api/disconnect`, `ConnectionProvider`, `next.config.ts` headers & docs) is complete! Next up: SQL Safety Guard (`sql-guard.ts` + `transaction.ts`) and `POST /api/schema` + `useSchema.ts`.

---

## Phase 0: Planning & Documentation (Completed)

- [x] Define MVP scope, safety modes (`Safe` / `Normal`), and 4 core tools in [PRD.md](../product/PRD.md)
- [x] Decide tech stack (including `SWR`) in [TECH_STACK.md](../architecture/TECH_STACK.md)
- [x] Organize modular `docs/` folders and centralize `Project Version` in [docs/README.md](../README.md)
- [x] Create root workspace memory rules in [GEMINI.md](../../GEMINI.md)
- [x] Draft modular architecture specs:
  - [x] [SYSTEM_DESIGN.md](../architecture/SYSTEM_DESIGN.md) (`src/` codebase tree, boundaries & 5 APIs)
  - [x] [FRONTEND_AND_CACHE.md](../architecture/FRONTEND_AND_CACHE.md) (React Context, `SWR` cache, multi-tab sessions, `useMemo`/`useCallback` & `utils/`)
  - [x] [AUTH_DB_AND_ENV.md](../architecture/AUTH_DB_AND_ENV.md) (Step 5 3-table schema, Guest quotas, `.env.example` & `.gitignore`)
- [x] Complete 5 modular custom UI specs in `docs/design/`:
  - [x] [BRAND_AND_THEME.md](../design/BRAND_AND_THEME.md) (Official SVG logos, `src/lib/themes.ts`, typography & icons)
  - [x] [BASE_ELEMENTS.md](../design/BASE_ELEMENTS.md) (`<button>`, `<input>`, `<textarea>`, custom `Dropdown` with `0 <select>`)
  - [x] [LAYOUT_AND_NAV.md](../design/LAYOUT_AND_NAV.md) (Global `layout.tsx` Sidebar, Hamburger Menu, `usePathname` active status)
  - [x] [FEATURE_VIEWS.md](../design/FEATURE_VIEWS.md) (4 tool panels, Multi-Tab Session Strip & Quick Presets Bar)
  - [x] [ONBOARDING_AND_STATES.md](../design/ONBOARDING_AND_STATES.md) (`/` Intro simulated tutorial animation, Empty State & `loading.tsx`)

---

## Step 1: Project Setup, Global Shell, Caching & `/api/schema` (Foundation)

- [x] Initialize Next.js (`--src-dir`, App Router, TypeScript, pure Tailwind CSS) + `.gitignore` (`.vs/`, `.env*`) + `.env.example` per [AUTH_DB_AND_ENV.md](../architecture/AUTH_DB_AND_ENV.md)
- [x] Scaffold `src/` folders (`context/`, `components/`, `hooks/`, `server/`, `lib/`, `utils/`, `types/`) per [SYSTEM_DESIGN.md](../architecture/SYSTEM_DESIGN.md) & copy official SVGs to `public/` and `src/app/icon.svg`
- [x] Install core packages (`pg`, `@types/pg`, `swr`, `@faker-js/faker`, `lucide-react`) per [TECH_STACK.md](../architecture/TECH_STACK.md)
- [x] Build `ConnectionContext` ([BRAND_AND_THEME.md](../design/BRAND_AND_THEME.md); `src/lib/themes.ts` & `ThemeContext.tsx` done) and base UI primitives ([BASE_ELEMENTS.md](../design/BASE_ELEMENTS.md))
- [x] Build responsive layout & navigation per [LAYOUT_AND_NAV.md](../design/LAYOUT_AND_NAV.md):
  - [x] `src/hooks/ui/useViewport.ts` (`useSyncExternalStore` + `matchMedia` for breakpoint & `canHover` detection)
  - [x] Global `<AppShell>` (`navConfig.ts`, `DesktopSidebar.tsx`, `MobileNav.tsx`, `AppShell.tsx`) mounted in `src/app/layout.tsx`
  - [x] `/settings` page (theme preview cards, safety & cache controls) & `loading.tsx` skeletons
- [x] Build reusable SVG icon components (`DataVaneLogo.tsx`, `DbBrandIcon.tsx` for Supabase / Neon / PostgreSQL / MySQL) to replace `<img>` / `<Image>`
- [x] Build frontend utilities (`validate-uri.ts`, `json-formatter.ts`, `date-formatter.ts`) per [FRONTEND_AND_CACHE.md](../architecture/FRONTEND_AND_CACHE.md)
- [x] Wire `validateUri` and `Connect` button into `TopWorkspaceStrip` with floating validation popover and `dbTarget` prop
- [x] Eliminate SSR theme flash on page load (note: reading `cookies()` in `layout.tsx` switches pages to dynamic SSR):
  - [x] Add `src/lib/theme-storage.ts` (`THEME_STORAGE_KEY`, `THEME_COOKIE_NAME`, `DEFAULT_APPEARANCE`, `isAppearanceMode`, `resolveAppearance`, `writeThemeCookie` with auto `Secure` flag on HTTPS)
  - [x] Update `ThemeProvider.tsx` to accept `initialAppearance` as `useLocalStorage` default and sync `datavane-theme` cookie on change and initial drift
  - [x] Update `src/app/layout.tsx` (`async` + `await cookies()`) to allowlist-validate `datavane-theme` and pass `initialAppearance` to `ThemeProvider`
- [x] Build `/` Intro page (simulated tutorial animation) & `/workspace/*` Guided Empty State per [ONBOARDING_AND_STATES.md](../design/ONBOARDING_AND_STATES.md):
  - [x] Build `QuickStartBar.tsx` (Hero URI input with `validateUri` & launch to `/workspace/rls`)
  - [x] Build `SimulatedWalkthrough.tsx` (3-step pure Tailwind auto-cycling & clickable walkthrough)
  - [x] Assemble `/` Intro page in `src/app/page.tsx` (Hero, `QuickStartBar`, `SimulatedWalkthrough` & 4-tool overview cards)
  - [x] Build `EmptyWorkspaceState.tsx` & wire `/workspace/{rls,functions,generator,concurrency}/page.tsx` (Guided Empty State + Mock Schema preview)
- [x] Redesign `ConnectionProvider.tsx` & connection security before DB API integration (per [CONNECTION_SECURITY.md](../architecture/CONNECTION_SECURITY.md)):
  - [x] Build server-side AES-256-GCM encryption & URI password masking (`src/server/crypto/encryption.ts`)
  - [x] Build `HttpOnly; SameSite=Strict` Session Cookie helper with 2h server-side TTL (`src/server/db/session-cookie.ts`)
  - [x] Build `pg` client helper with smart SSL, timeouts & `finally` cleanup (`src/server/db/client.ts`)
  - [x] Build `POST /api/connect`, `GET /api/session`, and `POST /api/disconnect` (with sliding-window rate limit on `/api/connect`)
  - [x] Remove raw `connectionUri` from `ConnectionContext` & update `TopWorkspaceStrip` / `QuickStartBar` (local `<input>` state via `useTransientUri`: immediate clear on submit, `pagehide` clear, 3-min inactivity clear; keep `dbTarget`, `status`, `displayLabel`, `sessionKey`, `executionMode`, `errorMessage`)
  - [x] Add HTTP security headers (`next.config.ts`), clear `SWR` cache on disconnect, and sync updated docs (`CONNECTION_SECURITY.md`, `SYSTEM_DESIGN.md`, `FRONTEND_AND_CACHE.md`, `.env.example`, `docs/README.md`)
- [x] Pre-Step-2 Connection & UX Hardening (`restoring` status on `F5`, `X-DataVane-Session-Key` multi-tab mismatch guard, `/api/connect` rate-limit Map pruning + IP header order)
- [ ] Build server-side SQL Safety Guard (`sql-guard.ts` blocking `DROP`/`TRUNCATE`, `transaction.ts` for `Safe`/`Normal` modes & `finally` cleanup)
- [ ] Build `GET /api/schema` + `useSchema.ts` (`SWR` cache with `revalidateOnFocus: false`, keyed by `sessionKey` & reading URI from `HttpOnly` cookie, plus manual `Refresh Schema` button)

---

## Step 2: RLS Tester & SQL Function Tester (`/workspace/rls` & `/workspace/functions`)

- [ ] Build `POST /api/test/rls` (`SET LOCAL ROLE` + `request.jwt.claims` for `auth.uid()` & optional custom JWT JSON)
- [ ] Build RLS Tester panel with Multi-Tab Session Strip (`useToolTabs.ts`) per [FEATURE_VIEWS.md](../design/FEATURE_VIEWS.md)
- [ ] Build `POST /api/test/function` (parameterized SQL function execution in `Safe` or `Normal` mode)
- [ ] Build SQL Function Tester panel (auto-generated typed inputs, expected output/error check, multi-tab support)
- [ ] Build `usePresets.ts` + `Quick Presets Bar` (`Saved Presets Dropdown`, `Save Preset`, `Re-run` via `localStorage`)

---

## Step 3: Smart Test Data Generator (`/workspace/generator`)

- [ ] Build `fk-sorter.ts` & `faker-mapper.ts` (parent-first order + borrow existing parent IDs for 20+ table schemas)
- [ ] Build `POST /api/generate` (`preview` 5 rows, atomic batch multi-row `insert`, `.sql` export, and **1-Click Undo Batch**)
- [ ] Build Smart Test Data Generator panel & `DataTable` preview per [FEATURE_VIEWS.md](../design/FEATURE_VIEWS.md)

---

## Step 4: Concurrency Tester (`/workspace/concurrency`)

- [ ] Build `POST /api/test/concurrency` (2–50 parallel `pg` connections released simultaneously + optional post-run check query)
- [ ] Build Concurrency Tester panel (multi-tab sessions, worker presets, `10s/30s` timeout protection, summary metric cards)

---

## Step 5: Login / Register, Quotas, Encrypted Sync & Vercel Deployment

- [ ] Set up DataVane's own Supabase project (`profiles` with `role`/`tier`, `saved_connections`, `test_presets`) per [AUTH_DB_AND_ENV.md](../architecture/AUTH_DB_AND_ENV.md)
- [ ] Build Guest quota (`guest-quota.ts` `HttpOnly` signed cookie: 15 runs/24h & max 10 workers) & production SSRF guard (block loopback/private IPs in `client.ts` when `NODE_ENV === "production"`)
- [ ] Build `/login` & `/register` pages and `SWR` cloud sync for saved connections & test presets
- [ ] Optimize `loading.tsx` with route-specific skeletons (and a shared `<Skeleton />` primitive) to match each page's actual layout
- [ ] Deploy MVP to Vercel and verify end-to-end

---

## Post-MVP Backlog (`v1.1+` — Do Not Build in MVP)

- [ ] `CHANGELOG.md` tracking & detailed `plus` / `pro` / `vip` tier quota management
- [ ] Exportable JSON test suites & latency distribution chart (with debounced sidebar-safe resize)
