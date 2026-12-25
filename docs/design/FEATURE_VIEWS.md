# DataVane — Feature Views & Workspace Panels (`src/components/features/`)

- **Created Date:** 2026-12-20
- **Last Edit Date:** 2026-12-25

This document defines the screen structure inside `/workspace/*` for the Top Connection Strip, the 4 Core Testing Tools, and the Live Result Panel.

---

## 1. Shared Top Connection & Mode Strip

Displayed at the top of `/workspace/*` above whichever testing tool is active:

1. **Connection String Bar, Connected Summary & `Disconnect` / `Refresh Schema` Actions:**
   - Responsive across desktop (`sticky top-0`) and tablet/mobile (`sticky top-14` below `MobileNav`).
   - **Disconnected state:** Masked `<input type="password" autoComplete="off" spellCheck={false}>` (`mono` style, validated by `validate-uri.ts`) with **`Connect`** `<button>` and helper hint reminding users to paste their **Supabase Session Pooler URI (`port 5432`)** for IPv4 cloud compatibility.
   - **Connected state:** Collapses into a compact status bar displaying a green dot + sanitized `host:port/db` label (never exposing the password), a manual **`Disconnect`** `<button>` (clears connection state, resets to `Safe Mode`, and clears `SWR` schema cache), and **`Refresh Schema`** `<button>` (triggers `SWR` `mutate()` whenever the user adds tables or functions in Supabase).
   - **Lifecycle:** In-app route changes keep the connection alive (`ConnectionProvider` lives in `layout.tsx`), while leaving or reloading the website triggers automatic disconnect (`pagehide`).
2. **Global Execution Mode Switch (`Safe Mode` vs `Normal Mode`):**
   - Prominent segmented `<button>` toggle right beside the Connection Bar:
     - **`Safe Mode` (Default):** Emerald-Teal gradient pill (`SAFE · AUTO-ROLLBACK`).
     - **`Normal Mode`:** Amber-Orange warning gradient pill (`NORMAL · KEEP CHANGES`).
   - Switching modes updates the Run `<button>` color across all tools immediately so users never commit changes by accident.

---

## 2. Responsive Workspace Split Grid

All 4 testing tools share one predictable two-zone layout inside `<main className="flex-1 min-w-0 overflow-x-hidden">`:

- **Desktop (`lg:` `>= 1024px`):** Side-by-side 2-column grid (`grid-cols-1 lg:grid-cols-12 gap-4`) — **Left 5–6 cols:** Test Input Configuration; **Right 6–7 cols:** Live Result Console.
- **Tablet & Mobile (`< 1024px`):** Clean single-column stack — **Top:** Test Input Configuration; **Bottom:** Live Result Console.

---

## 3. The 4 Core Feature Panels

### 3.1 RLS (Row-Level Security) Tester (`features/rls-tester/`)
- **Inputs:**
  - **Simulated Role `Dropdown`** (`0 <select>`): Lists `anon`, `authenticated`, `service_role`, plus any custom Postgres roles read from `/api/schema`.
  - **Simulated User `Dropdown`:** Picks an existing user from `auth.users` (automatically sets `auth.uid()`, supporting table-based roles like `profiles.role = 'admin'`). Disabled when role is `anon`.
  - **Advanced Optional Toggle:** Expands a `Textarea` (`spellCheck={false}`) for custom JWT JSON fields.
  - **Target Table `Dropdown` & Action Pills:** `<button>` pills for `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
  - **Filter / Payload `Textarea`:** Optional `WHERE` filter JSON (and row payload JSON for `INSERT`/`UPDATE`).
  - **Expected Outcome Switch:** `Expect Allow` vs `Expect Block`.
- **Result View:**
  - Large **`PASS`** or **`FAIL`** badge + execution latency (`ms`) + rollback status badge.
  - **Affected Row Count Callout:** Highlights `0 rows affected` clearly to expose silent Postgres RLS blocks.
  - Returned rows preview rendered in `DataTable`.

---

### 3.2 SQL Function Tester (`features/function-tester/`)
- **Inputs:**
  - **Function `Dropdown`:** Lists discovered `public` SQL functions with return types.
  - **Auto-Generated Argument Fields:** Renders typed `Input` or JSON `Textarea` boxes matching each parameter of the chosen function.
  - **Assertion Check (Optional):** Expected return value or *"Expect Function to Throw Error"* toggle (for testing validation errors).
- **Result View:**
  - **`PASS` / `FAIL`** badge + latency (`ms`) + `ROLLED BACK` / `COMMITTED` badge.
  - Formatted return output (JSON / scalar / table rows) or Postgres error code & message.

---

### 3.3 Smart Test Data Generator (`features/data-generator/`)
- **Inputs:**
  - **Table Selection & FK Order List:** Checkbox list of tables (supports 20+ tables). Automatically displays the parent-first Foreign Key insert order (or borrows existing parent IDs when generating only a child table).
  - **Row Count `Input`** per table + expandable **Column Rule `Dropdown`s** (auto-mapped to `@faker-js/faker` types like UUID, Email, Name, Number Range, Enum).
  - **Action Bar:** **`Preview 5 Rows`** `<button>` (no DB write), **`Insert Data`** `<button>`, **`Export .sql`** `<button>`, and **`1-Click Undo Last Batch`** danger `<button>`.
- **Result View:**
  - Sample 5-row `DataTable` preview per selected table, or batch insert confirmation showing inserted row counts ready for 1-click undo.

---

### 3.4 Concurrency Tester (`features/concurrency-tester/`)
- **Inputs:**
  - **Target Query / Function `Textarea`:** SQL call to fire simultaneously (e.g., `SELECT redeem_coupon('PROMO10');`).
  - **Concurrent Workers Control:** Quick `<button>` presets (`5`, `10`, `25`, `50`) + number `Input` (`2–10` cap for Guests, `2–50` for Logged-In users).
  - **Post-Run Check Query `Textarea` (Optional):** Verification query after all workers finish (e.g., `SELECT stock FROM items WHERE id = 1` -> check `stock >= 0`). Requires **`Normal Mode`** to verify final committed state (in **`Safe Mode`**, every worker rolls back, so it detects deadlocks, lock timeouts, and constraint errors without modifying data).
- **Result View:**
  - **Summary Metric Cards:** `Total Workers`, `Succeeded`, `Failed / Locked`, and `Min / Avg / Max Latency (ms)`.
  - Grouped error messages (e.g., constraint violations or lock errors) + Post-Run Check Query **`PASS` / `FAIL`** result.
  - *(Future-proofed for optional latency bar chart using debounced width container so sidebar toggles never lag.)*

---

## 4. Multi-Tab Strip & Quick Presets Bar (`localStorage` & Step 5 Sync)

At the top of each feature panel's Input section sits a **Multi-Tab Strip** (just like Supabase SQL Editor tabs) paired with the **Quick Presets Bar**:

0. **`Multi-Tab Session Strip` (`[Tab 1] [Tab 2] [+]`):** Lets users keep multiple drafts open at once inside the same tool (e.g., one tab testing `SELECT` and another tab testing `DELETE`) and click between them in `0ms` without losing inputs or results.
1. **`Saved Presets Dropdown` (`0 <select>`):** Custom `<button>` dropdown listing all saved presets for the active tool (filtered by current `tool_type`). Clicking an item loads it into the active tab; each list row also has a small delete (`Trash2`) `<button>` to remove unwanted presets.
2. **`Save Preset` `<button>`:** Prompts for a short preset name (e.g., `"Admin can delete meal"`) and saves the current form inputs into `localStorage` (and syncs to `test_presets` in Step 5 if logged in). **Security Rule (M-001):** Custom JWT payloads or any secret-bearing inputs MUST stay in React memory only and be stripped before persisting tab state or presets to `localStorage`.
3. **`Re-run` `<button>`:** Executes the loaded preset against the target database in 1 click—with **zero** historical run log clutter stored in DataVane's database.
