# DataVane — Auth DB Schema, Quotas & Environment Config

- **Created Date:** 2026-12-20
- **Last Edit Date:** 2026-12-25

This document defines DataVane's Step 5 Supabase tables, Guest vs. Logged-In usage quotas, required `.env.example` variables, and `.gitignore` hygiene.

---

## 1. Step 5 Auth Database Schema (DataVane's Own Supabase)

Steps 1–4 require **zero** database tables for DataVane itself. In Step 5, DataVane's own Supabase project uses **3 lightweight tables** (access rules are enforced via RLS policies and SQL functions—no extra `permissions` table needed):

1. **`profiles`** *(auto-created via trigger on `auth.users` signup)*
   - `id` (`uuid`, PK, FK -> `auth.users.id`)
   - `email` (`text`)
   - `display_name` (`text`, optional)
   - `role` (`text` — default `'user'`, or `'admin'` with zero limits)
   - `tier` (`text` — default `'free'`, with `'plus' | 'pro' | 'vip'` reserved for higher quotas and admin-authorized users; RLS blocks regular users from modifying `role` or `tier`)
   - `created_at` (`timestamptz`)

2. **`saved_connections`**
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, FK -> `profiles.id`)
   - `label` (`text` — e.g., `"HealMeal Dev DB"`)
   - `encrypted_uri` (`text` — AES-256-GCM encrypted Connection String)
   - `iv` (`text` — encryption initialization vector)
   - `created_at` (`timestamptz`)

3. **`test_presets`**
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, FK -> `profiles.id`)
   - `connection_id` (`uuid`, nullable FK -> `saved_connections.id`)
   - `tool_type` (`text` — `"rls" | "function" | "generator" | "concurrency"`)
   - `name` (`text` — e.g., `"Admin can delete meal"`)
   - `config_json` (`jsonb` — saved form inputs only; **no** historical test run logs)
   - `updated_at` (`timestamptz`)

---

## 2. Guest Quota & Tier Enforcement (Zero Extra Tables)

- **Guest Users (`anon`):** Tracked via a tamper-proof HMAC-signed `HttpOnly` cookie (`guest-quota.ts` storing `{ count, resetAt }`). Limited to **15 test runs per 24 hours** and **max 10 concurrency workers**.
- **Logged-In Users (`authenticated`):** Higher daily limits by `tier` (`free` default; `plus` / `pro` / admin-authorized `vip` in `v1.1+`; `role = 'admin'` has no limit) and **up to 50 concurrency workers**.

---

## 3. Environment Variables (`.env.example`)

Steps 1–4 run locally with **zero required environment variables**. A committed `.env.example` documents all variables needed once Step 5 and Vercel deployment are enabled:

```ini
# App Base URL (used by src/app/layout.tsx metadataBase)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Step 5: DataVane's Own Supabase Project (Auth & Saved Presets)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Step 5: Server-Only Secrets (NEVER prefix with NEXT_PUBLIC_)
ENCRYPTION_SECRET_KEY=64_hex_char_32_byte_key_for_aes_256_gcm
GUEST_COOKIE_SECRET=random_32_char_hmac_secret_for_guest_quota_cookie
```

---

## 4. Repository Ignore Rules (`.gitignore`)

In addition to standard Next.js ignores (`node_modules/`, `.next/`, `out/`), `.gitignore` MUST exclude:
- `.env` and `.env*.local` (keep `.env.example` tracked!)
- `.vs/` and `.vscode/` (prevents local IDE cache files like `slnx.sqlite` from entering Git)
