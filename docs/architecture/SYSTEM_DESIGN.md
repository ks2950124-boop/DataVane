# DataVane — System Design & Codebase Architecture

- **Created Date:** 2026-12-19
- **Last Edit Date:** 2026-12-25

This document defines DataVane's `src/` directory layout, strict frontend/backend import boundaries, server execution safety flow, and the 5 backend API contracts. *(See [FRONTEND_AND_CACHE.md](./FRONTEND_AND_CACHE.md) for Context/SWR/Utilities and [AUTH_DB_AND_ENV.md](./AUTH_DB_AND_ENV.md) for Step 5 DB & `.env.example`.)*

---

## 1. Codebase Directory Structure (`src/` Layout)

```text
DataVane/
├── docs/                           # Modular project documentation
├── public/                         # Static SVG logos & icons
├── .env.example                    # Environment variable template (see AUTH_DB_AND_ENV.md)
├── GEMINI.md                       # Workspace memory & rules for Gemini / Antigravity
├── CLAUDE.md                       # Workspace memory & rules for Claude sessions
└── src/
    ├── app/                        # Next.js App Router (Pages + Node.js API Routes)
    │   ├── layout.tsx              # Mounts ThemeProvider, ConnectionProvider & <AppShell>
    │   ├── loading.tsx             # Global route transition skeleton
    │   ├── page.tsx                # Intro page + frontend-simulated interactive tutorial
    │   ├── settings/page.tsx       # Appearance theme cards, safety & cache controls
    │   ├── workspace/              # Dedicated routes per testing tool (usePathname active state)
    │   │   ├── loading.tsx
    │   │   ├── rls/page.tsx
    │   │   ├── functions/page.tsx
    │   │   ├── generator/page.tsx
    │   │   └── concurrency/page.tsx
    │   ├── (auth)/                 # Step 5 only: /login & /register pages
    │   └── api/                    # Backend API Endpoints (all set runtime = "nodejs")
    │       ├── schema/route.ts
    │       ├── generate/route.ts
    │       └── test/
    │           ├── rls/route.ts
    │           ├── function/route.ts
    │           └── concurrency/route.ts
    │
    ├── context/                    # Global React Contexts & Providers (Fast-Refresh separated)
    │   ├── ThemeContext.ts         # Pure context definition (no JSX)
    │   ├── ThemeProvider.tsx       # Component-only export for clean Next.js Fast Refresh
    │   ├── ConnectionContext.ts
    │   └── ConnectionProvider.tsx
    │
    ├── components/                 # Frontend UI Components (100% Tailwind CSS, 0 native <select>)
    │   ├── icons/                  # Reusable SVG icon components (DataVaneLogo.tsx, DbBrandIcon.tsx)
    │   ├── ui/                     # Button, Input, Textarea, Dropdown, Badge, DataTable
    │   ├── layout/                 # AppShell, Collapsible Sidebar, Mobile Hamburger, ConnectionBar
    │   ├── onboarding/             # Simulated interactive guide & unconnected Empty State card
    │   └── features/               # Panels for rls-tester, function-tester, data-generator, concurrency-tester
    │
    ├── hooks/                      # Categorized Custom React Hooks
    │   ├── storage/                # Browser external store hooks (useLocalStorage; never for secrets)
    │   ├── context/                # Context consumer hooks (useTheme, useConnection)
    │   ├── ui/                     # Viewport & tab state hooks (useViewport, useToolTabs)
    │   └── data/                   # API & SWR hooks (useSchema, usePresets, useTestRunner)
    │
    ├── server/                     # Backend-Only Logic (NEVER imported by components/, context/, or hooks/)
    │   ├── db/                     # client.ts, transaction.ts (ROLLBACK/COMMIT), sql-guard.ts (Block DROP/TRUNCATE)
    │   ├── services/               # schema-reader, rls-runner, function-runner, data-generator, concurrency-runner
    │   └── crypto/                 # Step 5: encryption.ts (AES-256-GCM) & guest-quota.ts (HttpOnly signed cookie)
    │
    ├── lib/                        # themes.ts, theme-storage.ts, nav/navConfig.ts & Step 5 supabase/ client
    ├── utils/                      # validate-uri.ts, json-formatter.ts, date-formatter.ts, fk-sorter.ts, faker-mapper.ts
    └── types/                      # schema.ts, testing.ts, preset.ts
```

---

## 2. Folder Boundaries & Import Rules

| Folder                    | Runs Where?    | Allowed to Import From                           | Purpose                                                             |
| :------------------------ | :------------- | :----------------------------------------------- | :------------------------------------------------------------------ |
| `src/components/`         | Browser        | `context/`, `hooks/`, `utils/`, `types/`, `lib/` | Pure Tailwind UI. **Never** import `src/server/`.                   |
| `src/context/` & `hooks/` | Browser        | `utils/`, `types/`, `lib/`                       | Global Context, `SWR` schema cache, and `fetch("/api/...")`.        |
| `src/app/api/`            | Node.js Server | `server/`, `utils/`, `types/`, `lib/`            | Thin HTTP handlers calling `src/server/` (`runtime = "nodejs"`).    |
| `src/server/`             | Node.js Server | `utils/`, `types/` (`+ pg`, `crypto`)            | Postgres engine, `ROLLBACK` runner, and `DROP`/`TRUNCATE` guard.    |
| `src/utils/` & `types/`   | Anywhere       | `types/`                                         | Pure helper formatters/validators and shared TypeScript interfaces. |

---

## 3. Server-Side Execution & Safety Flow

```mermaid
graph LR
    UI["Frontend Hook (POST /api/...)"] --> API["API Route (runtime = nodejs)"]
    API --> GUARD["sql-guard.ts (Reject DROP / TRUNCATE)"]
    API --> TX["transaction.ts (Open pg Client)"]
    GUARD --> TX
    TX --> MODE{"Execution Mode"}
    MODE -->|Safe Mode| RB["BEGIN, Run Test, ROLLBACK"]
    MODE -->|Normal Mode| CM["BEGIN, Run Test, COMMIT"]
    RB --> CLOSE["finally: Close pg Connection"]
    CM --> CLOSE
    CLOSE --> RES["Return Clean JSON Result"]
```

---

## 4. Backend API Endpoints (`src/app/api/*`)

All endpoints use **`POST`** so Connection Strings travel inside the HTTPS body and never appear in URLs:

| Endpoint                | Input Summary                                                                                    | Output Summary                                                                           |
| :---------------------- | :----------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `/api/schema`           | `{ connectionUri }`                                                                              | Tables, columns, enums, FKs, DB roles, sample `auth.users`, and `public` SQL functions.  |
| `/api/test/rls`         | `{ connectionUri, mode, role, userId?, customJwt?, table, action, payload?, filter?, expected }` | `{ passed, rowCount, rows, error?, durationMs }`.                                        |
| `/api/test/function`    | `{ connectionUri, mode, functionName, args, expectedValue?, expectError? }`                      | `{ passed, actualOutput, error?, rolledBack, durationMs }`.                              |
| `/api/generate`         | `{ connectionUri, action: "preview" \| "insert" \| "undo", tablesConfig, insertedIds? }`         | 5-row preview, batch-inserted IDs (for 1-Click Undo), or `.sql` export.                  |
| `/api/test/concurrency` | `{ connectionUri, mode, sqlOrFunction, workerCount (2..50), checkQuery? }`                       | `{ totalWorkers, succeeded, failed, errors[], minMs, maxMs, avgMs, checkQueryResult? }` *(note: `checkQuery` verifies persisted state only in `normal` mode; `safe` mode rolls back each worker and catches deadlocks, lock timeouts & constraint errors)*. |
