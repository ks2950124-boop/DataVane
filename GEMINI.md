# DataVane — Workspace Agent Rules (`GEMINI.md`)

- **Created Date:** 2026-12-19
- **Last Edit Date:** 2026-12-26

This file gives every AI session immediate context about **DataVane**, our communication style, and our strict engineering rules.

---

## 1. Communication, Pace & Language Rules

- **Chat with User:** Reply in **Traditional Chinese (繁體中文)**. Explain technical or database concepts in plain, easy-to-understand words with simple examples instead of dense jargon.
- **Project Docs & Code:** Keep all files inside `docs/`, code comments, commit messages, and UI text in **Simple, Clear English**.
- **Step-by-Step "Understand First" Pace:** Do **not** dump many code files at once or jump ahead unprompted. Write one focused module at a time (~30–60 lines per file), keep readability high, and pause so the user can read, ask questions, and confirm before moving to the next file.

---

## 2. Documentation Entry Point (Single Source of Truth)

- Do **not** hardcode individual doc lists here. [`docs/README.md`](./docs/README.md) is the **only** master index for all project documentation.
- At the start of a new task or session, read [`docs/README.md`](./docs/README.md), `docs/tracking/MISTAKES_LOG.md` (never repeat a logged mistake), and check `docs/tracking/TASK.md` to see what is finished and what is next, then open only the specific doc(s) relevant to your current task.
- **Living Docs & Task Rule:** Whenever you finish a task item, check it off (`[x]`) in `docs/tracking/TASK.md`. Whenever you add a new doc or change scope, APIs, or architecture, keep files concise (< ~100 lines; split into modular files rather than bloating one doc), bump `Last Edit Date`, and keep [`docs/README.md`](./docs/README.md) (the single home of `Project Version`) up to date.

---

## 3. Core MVP Scope (`v1.0.0` — Zero Bloat, Zero Premature Optimization)

DataVane is a lightweight, cloud-hosted **PostgreSQL & Supabase** testing workspace solving four pain points:

1. **Smart Test Data Generator:** Foreign-key-ordered fake data generation (`@faker-js/faker`), 5-row preview, and easy cleanup.
2. **RLS Tester:** Dynamic role switching (`anon`, `authenticated`, `service_role`, or custom Postgres roles) + `auth.users` selection (`auth.uid()` works automatically with table-based roles like `profiles.role`) + optional custom JWT fields.
3. **SQL Function Tester:** Auto-detected function inputs, expected output/error checks.
4. **Concurrency Tester:** **2–50 simultaneous requests** released together to detect race conditions.

**Phasing & Storage Rules:**
- **Instant Use First, Auth Last:** Steps 1–4 require **no user login** and **no DataVane backend database** (use session-only Connection Strings + browser `localStorage` for saved test input presets). **Login/Register + AES-256 encrypted cloud sync** is Step 5 (the final step of MVP).
- **No Bloated History Logs:** Do **not** store past test execution logs/records in the database—display test results live on screen only.

---

## 4. Strict Technical & Safety Guardrails

1. **Stack Only:**
   - **Next.js (App Router) + TypeScript** with built-in **Node.js API Routes** (`app/api/*`).
   - **100% Pure Tailwind CSS (`0%` Custom CSS)** (+ `lucide-react` icons) for a **unique custom UI**. Store multi-theme and mode styles as complete Tailwind utility class strings in `src/lib/themes.ts` (`Record<..., Style>`)—do **not** write custom CSS variables (`--*`) or raw CSS rules, **NEVER** use native HTML `<select>` / `<option>` (always use custom `<button>`-based `Dropdown` lists), and **NEVER** install pre-made component libraries (`shadcn/ui`, Radix UI, MUI, Chakra, DaisyUI).
   - **React Performance & Architecture:** Use `useSyncExternalStore` for browser APIs (`localStorage`, `sessionStorage`, `matchMedia`), keep `.tsx` files exporting only React Components for Next.js Fast Refresh (keep `createContext` in `.ts` and hooks under `src/hooks/{storage,context,ui,data}/`), use `useMemo` and `useCallback` for Context values/handlers/20+ table derivations, and prefer TypeScript generics (`<T>`) over `any`.
   - **`pg` (`node-postgres`)** for dynamic connections to user databases (do NOT use Prisma/Drizzle for target user databases).
2. **Database Execution Safety:**
   - **Next.js 16 + `cacheComponents: true`:** All API routes run on the Node.js runtime by default — do **NOT** export `runtime = "nodejs"` (it throws a build error under `cacheComponents`; see `MISTAKES_LOG.md` M-002).
   - Support **`Safe Mode` (Default — `BEGIN ... ROLLBACK`)** and **`Normal Mode` (`COMMIT` / keep changes)**.
   - **Hard Block:** Reject destructive SQL statements (**`DROP`**, **`TRUNCATE`**) on the server in **all** modes.
   - **No Connection Leaks:** Always close `pg` clients/pools inside a `finally` block right after each request finishes.
