# DataVane — Product Requirements Document (PRD)

- **Created Date:** 2026-12-18
- **Last Edit Date:** 2026-12-25
- **App Type:** Cloud-Hosted Web Application (Open in browser, no local `npm` startup needed)
- **Target Database (v1):** PostgreSQL & Supabase

---

## 1. Why Build DataVane? (Problem Statement)

When building web apps with PostgreSQL and **Supabase**, building pages and basic CRUD is fast, but **testing the database itself is painful**:

1. **Test Data Generation is slow:** Inserting fake rows manually is annoying when tables have foreign keys (e.g., you must create a User before creating a Profile or Order).
2. **RLS (Row-Level Security) is hard to check:** Testing if User A is blocked from reading or deleting User B's data usually forces developers to log in and out on the frontend repeatedly.
3. **SQL Functions are rarely tested properly:** Testing Supabase RPCs or SQL functions with different inputs—and cleaning up modified rows afterward—takes too much manual work.
4. **Concurrency bugs are hidden:** Race conditions (like 20 people buying the last item at the same millisecond, causing `-1` stock) cannot be tested just by clicking buttons in a browser.

**DataVane** is a lightweight, cloud-hosted testing tool that lets developers paste a Postgres/Supabase Connection String and run all four tests safely in seconds.

---

## 2. Core Principles & Scope

### What DataVane Will Do (MVP Goals)
- **Instant Use (No Account Needed First):** Users can open the website, paste their Connection String, and start testing right away. Login/Register will be added as the **final step of the MVP**.
- **Safe by Default:** Protect user databases with **`Safe Mode` (Auto-Rollback)**, **`Normal Mode` (Keep Changes)**, and a strict ban on destructive commands (`DROP`, `TRUNCATE`).
- **Built for Supabase & Postgres:** Works out of the box with Supabase (`auth.users`, `auth.uid()`, RLS roles, and RPC functions) as well as standard PostgreSQL databases.
- **Lightweight & Clean:** No bloated test history logs stored in the cloud database.

### What DataVane Will NOT Do in v1 (Non-Goals)
- **Not a full Database Admin GUI:** It will not replace Supabase Studio or TablePlus for editing table schemas or running migrations.
- **Not a DDoS / Heavy Traffic Tool:** Concurrency tests focus on **2–50 simultaneous requests** to check SQL logic bugs, not 10,000+ requests/sec server stress testing.
- **Postgres & Supabase Only (v1):** MySQL, SQLite, and MongoDB are out of scope for v1.

---

## 3. Global Safety Rules (`Safe Mode`, `Normal Mode` & Command Block)

Because DataVane connects to user databases via Connection String, safety is built into every feature:

1. **`Safe Mode` (Default — Auto-Rollback):**
   - Runs tests inside a temporary transaction (`BEGIN ... ROLLBACK`).
   - Queries and SQL functions with `INSERT`, `UPDATE`, or `DELETE` **still run and return real test results**, and all changes are automatically undone at the end.
2. **`Normal Mode` (Keep Changes / Commit):**
   - Users can switch to `Normal Mode` when they *want* changes to stay in their database (for example, keeping generated fake data to view in their Next.js app, or inspecting updated rows in Supabase Studio).
3. **Hard Block on Destructive Commands:**
   - Commands that destroy tables or wipe whole datasets—such as **`DROP`** and **`TRUNCATE`**—are strictly blocked in **all modes**.
4. **Connection String Privacy:**
   - **Guest / Session-Only Mode:** The Connection String is never saved in DataVane's database and disappears when the session ends.
   - **Encrypted Account Save (Final MVP Phase):** Logged-in users can optionally save connections encrypted (AES-256) so plain-text passwords are never readable.

---

## 4. Core MVP Features

### 4.1 Database Connection & Auto-Reader (Foundation)
- **Database Target Selector:** Defaults to **Supabase** (active in v1), while displaying future targets (such as `Neon`, `Generic PostgreSQL`, `MySQL`) as visible but locked (`Coming Soon`) options.
- Connect using a standard PostgreSQL / Supabase Connection String (`postgresql://...`).
- Automatically read the database structure:
  - Tables, columns, data types, enums, and foreign keys
  - Existing database roles (e.g., `anon`, `authenticated`, `service_role`, plus any custom Postgres roles)
  - Existing users in `auth.users` (if it is a Supabase project)
  - Custom SQL functions in the `public` schema

---

### 4.2 Feature 1: Smart Test Data Generator
Quickly fill tables with realistic fake data without foreign-key errors.

- **Smart Insert Order:** Automatically detects foreign keys and inserts parent tables before child tables (e.g., `users` -> `profiles` -> `meals`).
- **Auto Column Rules:** Suggests fake data types based on column names and types (UUID, email, name, number range, date, enum), which the user can adjust.
- **Preview First:** Shows 5 sample rows before inserting anything.
- **Output & Cleanup:**
  - Insert directly into the database (normally used in `Normal Mode` so fake data stays, with a **1-Click Undo / Delete Batch** button using the inserted row IDs, or export as a `.sql` file).

---

### 4.3 Feature 2: RLS (Row-Level Security) Tester
Test who is allowed to read, insert, update, or delete rows without logging in and out of a frontend app.

- **Flexible Role & User Simulation:**
  - Pick a database role from a dynamic list (`anon`, `authenticated`, `service_role`, or any custom database role found in Postgres).
  - Pick an existing user from `auth.users` (sets `auth.uid()` automatically—so app-level custom roles stored in tables like `profiles.role = 'admin'` work out of the box!).
  - *Advanced Optional:* Add custom JSON fields to the simulated JWT token only if needed.
- **CRUD Checks:** Test `SELECT`, `INSERT`, `UPDATE`, or `DELETE` on a chosen table.
- **Clear Pass/Fail Result:**
  - Check expected outcome (*Allow* vs. *Block*) and affected row count (catches silent RLS blocks where Postgres affects `0 rows` without throwing an error).
  - Runs in `Safe Mode` by default so test `INSERT`/`UPDATE`/`DELETE` queries do not permanently change data.

---

### 4.4 Feature 3: SQL Function Tester
Test SQL / PL/pgSQL functions and Supabase RPCs like unit tests.

- **Auto-List Functions:** Select any SQL function and automatically generate input boxes for its parameters.
- **Run & Check Output:**
  - Enter test input values and expected return values (or expected error messages, e.g., checking that a negative price throws an error).
  - Choose `Safe Mode` (test `INSERT`/`UPDATE`/`DELETE` logic and auto-rollback afterward) or `Normal Mode` (keep changes).

---

### 4.5 Feature 4: Concurrency Tester (Race-Condition Checker)
Test if a query or SQL function breaks when many users trigger it at the exact same moment.

- **Simple Setup:**
  - Pick a SQL function or write a test SQL query (e.g., `SELECT redeem_coupon('SAVE10')`).
  - Choose the number of simultaneous requests: **2 to 50 parallel workers**.
- **Simultaneous Trigger:** Prepare all connections first, then fire all requests at the same time.
- **Result Summary:**
  - Show how many requests succeeded, how many failed, and response times.
  - Optional **Check Query** after the run (e.g., check that `remaining_stock >= 0`) to confirm no race-condition bug occurred.
  - **`Safe Mode` vs `Normal Mode`:** `Safe Mode` detects deadlocks, lock timeouts, and constraint errors without modifying data, but cannot verify final committed state via a Check Query because every worker rolls back. Switch to `Normal Mode` when running a post-run Check Query to verify persisted state.

---

## 5. Data Storage & Guest Usage Limits (Keep It Simple)

| Item                             | Guest User (Not Logged In)                                                                   | Logged-In User (Step 5 Auth)                                                                               |
| :------------------------------- | :------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| **Test Usage Quota**             | **15 test runs per 24 hours** *(tracked via `HttpOnly` signed cookie — zero DB rows needed)* | **Higher daily quota by `tier`** (`free` default; `plus` / `pro` / `vip` in `v1.1+`; `admin` has no limit) |
| **Concurrency Worker Limit**     | Up to **10 simultaneous requests**                                                           | Full **50 simultaneous requests**                                                                          |
| **Connection Strings**           | In-memory React state only *(never persisted; re-enter after refresh)*                      | Optional AES-256 encrypted save in `saved_connections`                                                     |
| **Saved Test Inputs (Presets)**  | Saved in browser `localStorage` for quick 1-click Re-run                                     | Cloud-synced in `test_presets` (linked to saved connections)                                               |
| **Past Test Run Logs / History** | **Not stored** *(live on-screen results only)*                                               | **Not stored** *(live on-screen results only)*                                                             |

---

## 6. MVP Build Order (Step-by-Step Milestones)

```mermaid
graph LR
    M1["Step 1: Connect DB and Read Schema"] --> M2["Step 2: SQL Function and RLS Testers"]
    M2 --> M3["Step 3: Test Data Generator"]
    M3 --> M4["Step 4: Concurrency Tester (2-50x)"]
    M4 --> M5["Step 5: Login, Tiers and Encrypted Save"]
```

1. **Step 1 — Connection & Schema Reader + Safety Guard (`Safe`/`Normal` Mode & Block `DROP`/`TRUNCATE`)**
2. **Step 2 — SQL Function Tester & RLS Tester** *(solves daily logic & permission testing first)*
3. **Step 3 — Smart Test Data Generator** *(FK-ordered fake data + preview)*
4. **Step 4 — Concurrency Tester** *(2–50 parallel workers)*
5. **Step 5 — User Auth (Login/Register) & Cloud Sync for Saved Test Inputs** *(final polish of MVP)*
