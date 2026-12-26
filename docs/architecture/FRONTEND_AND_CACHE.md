# DataVane — Frontend State, SWR Caching & Utilities

- **Created Date:** 2026-12-20
- **Last Edit Date:** 2026-12-26

This document defines DataVane's client-side global state (`React Context`), `SWR` caching rules, App Router navigation (`useRouter` / `usePathname`), and frontend utility guards.

---

## 1. Global React Context Providers (`src/context/`)

Mounted inside `src/app/layout.tsx` so state persists across `/`, `/workspace/*`, and `/(auth)/*` without re-initializing on page switches:

1. **`ThemeContext.ts` + `ThemeProvider.tsx` (`hooks/context/useTheme.ts`):**
   - Provider `.tsx` exports **only** the `ThemeProvider` component (keeping `createContext` in `.ts` and `useTheme` in `src/hooks/context/`) so Next.js Fast Refresh never triggers a full page reload.
   - Powered by `hooks/storage/useLocalStorage.ts` (`useSyncExternalStore`) to sync `AppearanceMode` (`"datavane" | "light" | "dark"`) across browser tabs, paired with `src/lib/theme-storage.ts` (`datavane-theme` cookie) and `await cookies()` in `src/app/layout.tsx` to prevent SSR theme flash on first paint.
2. **`ConnectionContext.ts` + `ConnectionProvider.tsx` (`hooks/context/useConnection.ts`):**
   - **Never stores raw `connectionUri` in Context** (see [MISTAKES_LOG.md](../tracking/MISTAKES_LOG.md) M-001 and [CONNECTION_SECURITY.md](./CONNECTION_SECURITY.md)). Holds only non-sensitive metadata: `dbTarget`, `status` (`"restoring" | "disconnected" | "connecting" | "connected" | "error"`), sanitized `displayLabel`, random `sessionKey`, `executionMode` (`"safe" | "normal"`), and `errorMessage`.
   - **Transient Inputs (`useTransientUri.ts`):** Unsubmitted URI strings live in local `<input type="password">` state only and auto-clear immediately on submit, on `pagehide`, and after 3 minutes of inactivity.
   - **Connection Lifecycle:** `connect(uri)` posts to `/api/connect` (issuing an AES-256-GCM encrypted `HttpOnly` session cookie with 2h TTL). On mount / page refresh (`F5`), `ConnectionProvider` calls `GET /api/session` (with `AbortController` cleanup) to restore `displayLabel` and `sessionKey`. `disconnect()` calls `POST /api/disconnect`, resets `executionMode` to `"safe"`, and clears SWR `schema:*` cache.

---

## 2. Caching Strategy (`SWR` vs `no-store`)

1. **Cache Schema Metadata with `SWR` (`useSchema.ts`):**
   - Uses `swr` keyed by `schema:${sessionKey}` (non-sensitive random session ID; in-memory cache only, cleared on `disconnect()`) with:
     - `revalidateOnFocus: false` and `revalidateOnReconnect: false` (prevents spamming the user's Supabase DB every time they alt-tab back from VS Code!).
   - Switching between `/workspace/rls`, `/workspace/functions`, `/workspace/generator`, and `/workspace/concurrency` reads from the `SWR` cache in **`0ms`** with zero extra network calls.
   - Clicking **`Refresh Schema`** calls `mutate()` to fetch fresh tables, roles, and functions on demand.
   - *(Step 5: `SWR` also caches the logged-in user's `saved_connections` and `test_presets` lists.)*
2. **Never Cache Test Executions (`cache: "no-store"`):**
   - All `POST` calls to `/api/test/*` and `/api/generate` MUST pass `cache: "no-store"` so every test run reflects live database behavior immediately after a user edits an RLS policy or SQL function.

---

## 3. App Router Navigation (`usePathname` & `useRouter`)

- **Dedicated Routes:**
  - `/` — Introduction & Interactive Simulated Tutorial page
  - `/workspace/rls` — RLS Policy Tester
  - `/workspace/functions` — SQL Function Tester
  - `/workspace/generator` — Smart Test Data Generator
  - `/workspace/concurrency` — Concurrency Tester
  - `/settings` — Spacious Appearance selector (`DataVane` / `Light` / `Dark`) & cache/preset management
  - `/login` & `/register` — Step 5 User Auth
- **Active Nav Bar Status (`usePathname`):**
  - Sidebar and Mobile Hamburger items compare `usePathname()` against each item's `href` to highlight the current route (brand gradient left accent bar + active badge + bold text) so users always know which page they are on.
- **Multi-Tab Tool Sessions (`useToolTabs.ts` — Like Supabase SQL Editor Tabs):**
  - Inside `/workspace/rls`, `/workspace/functions`, and `/workspace/concurrency`, users can open multiple lightweight tabs (e.g., `[SELECT · anon]`, `[DELETE · user_2]`, `[+ New Tab]`, up to 8 open tabs per tool stored in `localStorage`).
  - **Security Rule (M-001):** Custom JWT payloads or any secret-bearing inputs MUST remain in React memory only and be stripped before persisting tab state or presets to `localStorage`.
  - Switching tabs swaps form inputs and the last on-screen result in `0ms` without overwriting work or hitting the database.
- **Render Efficiency (`useMemo` & `useCallback` Rule):**
  - Always wrap Context `value` objects and action handlers in `useMemo` / `useCallback` so consumers do not re-render unnecessarily.
  - Always wrap heavy schema computations (filtering 20+ tables/columns, FK sorting, building `Dropdown` option arrays) in `useMemo`.
- **Programmatic Transitions (`useRouter`):**
  - After connecting a valid URI on `/` (or clicking "Launch Workspace"), `router.push("/workspace/rls")` transitions smoothly into the testing cockpit.

---

## 4. Frontend Guardrails & Utility Helpers (`src/utils/`)

| File                    | Responsibility                                                                                                                                                                                                                            |
| :---------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`validate-uri.ts`**   | Pre-checks pasted URIs before hitting the server: warns immediately if the user pasted an `https://` Supabase API URL instead of `postgresql://`, or pasted an IPv6 direct host (`db.xxx.supabase.co`) instead of `.pooler.supabase.com`. |
| **`json-formatter.ts`** | Validates and pretty-prints (`JSON.stringify(val, null, 2)`) JSON inputs in `Textarea` (RLS payloads, custom JWTs, function args) and formats JSONB outputs.                                                                              |
| **`date-formatter.ts`** | Formats ISO timestamps (`2026-12-20 16:05:12`), relative preset times (`"2m ago"`), and execution latencies (`"14 ms"` / `"1.24 s"`).                                                                                                     |
| **`fk-sorter.ts`**      | Topological sort helper ordering parent tables before child tables for display and batch generation.                                                                                                                                      |
| **`faker-mapper.ts`**   | Maps Postgres column names & types (`uuid`, `int4`, `timestamptz`, `text`) to default `@faker-js/faker` rules.                                                                                                                            |

**Request Protection (`useTestRunner.ts`):**
- **`10s` `AbortController` Timeout:** Cancels hung requests cleanly after 10 seconds (30 seconds for 50-worker concurrency runs) with a clear timeout message.
- **Double-Click Lock (`isRunning`):** Disables the Run `<button>` while a request is in flight so users cannot accidentally trigger duplicate database runs.
