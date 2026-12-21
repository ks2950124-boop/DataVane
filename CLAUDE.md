# DataVane — Workspace Agent Rules (`CLAUDE.md`)

- **Created Date:** 2026-12-21
- **Last Edit Date:** 2026-12-21

This file gives Claude (and any Claude-powered coding session) immediate context about **DataVane**, our collaboration pace, and our strict engineering rules.

---

## 1. Communication, Pace & Language Rules (CRITICAL)

- **Chat with User:** Always reply in **Traditional Chinese (繁體中文)**. Explain technical, React, TypeScript, or database concepts in plain, easy-to-understand words with simple examples instead of dense jargon.
- **Project Docs & Code:** Keep all files inside `docs/`, code comments, commit messages, and UI text in **Simple, Clear English**.
- **Step-by-Step "Understand First" Pace:** Do **NOT** dump many code files at once or jump ahead to the next feature unprompted. Write one focused module/unit at a time (~30–60 lines per file), keep readability high, and pause so the user can read, ask questions, update their personal notes (`z_personal/note.md`), and confirm before moving to the next file.

---

## 2. Documentation Entry Point (Single Source of Truth)

- Do **not** hardcode individual doc lists here. [`docs/README.md`](./docs/README.md) is the **only** master index (and single home of `Project Version`).
- At the start of a new task or session, read [`docs/README.md`](./docs/README.md) and [`docs/tracking/TASK.md`](./docs/tracking/TASK.md) to see what is finished (`[x]`), in progress (`[-]`), and next (`[ ]`), then open only the specific doc(s) relevant to your current task.
- **Living Docs & Task Rule:** Check off completed items in `docs/tracking/TASK.md`. Keep individual `.md` files concise (< ~100 lines; split into modular files rather than bloating one doc), bump `Last Edit Date` on edits, and keep [`docs/README.md`](./docs/README.md) synced.

---

## 3. Core MVP Scope (Zero Bloat, Zero Premature Optimization)

DataVane is a lightweight, cloud-hosted **PostgreSQL & Supabase** testing workspace solving four pain points:

1. **Smart Test Data Generator:** Foreign-key-ordered fake data generation (`@faker-js/faker`), batch multi-row `INSERT` + borrow existing parent IDs (safe for 20+ tables), 5-row preview, and 1-click batch undo.
2. **RLS Tester:** Dynamic role switching (`anon`, `authenticated`, `service_role`, custom Postgres roles) + `auth.users` selection (`auth.uid()`) + optional custom JWT fields.
3. **SQL Function Tester:** Auto-detected function inputs (`pg_proc`), expected output/error checks.
4. **Concurrency Tester:** **2–50 simultaneous requests** released together to detect race conditions.

**Phasing & Storage Rules:**
- **Instant Use First, Auth Last:** Steps 1–4 require **no user login** and **no DataVane backend database** (`sessionStorage` for Connection Strings, `localStorage` for test presets & multi-tab sessions). **Login/Register + 3-table Supabase schema + AES-256 sync + `HttpOnly` signed-cookie Guest quota** is Step 5.
- **No Bloated History Logs:** Never store past test execution logs/records in the database—display test results live on screen only.

---

## 4. Strict Technical & Safety Guardrails

1. **Frontend & React Rules:**
   - **Next.js 16 (App Router, `src/` layout) + TypeScript + `SWR`** with built-in **Node.js API Routes** (`src/app/api/*`).
   - **100% Pure Tailwind CSS (`0%` Custom CSS)** (+ `lucide-react` icons). Store multi-theme (`datavane` / `light` / `dark`) and mode (`safe` / `normal`) styles as complete Tailwind utility strings in `src/lib/themes.ts` (`Record<..., Style>`). Never write custom CSS variables (`--*`), **NEVER** use native HTML `<select>` / `<option>` (always use custom `<button>`-based `Dropdown` lists), and **NEVER** install pre-made UI component libraries (`shadcn/ui`, Radix, MUI, Chakra, DaisyUI).
   - **SSR-Safe External Stores:** Use `useSyncExternalStore` (see `src/hooks/storage/useLocalStorage.ts`) instead of `useEffect + setState` when syncing browser APIs (`localStorage`, `sessionStorage`, `matchMedia`).
   - **Fast Refresh Boundary Rule:** `.tsx` component/provider files (e.g., `ThemeProvider.tsx`) must export **only** React Components. Keep `createContext` in `.ts` files (`src/context/*.ts`) and hooks in categorized `src/hooks/{storage,context,ui,data}/` subfolders.
   - **React Performance:** Use `useMemo` and `useCallback` for Context values, handlers, and 20+ table/FK derivations; use strong TypeScript generics (`<T>`) instead of `any`.
2. **Backend & Database Execution Safety:**
   - Every DB API route MUST set `export const runtime = "nodejs";` and use `pg` (`node-postgres`).
   - Support **`Safe Mode` (Default — `BEGIN ... ROLLBACK`)** and **`Normal Mode` (`COMMIT` / keep changes)**.
   - **Hard Block:** Reject destructive SQL statements (**`DROP`**, **`TRUNCATE`**) on the server in **all** modes.
   - **No Connection Leaks:** Always close `pg` clients/pools inside a `finally` block right after each request finishes.
