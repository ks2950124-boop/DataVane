# DataVane — Base UI Elements (`src/components/ui/`)

- **Created Date:** 2026-12-19
- **Last Edit Date:** 2026-12-24

This document defines DataVane's custom UI primitives built with **100% Tailwind CSS (`0%` raw CSS, `0` component libraries, and `0` native `<select>` tags)**.

---

## 1. Core Styling & Reset Rules

1. **Strip Browser Default Styles via Tailwind Only:**
   - Every interactive input, textarea, and button removes ugly browser/OS borders and outlines using Tailwind classes: `appearance-none outline-none focus:outline-none`.
2. **Strict Ban on Native `<select>` / `<option>` (`0 <select>` Rule):**
   - All dropdowns MUST use our custom Dropdown component built from a `trigger <button>` + a floating <div> panel rendering {options.map(option => <button ... />)}.
3. **Consistent Geometry:**
   - Standard controls use crisp rounded-lg (8px) corners with 1px structural borders (theme.borderColor).
   - Reuse <Badge> and <Button> only where semantics match (e.g., Soon badge in Dropdown, row count & Flatten JSON toggle in DataTable); keep native <button> for embedded icon controls inside Input and Dropdown.

---

## 2. Custom Primitive Components (`src/components/ui/`)

### 2.1 `Button.tsx` (`<button>`)
- **Base Reset Classes:** `inline-flex items-center justify-center font-medium select-none transition-all duration-150 outline-none focus:outline-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98]`
- **Sizes (size?: "xs" | "sm" | "md", default "md"):**
  - **`xs`:** gap-1 rounded-md px-2 py-0.5 text-[11px] font-mono (compact toolbar toggles like Flatten JSON).
  - **`sm`:** gap-1.5 rounded-lg px-2.5 py-1.5 text-xs.
  - **`md`:** gap-2 rounded-lg px-3.5 py-2 text-sm.
- **Variants (from `src/lib/themes.ts`):**
  - **`primary`:** `${theme.buttonPrimary}` (Brand Blue-Cyan-Teal gradient).
  - **`modeRun`:** `${modeStyle.runButton}` (Emerald-Teal gradient in `Safe Mode`, Amber-Orange gradient in `Normal Mode`).
  - **`secondary`:** `${theme.cardBg} ${theme.textPrimary} border ${theme.borderColor} ${theme.hoverBg}`.
  - **`danger`:** `"bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25"` (e.g., 1-Click Undo batch delete).

---

### 2.2 `Dropdown.tsx` (Custom `<button>` Dropdown — Replaces `<select>`)
Used for **Database Provider (`Supabase` + locked `Soon` options)**, **Role Switcher**, **User (`auth.users`) Picker**, **Table/Function Picker**, and **Appearance Mode**.

- **Generic API:** 
  - `DropdownOption<T extends string = string>` with optional description, icon, locked, and badge. Supports mono, emptyText, disabled, ariaLabel, and align?: "left" | "right" (default "left").
- **Trigger `<button>`:**
  - Selected icon/label + rotating ChevronDown icon (lucide-react). Uses theme.inputBg, theme.textPrimary, theme.borderColor, theme.ringColor, and ARIA listbox attributes.
- **Floating Menu List (`<div>` + mapped `<button>` items):**
  - `absolute z-50 mt-1.5 min-w-full w-max max-w-xs max-h-60 overflow-y-auto rounded-lg border p-1 shadow-xl` with slim custom Tailwind scrollbar and `left-0` / `right-0` based on align.
  - **Active Item:** Highlighted with theme.badgeColor + right Check icon.
  - **Locked Item:** disabled with `opacity-50 cursor-not-allowed`, right <Badge variant="muted"> (opt.badge ?? "Soon"), and Lock icon.
  - **Empty List:** Shows emptyText cleanly instead of an empty box.
  - **Interaction:** Closes on item click, outside `mousedown`, or `Escape`.

---

### 2.3 `Input.tsx` (`<input>`)
Used for Connection Strings (`type="password"` with show/hide eye `<button>`), row counts, concurrency worker count (`2..50`), and function parameters.

- **Base Classes:** `w-full appearance-none outline-none focus:outline-none rounded-lg px-3 py-2 text-sm border transition disabled:opacity-45 disabled:cursor-not-allowed ${theme.inputBg} ${theme.textPrimary} ${theme.borderColor} ${theme.ringColor} placeholder:opacity-50`
- **Monospace Option (`mono` prop):** Adds `font-mono text-xs` automatically for Connection Strings, UUIDs, numbers, and filter conditions.
- **Custom Number Steppers (type="number"):** Hides ugly native dark-mode spinners via [appearance:textfield] + [&::-webkit-inner-spin-button]:appearance-none + [&::-webkit-outer-spin-button]:appearance-none, replaced with theme-matched ChevronUp / ChevronDown buttons (syncing React onChange via the native value setter + input event).
---

### 2.4 `Textarea.tsx` (`<textarea>`)
Critical for writing SQL queries (Concurrency Tester / post-run Check Query), JSON payloads (RLS `INSERT` / `UPDATE`), and custom JWT claims.

- **Mandatory Attributes:** `spellCheck={false}`, `autoCorrect="off"`, `autoCapitalize="off"`.
- **Base Classes:** `w-full min-h-[110px] resize-y appearance-none outline-none focus:outline-none rounded-lg p-3 font-mono text-xs leading-relaxed border transition` with default scrollbar hidden via `[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden`
- **Developer UX Detail:** indentWithTab (default true) inserts 2 spaces on Tab instead of jumping focus away.

---

### 2.5 `Badge.tsx` & `DataTable.tsx`
- **`Badge.tsx`:** Compact status pills (`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-mono font-medium border`) for `SAFE · ROLLBACK`, `NORMAL · COMMIT`, `PASS`, `FAIL`, `Soon`, and execution time (`18 ms`).
  - Variants: `neutral` (theme.badgeColor), `muted` (theme.inputBg + theme.textMuted, e.g., Soon, 18 ms), `safe` / `pass` (emerald), `normal` (amber), `fail` (rose).
  - Automatically switches to darker -700/-800 text with light tinted backgrounds when appearance === "light".
- **`DataTable.tsx`:** Lightweight horizontal-scroll wrapper (overflow-x-auto with thin scrollbar) for 5-row previews and returned SQL rows in font-mono text-xs tabular-nums.
  - Toolbar: Optional title + <Badge variant="muted"> row count, plus <Button size="xs"> Flatten JSON toggle when any row contains a nested plain object (flattens to dot-notation columns like meta.role; excludes Array and Date).
  - Cell Formatting: null/undefined renders as italic muted NULL, "" renders as muted "", raw objects/arrays serialize via JSON.stringify. Auto-derives columns from rows when columns is omitted.
