<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/datavane-logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./public/datavane-logo-full.svg" />
    <img alt="DataVane Logo" src="./public/datavane-logo-full.svg" width="280" />
  </picture>

  <p>
    <strong>Lightweight PostgreSQL &amp; Supabase Testing Workspace</strong>
  </p>
  <p style="text-align: justify;">
    Verify RLS policies, unit-test SQL functions, generate FK-aware fake data, and catch concurrency race conditions — with safe auto-rollback by default.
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

## Project Documentation

Detailed product requirements, system architecture, and custom UI specifications live in **[`docs/README.md`](./docs/README.md)**.

---

## Status

Currently in active **MVP (`v1.0.0`)** development. Follow progress in **[`docs/tracking/TASK.md`](./docs/tracking/TASK.md)**.

---

## Contributors

- **[@ks2950124-boop](https://github.com/ks2950124-boop)** — Creator, Product Design & Lead Developer
- **Gemini (Google DeepMind)** — Architecture, Documentation & Pair-Programming AI Contributor

---

## License

Licensed under the **[Apache License 2.0](./LICENSE)** (`Copyright 2026 ks2950124-boop`). See **[`NOTICE`](./NOTICE)** for trademark and brand attribution terms.
