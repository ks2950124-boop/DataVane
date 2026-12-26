# DataVane — Connection Security & Session Cookie Flow

- **Created Date:** 2026-12-26
- **Last Edit Date:** 2026-12-26

DataVane connects to user-supplied PostgreSQL databases without ever keeping raw passwords in global React state, `localStorage`, or `sessionStorage` (see [MISTAKES_LOG.md](../tracking/MISTAKES_LOG.md) M-001).

---

## 1. Security Model Summary

- **Transient URI Input (`useTransientUri.ts`):** Unsubmitted URIs stay in local component `<input type="password">` state only and are cleared immediately on submit, on `pagehide` (prevents `bfcache` retention), and after 3 minutes of inactivity.
- **Encrypted `HttpOnly` Session Cookie (`session-cookie.ts` + `encryption.ts`):** `POST /api/connect` tests the URI first (`SELECT 1`), then encrypts `{ uri, displayLabel, sessionKey, expiresAt }` with **AES-256-GCM** into cookie `datavane_conn` (`httpOnly: true`, `sameSite: "strict"`, `path: "/api"`, `secure` in production, no `Max-Age`).
- **Session Lifecycle:** Survives page refresh (`F5`) via `GET /api/session` (never returns the raw URI), clears when the browser closes, expires automatically after **2 hours** server-side, or clears immediately on `POST /api/disconnect`.
- **Short-Lived `pg.Client` (`client.ts`):** Every DB request opens a client, runs SQL, and always closes it in `finally`. Errors are scrubbed via `maskDatabaseUri()` before logging or returning to the client.
- **Platform Hardening:** Sliding-window rate limit (10 attempts / 60s per IP) on `POST /api/connect`, plus strict HTTP security headers (`CSP`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`) in `next.config.ts`.

---

## 2. Connect & Query Flows

### 2.1 Connect part
```mermaid
flowchart TD
    U["User pastes URI & clicks Connect"] --> C1["Clear local input immediately"]
    C1 --> API["POST /api/connect (Node.js Runtime)"]
    API --> RL{"Sliding-window rate limit OK?"}
    RL -->|No| E429["Return 429 Too Many Requests"]
    RL -->|Yes| PG["testPgConnection: open pg.Client, SELECT 1, close in finally"]
    PG --> OK{"Connection succeeded?"}
    OK -->|No| ERR["maskDatabaseUri & return 400 Safe Error"]
    OK -->|Yes| CK["AES-256-GCM encrypt & set HttpOnly Session Cookie (2h TTL)"]
    CK --> RES["Return { connected: true, displayLabel, sessionKey }"]
```

### 2.2 Query part & Disconnect
```mermaid
flowchart LR
    F5["Page Refresh (F5)"] --> SESS["GET /api/session"]
    SESS --> RESTORE["Restore displayLabel & sessionKey (never URI)"]

    RUN["Run Schema / Test API"] --> DEC["Decrypt Cookie -> withPgClient -> finally client.end()"]

    DISC["Click Disconnect"] --> POSTD["POST /api/disconnect -> maxAge=0 & clear SWR schema:* cache"]
```
