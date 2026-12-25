# DataVane — Brand Identity & Theme System

- **Created Date:** 2026-12-19
- **Last Edit Date:** 2026-12-25

This document defines DataVane's logo assets, **100% Tailwind CSS** TypeScript theme engine (`0%` custom CSS variables), execution mode styles (`Safe` vs `Normal`), typography, and icon rules.

---

## 1. Logo Assets & Brand Rules

Official vector source files live in [`docs/design/assets/`](./assets/) (and are copied to `public/` when initializing Next.js):

- **Web Icon / Favicon (`64x64` viewBox):** [`assets/datavane-icon.svg`](./assets/datavane-icon.svg)
  - Twin swept aerodynamic `V` wings separated by a negative-space curve shooting into a North-East Teal vane arrowhead (`↗`).
  - **Silhouette Rule:** Keep the curved channel between the upper wing and lower `V` arrow transparent so the icon remains recognizable in solid monochrome black or white and at `16x16` browser tab size.
- **Full Wordmark Logo:** [`assets/datavane-logo-full.svg`](./assets/datavane-logo-full.svg)
  - **`Data`** uses the active theme's primary text class (`text-[#132952]` on Light, `text-slate-100` on Dark/DataVane).
  - **`Vane`** uses the brand Tailwind gradient: `bg-linear-to-r from-[#2575FC] via-[#15B2E8] to-[#16CBB8] bg-clip-text text-transparent`.

---

## 2. 100% Tailwind TypeScript Theme Dictionary (`src/lib/themes.ts`)

![DataVane Color Palette](./assets/color-palette.svg)

**Rule: `0%` Raw CSS Variables (`--*`), `100%` Pure Tailwind Utility Classes.**
All appearance themes are stored as strongly typed Tailwind class strings in `src/lib/themes.ts` (`Record<AppearanceMode, ThemeStyle>`) and applied directly in JSX:
```tsx
className={`bg-linear-to-r ${theme.brandGradient}`}
```
*(Important Tailwind JIT Rule: Always store **complete** Tailwind class strings like `"from-[#2575FC] via-[#15B2E8] to-[#16CBB8]"`—never dynamically concatenate half-names like `"bg-" + color`—so Tailwind automatically detects and compiles every class.)*

### `ThemeStyle` Interface & Default Appearances

```ts
export type AppearanceMode = "datavane" | "light" | "dark";

export interface ThemeStyle {
  pageBg: string;           // Main page background
  ambientGradient: string;  // Subtle top background gradient depth
  navGradient: string;      // Subtle theme-matched gradient for Sidebar & Mobile Menu
  cardBg: string;           // Panel / card background
  inputBg: string;          // <input> & <select> surface
  hoverBg: string;          // Hover state for rows, tabs & secondary buttons
  borderColor: string;      // 1px structural borders
  textPrimary: string;      // Main heading & body text
  textMuted: string;        // Labels, descriptions & placeholders
  brandGradient: string;    // Signature from-... via-... to-... gradient
  buttonPrimary: string;    // Primary CTA button classes
  badgeColor: string;       // Neutral/brand badge classes
  ringColor: string;        // Focus ring classes for inputs & buttons
}
```

| Field                 | `datavane` *(Default Signature)*                                                             | `light` *(Maritime Light)*                                                                   | `dark` *(Carbon Dark)*                                                                    |
| :-------------------- | :------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| **`pageBg`**          | `"bg-[#08101E]"`                                                                             | `"bg-slate-50"`                                                                              | `"bg-zinc-950"`                                                                           |
| **`ambientGradient`** | `"from-[#132952]/35 via-[#08101E] to-[#060B14]"`                                             | `"from-sky-100/60 via-slate-50 to-white"`                                                    | `"from-zinc-900/50 via-zinc-950 to-black"`                                                |
| **`navGradient`**     | `"from-[#102242]/95 via-[#0B172C]/95 to-[#08101E]/95"`                                       | `"from-sky-50/90 via-white/95 to-teal-50/50"`                                                | `"from-zinc-900/95 via-zinc-950/95 to-black/95"`                                          |
| **`cardBg`**          | `"bg-[#0E1A2F]"`                                                                             | `"bg-white"`                                                                                 | `"bg-zinc-900"`                                                                           |
| **`inputBg`**         | `"bg-[#091324]"`                                                                             | `"bg-slate-50"`                                                                              | `"bg-zinc-950"`                                                                           |
| **`hoverBg`**         | `"hover:bg-[#152440]"`                                                                       | `"hover:bg-slate-100"`                                                                       | `"hover:bg-zinc-800"`                                                                     |
| **`borderColor`**     | `"border-[#1E3252]"`                                                                         | `"border-slate-300"`                                                                         | `"border-zinc-800"`                                                                       |
| **`textPrimary`**     | `"text-slate-100"`                                                                           | `"text-[#132952]"`                                                                           | `"text-zinc-100"`                                                                         |
| **`textMuted`**       | `"text-slate-400"`                                                                           | `"text-slate-500"`                                                                           | `"text-zinc-400"`                                                                         |
| **`brandGradient`**   | `"from-[#2575FC] via-[#15B2E8] to-[#16CBB8]"`                                                | `"from-[#1D5CE5] via-[#12A8E8] to-[#0FA6A4]"`                                                | `"from-blue-500 via-cyan-400 to-teal-400"`                                                |
| **`buttonPrimary`**   | `"bg-linear-to-r from-[#2575FC] via-[#15B2E8] to-[#16CBB8] text-white hover:brightness-110"` | `"bg-linear-to-r from-[#1D5CE5] via-[#12A8E8] to-[#0FA6A4] text-white hover:brightness-105"` | `"bg-linear-to-r from-blue-600 via-cyan-500 to-teal-500 text-white hover:brightness-110"` |
| **`badgeColor`**      | `"bg-sky-500/15 text-sky-300 border-sky-500/30"`                                             | `"bg-sky-100 text-sky-700 border-sky-200"`                                                   | `"bg-zinc-800 text-zinc-200 border-zinc-700"`                                             |
| **`ringColor`**       | `"focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400"`                                | `"focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"`                                  | `"focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-400"`                             |

---

## 3. Execution Mode Styles (`Record<ExecutionMode, ModeStyle>`)

Using the same TypeScript dictionary pattern in `src/lib/themes.ts`, switching between **`Safe Mode`** and **`Normal Mode`** swaps pure Tailwind classes across the Top Bar and Run Button:

| Field                | `safe` *(Auto-Rollback — Default)*                                                              | `normal` *(Keep Changes / Live Commit)*                                                       |
| :------------------- | :---------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| **`accentGradient`** | `"from-emerald-600 via-emerald-500 to-teal-400"`                                                | `"from-amber-600 via-amber-500 to-orange-400"`                                                |
| **`softBgGradient`** | `"from-emerald-500/15 via-teal-500/5 to-transparent"`                                           | `"from-amber-500/15 via-orange-500/5 to-transparent"`                                         |
| **`badgeColor`**     | `"bg-emerald-500/15 text-emerald-500 border-emerald-500/30"`                                    | `"bg-amber-500/15 text-amber-500 border-amber-500/30"`                                        |
| **`borderColor`**    | `"border-emerald-500/40"`                                                                       | `"border-amber-500/40"`                                                                       |
| **`runButton`**      | `"bg-linear-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:brightness-110 text-white"` | `"bg-linear-to-r from-amber-600 via-amber-500 to-orange-500 hover:brightness-110 text-white"` |

**Test Outcome Badges (Tailwind classes):**
- **`PASS`:** `"bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"`
- **`FAIL` / Blocked `DROP`:** `"bg-rose-500/15 text-rose-400 border border-rose-500/30"`

---

## 4. Typography & Icon Rules

1. **Two Font Utilities Only:**
   - **`font-sans` (`Inter` / `Geist`):** Navigation, headings, buttons, and labels.
   - **`font-mono tabular-nums` (`JetBrains Mono` / `Geist Mono`):** Mandatory for SQL queries, table/column names, UUIDs, Connection Strings, row counts, and execution latencies (`14 ms`).
2. **Icons (`lucide-react`):**
   - Standard size: `w-4 h-4` (`16px`) inside buttons/inputs, `w-[18px] h-[18px]` in navigation.
   - Stroke width: `strokeWidth={1.75}` across all icons.
