<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/datavane-logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/datavane-logo-full.svg" />
    <img alt="DataVane Logo" src="./assets/datavane-logo-full.svg" width="280" />
  </picture>

  <p>
    <strong>Lightweight PostgreSQL &amp; Supabase Testing Workspace</strong>
  </p>
  <p>
    Verify RLS policies, test SQL functions, generate FK-aware fake data, and catch concurrency race conditions — with safe auto-rollback by default.
  </p>
</div>

---

## Why DataVane?

Building full-stack apps with **Supabase** and **PostgreSQL** is fast, but testing database-layer logic often means logging in and out of frontend accounts, inserting relational rows by hand, or missing hidden race conditions.

**DataVane** provides a zero-setup cloud workspace built to test four core areas safely:

- **RLS Policy Tester** — Simulate database roles (`anon`, `authenticated`, `service_role`, custom roles) and specific users (`auth.uid()`) to catch permission leaks and silent `0 rows` blocks.
- **SQL Function Tester** — Auto-detect `public` function parameters and verify return values or expected errors.
- **Smart Test Data Generator** — Automatically sort parent-child Foreign Key dependencies, preview rows, and batch-insert realistic test data with 1-click undo cleanup.
- **Concurrency Tester** — Fire 2–50 simultaneous requests to expose race conditions (such as negative inventory or duplicate redemptions) before real users hit them.

### Safe by Default

Every test runs in **`Safe Mode` (`BEGIN ... ROLLBACK`)** by default so `INSERT`, `UPDATE`, and `DELETE` logic can be verified without polluting or corrupting real data—while destructive statements (`DROP`, `TRUNCATE`) are strictly blocked.

---

## MVP Roadmap (`v1.0.0`)

- [x] **Foundation & Secure Session Engine** (AES-256-GCM HttpOnly session, automatic schema introspection, Safe/Normal transaction guard)
- [x] **RLS Policy Tester** (Role & `auth.uid()` simulation, silent block & `42501` detection, multi-tab workspace)
- [ ] **SQL Function Tester & Quick Presets** *(In Progress)*
- [ ] **Smart Test Data Generator** (FK-ordered fake data + 1-click undo batch)
- [ ] **Concurrency Tester** (2–50 simultaneous workers)
- [ ] **Public Cloud Launch**

---

## Feedback & Issues

This repository serves as the public showcase, roadmap, and feedback hub for **DataVane**.
Have a feature idea or want early access? Feel free to open an **Issue**!

---

## Copyright

Copyright © 2026 **[@ks2950124-boop](https://github.com/ks2950124-boop)**. All rights reserved.