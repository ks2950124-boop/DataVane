# DataVane — Intro Page, Interactive Empty State & Loading UI

- **Created Date:** 2026-12-20
- **Last Edit Date:** 2026-12-20

This document defines the `/` Introduction page, the frontend-simulated onboarding animation for unconnected users, Next.js `loading.tsx` skeletons, and error feedback states.

---

## 1. Introduction Page (`/`) & Simulated Interactive Walkthrough

When a first-time visitor opens `/`, DataVane shows a clean, developer-focused introduction instead of an empty form:

1. **Compact Hero & Quick-Start Action:**
   - Headline explaining DataVane's 4 Supabase/Postgres testing superpowers (`Safe Rollback` by default).
   - Direct **Paste Connection String & Launch** bar (validates URI via `validate-uri.ts` and navigates via `router.push("/workspace/rls")`) + **"Explore Workspace First"** `<button>`.
2. **Frontend-Simulated Interactive Guide (100% Pure Tailwind + React State, 0 Backend Calls):**
   - An interactive step-by-step animated mockup card built entirely with frontend TSX & Tailwind transitions (`transition-all duration-300`) that teaches new users what to click:
     - **Simulated Step 1 ("Copy Pooler URI"):** Highlights a mock Supabase `Connect -> Session Pooler (port 5432)` box showing which URI to copy.
     - **Simulated Step 2 ("Pick Role & Safe Mode"):** Animates toggling `Safe Mode (Auto-Rollback)` and selecting `authenticated -> user_2222`.
     - **Simulated Step 3 ("Run & Catch Silent Bugs"):** Simulates a `14 ms` run badge revealing `PASS · Blocked (0 rows affected) · Rolled Back`.
   - Users can either let the steps auto-cycle or click Step `1 / 2 / 3` pills manually.

---

## 2. Unconnected Empty State Inside `/workspace/*`

If a user navigates directly to `/workspace/rls` (or any tool route) before connecting a database:

- The Top Connection Strip pulses subtly on the URI `<input>` to draw attention.
- Below it, instead of broken dropdowns or blank white space, a **Guided Empty State Card** renders:
  - Compact 3-step visual checklist (*1. Open Supabase Connect -> 2. Choose Session Pooler -> 3. Paste URI above*).
  - Optional **"Preview UI with Mock Schema"** `<button>` that loads a read-only sample schema (`users`, `profiles`, `meals`) in frontend memory so visitors can explore the UI controls before pasting their own URI.

---

## 3. Loading & Execution Progress States

1. **Route Transition Skeleton (`src/app/loading.tsx` & `src/app/workspace/loading.tsx`):**
   - Uses pure Tailwind `animate-pulse` skeleton blocks matching the active theme (`theme.cardBg` + `theme.borderColor`) so route transitions never flash a blank screen.
2. **Schema Connection Loading:**
   - While `/api/schema` is reading tables, roles, and functions, the Connect `<button>` shows a spinning `Loader2` icon (`animate-spin`) and `"Reading Schema..."`, locking duplicate clicks.
3. **Active Test Execution Feedback (`isRunning`):**
   - The Right Result Console displays a live status banner (e.g., *"Running in Safe Mode (Auto-Rollback)..."* or *"Firing 25 simultaneous connections..."*) while keeping the previous result dimmed underneath for easy comparison.

---

## 4. Actionable Error Callouts

Errors never show raw stack dumps. Failed connections or blocked commands render structured rose-tinted callout cards:
- **URI Format Mistake:** Explains whether an `https://` URL or IPv6 direct host was detected and how to switch to Session Pooler.
- **Safety Guard Block:** Clearly badges `SAFETY BLOCK` when `DROP` or `TRUNCATE` is rejected.
- **Timeout (`10s`):** Suggests checking database password, paused Supabase project status, or pooler port.
