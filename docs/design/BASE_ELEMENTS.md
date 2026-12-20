# DataVane — Base UI Elements (`src/components/ui/`)

- **Created Date:** 2026-12-19
- **Last Edit Date:** 2026-12-20

This document defines DataVane's custom UI primitives built with **100% Tailwind CSS (`0%` raw CSS, `0` component libraries, and `0` native `<select>` tags)**.

---

## 1. Core Styling & Reset Rules

1. **Strip Browser Default Styles via Tailwind Only:**
   - Every interactive input, textarea, and button removes ugly browser/OS borders and outlines using Tailwind classes: `appearance-none outline-none focus:outline-none`.
2. **Strict Ban on Native `<select>` / `<option>` (`0 <select>` Rule):**
   - Native HTML `<select>` menus render ugly OS-controlled popup boxes that cannot display gradients, icons, or custom locked badges.
   - All dropdowns MUST use our custom **`Dropdown`** component built from a trigger `<button>` + a floating `<div>` panel rendering `{options.map(option => <button ... />)}`.
3. **Consistent Geometry:**
   - Buttons, inputs, dropdown triggers, and textareas use crisp `rounded-lg` (`8px`) corners with `border` (`1px`) from the active `ThemeStyle` (`theme.borderColor`).

---

## 2. Custom Primitive Components (`src/components/ui/`)

### 2.1 `Button.tsx` (`<button>`)
- **Base Reset Classes:** `inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium select-none transition-all duration-150 outline-none focus:outline-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98]`
- **Variants (from `src/lib/themes.ts`):**
  - **`primary`:** `${theme.buttonPrimary}` (Brand Blue-Cyan-Teal gradient).
  - **`modeRun`:** `${modeStyle.runButton}` (Emerald-Teal gradient in `Safe Mode`, Amber-Orange gradient in `Normal Mode`).
  - **`secondary`:** `${theme.cardBg} ${theme.textPrimary} border ${theme.borderColor} ${theme.hoverBg}`.
  - **`danger`:** `"bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25"` (e.g., 1-Click Undo batch delete).

---

### 2.2 `Dropdown.tsx` (Custom `<button>` Dropdown — Replaces `<select>`)
Used for **Database Provider (`Supabase` + locked `Soon` options)**, **Role Switcher**, **User (`auth.users`) Picker**, **Table/Function Picker**, and **Appearance Mode**.

- **Trigger `<button>`:**
  - Displays selected icon/label + right `ChevronDown` icon (`lucide-react`, rotates `rotate-180` when open).
  - Classes: `w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm border ${theme.inputBg} ${theme.textPrimary} ${theme.borderColor} ${theme.ringColor} transition`
- **Floating Menu List (`<div>` + mapped `<button>` items):**
  - Positioned with `relative` wrapper + `absolute z-50 mt-1.5 w-full rounded-lg border p-1 shadow-xl ${theme.cardBg} ${theme.borderColor}`.
  - Renders `{options.map((opt) => <button type="button" disabled={opt.locked} ... />)}`:
    - **Active / Selected Item:** Highlighted with subtle brand tint + right `Check` icon.
    - **Locked Item (e.g., `Neon`, `PostgreSQL`, `MySQL`):** `disabled` `<button>` with `opacity-50 cursor-not-allowed`, right `Lock` icon, and `"Soon"` badge.
  - **Interaction:** Closes automatically on item click, outside click (`mousedown` listener), or pressing `Escape`.

---

### 2.3 `Input.tsx` (`<input>`)
Used for Connection Strings (`type="password"` with show/hide eye `<button>`), row counts, concurrency worker count (`2..50`), and function parameters.

- **Base Classes:** `w-full appearance-none outline-none focus:outline-none rounded-lg px-3 py-2 text-sm border transition ${theme.inputBg} ${theme.textPrimary} ${theme.borderColor} ${theme.ringColor} placeholder:opacity-50`
- **Monospace Option (`mono` prop):** Adds `font-mono text-xs` automatically for Connection Strings, UUIDs, numbers, and filter conditions.

---

### 2.4 `Textarea.tsx` (`<textarea>`)
Critical for writing SQL queries (Concurrency Tester / post-run Check Query), JSON payloads (RLS `INSERT` / `UPDATE`), and custom JWT claims.

- **Mandatory HTML Attributes for Code/SQL Cleanliness:**
  - `spellCheck={false}`, `autoCorrect="off"`, `autoCapitalize="off"` — prevents ugly red browser spellcheck underlines under SQL keywords, column names, and JSON keys.
- **Base Classes:** `w-full min-h-[110px] resize-y appearance-none outline-none focus:outline-none rounded-lg p-3 font-mono text-xs leading-relaxed border transition ${theme.inputBg} ${theme.textPrimary} ${theme.borderColor} ${theme.ringColor}`
- **Developer UX Detail:** Optional `Tab` key handler inserts 2 spaces instead of jumping focus away while editing SQL or JSON.

---

### 2.5 `Badge.tsx` & `DataTable.tsx`
- **`Badge.tsx`:** Compact status pills (`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-mono font-medium border`) for `SAFE · ROLLBACK`, `NORMAL · COMMIT`, `PASS`, `FAIL`, `Soon`, and execution time (`18 ms`).
- **`DataTable.tsx`:** Lightweight horizontal-scroll wrapper (`overflow-x-auto rounded-lg border ${theme.borderColor}`) for displaying 5-row fake data previews and returned SQL rows in clean `font-mono text-xs` cells (`NULL` values rendered in italic muted text so `NULL` is never confused with an empty string `""`).
