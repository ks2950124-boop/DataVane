# DataVane — Layout, Navigation & Responsive Strategy

- **Created Date:** 2026-12-20
- **Last Edit Date:** 2026-12-25

This document defines DataVane's global layout (`src/app/layout.tsx`), Desktop Collapsible Sidebar, Tablet/Mobile Hamburger Overlay Menu, theme-dependent navigation gradients, and bug-free responsive detection.

---

## 1. Global App Shell (`src/app/layout.tsx`)

- **Display Everywhere Rule:** Navigation (Desktop Sidebar and Mobile Header/Drawer) is mounted inside `src/app/layout.tsx` via an `<AppShell>` wrapper around `{children}` so it remains visible and preserves state across every page (`/`, `/workspace/*`, `/settings`, `/login`, `/register`).
- **Workspace-Only Responsive `TopWorkspaceStrip`:** `TopWorkspaceStrip` (Connection URI bar / Connected status + `Disconnect` button + `Safe / Normal` switcher) is mounted **only on `/workspace/*` routes** (`pathname.startsWith("/workspace")`) across both desktop (`sticky top-0`) and tablet/mobile (`sticky top-14`, right below `MobileNav`). When connected, it collapses the URI input into a compact status bar with a sanitized `host:port/db` label and manual **`Disconnect`** button. This prevents a duplicate URI bar on `/` (which owns its Quick-Start Connection bar in the hero) and keeps `/settings`, `/login`, and `/register` uncluttered.
- **Theme-Aware Light Gradient Surface (`theme.navGradient`):**
  Both the Desktop Sidebar and the Tablet/Mobile Header & Overlay use a subtle, theme-matched Tailwind gradient (`bg-linear-to-b ${theme.navGradient} backdrop-blur-md`) rather than a flat solid box:
  - **`datavane`:** `"from-[#102242]/95 via-[#0B172C]/95 to-[#08101E]/95"` (soft maritime sapphire sheen)
  - **`light`:** `"from-sky-50/90 via-white/95 to-teal-50/50"` (light airy blue-to-aqua wash)
  - **`dark`:** `"from-zinc-900/95 via-zinc-950/95 to-black/95"` (subtle carbon sheen)

---

## 2. Desktop Navigation (`>= 1024px` / `lg:` — Collapsible Left Sidebar)

Rendered with `hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r` so SaaS navigation items, presets, and controls never crowd a narrow top bar or rely on nested sub-menus.

```text
+--------------------+---------------------------------------------------------+
| [Logo] DataVane [«]  | Top Workspace Strip (/workspace/* only): [URI] [Mode] |
| -------------------- | ----------------------------------------------------- |
| Target: [Supabase▾]  |                                                       |
| -------------------- |                                                       |
| [🧭 Get Started]     |                                                       |
| -------------------- |                                                       |
| TOOLS                | Active Feature Workspace                              |
| > RLS Tester         | (Input Config / Live Test Result)                     |
| SQL Function         |                                                       |
| Data Generator       |                                                       |
| Concurrency          |                                                       |
| -------------------- |                                                       |
| [⚙ Settings]         |                                                       |
| [Guest · 15 left]    |                                                       |
+--------------------+---------------------------------------------------------+
```

- **Expanded State (`w-64` / `256px`):**
  1. **Brand Header:** Full `DataVane` logo + collapse `<button>` (`PanelLeftClose` icon).
  2. **Database Target `Dropdown`:** Shows **`Supabase`** (active default) and locked future options (`🔒 Neon`, `🔒 PostgreSQL`, `🔒 MySQL` with `"Soon"` badge).
  3. **Standalone `Get Started` (`/`) + Core `TOOLS` Group (`usePathname`):** Keeps `Get Started` (`/`) separated above a subtle divider from the 4 testing tools (`/workspace/rls`, `/workspace/functions`, `/workspace/generator`, `/workspace/concurrency`). Compares `usePathname()` against each item's path to show an active brand-gradient left bar, highlighted background, and bold text so users always know where they are.
  4. **Bottom Utilities (`/settings` & Quota):** Instead of cramming theme dropdowns into a narrow sidebar footer, a clean **`Settings` (`/settings`)** link item sits at the bottom (working identically in both `256px` expanded and `68px` icon-only states) alongside the Account / Guest Quota status pill.

- **Collapsed State (`w-[68px]`):**
  - **Mandatory Overflow & Touch Lock:** Must include `overflow-hidden` (`overflow-x-hidden whitespace-nowrap select-none`) on the sidebar container and inner items so hidden labels or icons can **never** overflow horizontally or be accidentally dragged/shifted by touch input.
  - Displays compact [`datavane-icon.svg`](./assets/datavane-icon.svg), expand `<button>`, centered `18px` tool icons, and clean hover tooltip labels (only when `canHover` is `true`), maximizing horizontal room for wide SQL tables.

- **Anti-Lag Rule for Charts (Future Recharts / Responsive Containers):**
  - Animating CSS `width` (`transition-[width] duration-300`) triggers layout reflow on every animation frame, which causes libraries like **Recharts (`<ResponsiveContainer>`)** to re-render 60 times in 300ms and freeze the UI.
  - **Prevention Guardrails:**
    1. Keep `<main className="flex-1 min-w-0 overflow-x-hidden">` so flex children never cause layout thrashing.
    2. Use a crisp, short sidebar toggle (`duration-150` or instant width swap + GPU `opacity`/`transform` on labels), and wrap any future chart container with a **debounced width observer (`~180ms`) / pause resize while `isSidebarTransitioning` is `true`** so charts recalculate **once** after the sidebar finishes toggling—never mid-animation.

---

## 3. Tablet & Mobile Navigation (`< 1024px` — Hamburger Overlay Menu)

On screens narrower than `1024px` (tablets, mobile phones, and half-screen desktop windows), the left sidebar hides (`hidden lg:flex`) and a sleek top bar (`flex lg:hidden`) takes over:

1. **Compact Top Header Bar (`h-14 sticky top-0 z-40`):**
   - **Left:** `DataVane` icon + wordmark.
   - **Right:** Compact `Safe / Normal` status pill + custom 2-bar animated **Hamburger `<button>`** (bars smoothly rotate into an `X` via pure Tailwind `rotate-45` / `-rotate-45` transitions when open).
2. **Smooth Frosted Overlay Drawer (DataVane Style):**
   - Inspired by clean full-viewport mobile menus (like Apple's smooth curtain overlay) but styled in DataVane's own `bg-linear-to-b ${theme.navGradient} backdrop-blur-xl`.
   - Slides/fades open below the `h-14` header without cramped sub-menus, presenting touch-friendly (`min-h-[44px]`) `<button>` rows for:
     - Database Target selector & Connection setup
     - `Safe Mode` / `Normal Mode` toggle
     - The 4 Core Testing Tools
     - `Settings` (`/settings`) & Account / Login entry
   - Locks background page scroll while open and closes automatically on item click, `Escape`, or when viewport widens to `>= 1024px`.

---

## 4. Better Device & Breakpoint Detection (Avoiding SSR & Touch-Laptop Bugs)

### Why Old `innerWidth + hover` Checks Cause Bugs in Next.js
1. **SSR Hydration Flash:** On the server, `window` does not exist. Pure JS rendering guesses `"desktop"` first and flashes/breaks layout on tablets and phones when JS loads.
2. **Touchscreen Windows Laptops:** Checking `(hover: none)` or touch support to classify tablets often misclassifies modern touchscreen Windows laptops (`> 1024px`) as tablets, hiding the desktop sidebar!
3. **`resize` Event Lag:** `window.addEventListener("resize")` fires dozens of times per second while resizing a window.

### DataVane's Two-Layer Solution (`100%` Glitch-Free)

1. **Layer 1 — Pure Tailwind Breakpoints for Visibility (`0ms`, Zero Hydration Error):**
   - Always use Tailwind responsive classes (`hidden lg:flex` for Desktop Sidebar, `flex lg:hidden` for Tablet/Mobile Header) to switch navigation bars. The browser's CSS engine picks the right navbar **before JavaScript even runs**.
   - Breakpoint tiers follow standard Tailwind thresholds:
     - **Desktop (`lg:`):** `>= 1024px` -> Collapsible Sidebar
     - **Tablet (`md:` to `< lg:`):** `768px – 1023px` -> Top Hamburger Header + 2-column/adaptive cards
     - **Mobile (`< md:`):** `< 768px` -> Top Hamburger Header + single-column stacked workspace
2. **Layer 2 — `useViewport.ts` Hook (`window.matchMedia`) for Interactive Logic Only:**
   - Uses browser-native `window.matchMedia("(min-width: 1024px)")` and `"(min-width: 768px)"` event listeners instead of noisy `resize` polling—firing **only** at the exact moment a breakpoint is crossed.
   - Auto-closes the mobile hamburger menu when crossing `>= 1024px`.
   - Checks `window.matchMedia("(hover: hover) and (pointer: fine)")` **only** as a `canHover` flag for hover tooltips (e.g., collapsed sidebar icon tooltips)—**never** overriding screen-width layout on touchscreen laptops.

---

## 5. Dedicated Settings Page (`/settings`)

Keeping appearance and workspace controls on a spacious `/settings` page avoids cramping the sidebar and scales cleanly for future preferences:
- **Appearance Theme Cards:** Visual preview cards to switch between `DataVane Mode` (default), `Light Mode`, and `Dark Mode` (persisted in `localStorage` via `ThemeContext`).
- **Workspace Safety & Cache Controls:** Default execution mode preference and 1-click buttons to clear cached `SWR` schemas or local browser presets (plus Step 5 profile/connection management).
