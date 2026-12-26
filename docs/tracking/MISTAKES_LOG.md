# DataVane — Mistakes Log

- **Created Date:** 2026-12-22
- **Last Edit Date:** 2026-12-26

A record of real mistakes made during development (by humans or AI), why they happened, and the rule that prevents them. **Read this before writing code.**

**How to add an entry:** Use the next ID (`M-00X`), keep it short, and always end with a clear **Rule**.

---

## M-001 — DB Connection URI stored in `sessionStorage` (Security)

- **Date:** 2026-12-22
- **Severity:** High
- **Area:** `src/context/ConnectionProvider.tsx`, `FRONTEND_AND_CACHE.md`, `PRD.md`

**What happened:**
The first `ConnectionContext` saved `connectionUri` to `sessionStorage`, because the docs said so.

**Why it is dangerous:**
A connection URI looks like `postgresql://postgres:PASSWORD@host:5432/postgres`. It holds a **plain-text, often full-privilege password**.
- Any JavaScript on the page (XSS, a compromised npm package, a browser extension) can read `sessionStorage`.
- Browsers write `sessionStorage` to disk for "restore tabs", so the password can stay on the hard drive.
- It survives refreshes and is copied when a tab is duplicated.

**Root cause:**
The spec was followed without asking "what data is this, and who can read it?". The docs themselves contained the unsafe design.

**Fix:**
Removed `useSessionStorage.ts` and stopped storing URIs in browser storage. Initially moved `connectionUri` to React memory only, and later upgraded (2026-12-26) to an AES-256-GCM encrypted `HttpOnly` session cookie (`datavane_conn`) so raw URIs never live in React state or browser storage at all while still surviving `F5` refreshes.

**Rule:**
> Never store secrets (connection URIs, passwords, JWTs, API keys) in `localStorage`, `sessionStorage`, IndexedDB, or JS-readable cookies. Keep them in memory, or encrypt them server-side (Step 5 `encryption.ts`). When a spec says to store sensitive data in the browser, stop and flag it before coding.

---

## M-002 — Exporting `runtime = "nodejs"` with Next.js 16 `cacheComponents: true`

- **Date:** 2026-12-26
- **Severity:** Medium
- **Area:** `src/app/api/*/route.ts`, `GEMINI.md`, `SYSTEM_DESIGN.md`

**What happened:**
Added `export const runtime = "nodejs";` to `/api/connect`, `/api/session`, and `/api/disconnect` based on older Next.js 14/15 rules in `GEMINI.md`, causing Next.js 16 dev/build to fail with: `Route segment config "runtime" is not compatible with nextConfig.cacheComponents`.

**Root cause:**
Under Next.js 16 with `cacheComponents: true`, all routes already run on the Node.js runtime by default, and exporting `runtime` (even `"nodejs"`) is forbidden.

**Fix:**
Removed `export const runtime = "nodejs";` from all API routes and updated `GEMINI.md` and `SYSTEM_DESIGN.md`.

**Rule:**
> Never export `runtime` in any Route Handler or Page while `cacheComponents: true` is enabled in `next.config.ts` — Node.js is already the default runtime.
