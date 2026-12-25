# DataVane — Tech Stack & Architecture

- **Created Date:** 2026-12-18
- **Last Edit Date:** 2026-12-25
- **Design Principle:** Fast to build, easy to understand, custom UI, and $0 cost to deploy.

---

## 1. Core Tech Stack Overview

| Layer                        | Technology                                       | Purpose                                                                                                                            |
| :--------------------------- | :----------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**                 | **Next.js (App Router) + TypeScript**            | Web interface, multi-route navigation (`usePathname` / `useRouter`), and React Context state.                                      |
| **Client Data Cache**        | **`SWR` (`swr`)**                                | Caches database schema metadata (`revalidateOnFocus: false` + manual `mutate()`) and Step 5 presets to avoid duplicate requests.    |
| **Styling & UI**             | **Pure Tailwind CSS** *(+ `lucide-react` & `simple-icons`)* | Custom-built, unique developer UI (`0%` raw CSS, `0` component libraries, `0 <select>`).                                           |
| **Backend**                  | **Next.js API Routes (Node.js Runtime)**         | Server-side endpoints (`app/api/*`) that connect to user databases and run tests.                                                  |
| **Target DB Client**         | **`pg` (`node-postgres`)**                       | Connects dynamically to any user's Postgres/Supabase Connection String to run SQL, `ROLLBACK` transactions, and concurrency tests. |
| **Fake Data Engine**         | **`@faker-js/faker`**                            | Generates realistic fake values (names, emails, UUIDs, dates, numbers) for the Test Data Generator.                                |
| **Local Storage**            | **Browser `localStorage`**                       | Saves test input presets in Steps 1–4 so users can re-run tests without an account.                                                |
| **App Auth & DB** *(Step 5)* | **Supabase (`Auth` + `Postgres`)**               | Added in the final step of MVP for DataVane user login/register and saving encrypted presets.                                      |
| **Cloud Hosting**            | **Vercel (Free Plan)**                           | One-click cloud deployment for both frontend and Node.js API routes (no sleeping servers).                                         |

---

## 2. How the System Works

```mermaid
flowchart LR
    U["User Browser (Next.js UI + Tailwind)"]
    API["DataVane Backend (Next.js Node.js API)"]
    TDB[("User's Target Supabase / Postgres DB")]
    DVDB[("DataVane's Own Supabase (Step 5 Auth Only)")]

    U -- "1. Paste Connection URI & Test Config" --> API
    API -- "2. Run Test via node-postgres (Safe Rollback / Normal Commit)" --> TDB
    TDB -- "3. Return Rows / Errors / Timing" --> API
    API -- "4. Clean Pass/Fail Result" --> U
    U -. "Optional (Step 5): Login & Encrypted Presets" .-> DVDB
```

---

## 3. Why We Chose This Stack

1. **One Project, Zero Server Headaches:**
   Using Next.js built-in Node.js API routes means we do not need to maintain two separate repositories, configure CORS, or pay for an always-on backend server.
2. **Full UI Freedom:**
   Skipping pre-built UI kits (`shadcn/ui`, MUI) and using **pure Tailwind CSS** lets DataVane have its own distinct visual identity tailored specifically for database testing workflows.
3. **Dynamic Database Testing (`pg` over ORM):**
   ORMs like Prisma require a fixed schema ahead of time. `node-postgres` (`pg`) can connect on the fly to *any* Connection String a user provides, control `BEGIN ... ROLLBACK` transactions directly, run `SET LOCAL ROLE` for RLS tests, and open 2–50 parallel connections via `Promise.all` for concurrency tests.
4. **Saves Free Supabase Project Slots During Development:**
   Steps 1–4 of the MVP do **not** require DataVane's own Supabase database at all. You only need to create DataVane's own Supabase project when building Step 5 (Login/Register).

---

## 4. Key Implementation Rules (Important Guardrails)

To make sure everything runs smoothly on **Vercel + Supabase**, we will follow four simple rules when coding:

1. **Use Node.js Runtime on All DB API Routes:**
   - Every API route that uses `pg` must run on the standard Node.js runtime (`export const runtime = "nodejs";`), because Edge runtime does not allow raw PostgreSQL TCP connections.
2. **Recommend Supabase Session Pooler URI (`port 5432`):**
   - Supabase's direct database URL (`db.xxx.supabase.co`) uses IPv6, while Vercel uses IPv4.
   - DataVane's connection input will guide users to copy their **Supabase Session Pooler URI** (`aws-0-xxx.pooler.supabase.com:5432`), which works over IPv4 and is safest for transactions, `SET LOCAL ROLE`, `BEGIN ... ROLLBACK`, and session GUCs.
   - *(Note: **Transaction Pooler (`port 6543`)** is also supported over IPv4 for high-worker concurrency tests of 25–50 workers as long as `pg` uses unnamed statements inside transactions.)*
3. **Always Close Connections Immediately:**
   - Because Vercel runs serverless functions, DataVane must close every `pg` client/pool (`await pool.end()`) inside a `finally` block right after each test finishes so we never exhaust the user's database connection limit.
4. **Server-Side SQL Safety Guard:**
   - Before sending any query to a user's database, the backend checks and blocks destructive statements (`DROP`, `TRUNCATE`) and wraps `Safe Mode` runs inside `BEGIN ... ROLLBACK`.
