import { NextResponse, type NextRequest } from "next/server";
import { maskDatabaseUri } from "@/server/crypto/encryption";
import { testPgConnection } from "@/server/db/client";
import { setConnectionSession } from "@/server/db/session-cookie";
import { validateUri } from "@/utils/validate-uri";
import type { DbTarget } from "@/lib/nav/navConfig";

// Basic in-memory sliding-window rate limit per IP (resets on cold start; fine for MVP).
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 10;
const MAX_TRACKED_IPS = 500;
const rateBuckets = new Map<string, number[]>();
let lastPruneAt = 0;

/** Removes expired IP entries so the in-memory Map cannot grow without bound. */
function pruneExpiredBuckets(now: number): void {
  if (now - lastPruneAt < RATE_WINDOW_MS && rateBuckets.size <= MAX_TRACKED_IPS) {
    return;
  }
  lastPruneAt = now;

  for (const [ip, timestamps] of rateBuckets) {
    const active = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
    if (active.length === 0) {
      rateBuckets.delete(ip);
    } else {
      rateBuckets.set(ip, active);
    }
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  pruneExpiredBuckets(now);

  const recent = (rateBuckets.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_WINDOW_MS
  );

  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function getClientIp(request: NextRequest): string {
  // Prefer proxy-provided x-real-ip (e.g. Vercel) over client-spoofable x-forwarded-for[0].
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

const SUPPORTED_PG_TARGETS = new Set<DbTarget>(["supabase", "neon", "postgresql"]);

export async function POST(request: NextRequest) {
  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json(
      { error: "Too many connection attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: { uri?: unknown; dbTarget?: unknown };
  try {
    body = (await request.json()) as { uri?: unknown; dbTarget?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const uri = typeof body.uri === "string" ? body.uri.trim() : "";
  const target: DbTarget =
    typeof body.dbTarget === "string" &&
      SUPPORTED_PG_TARGETS.has(body.dbTarget as DbTarget)
      ? (body.dbTarget as DbTarget)
      : "supabase";

  const validation = validateUri(uri, target);
  if (validation.status === "empty" || validation.status === "error") {
    return NextResponse.json(
      { error: validation.message || "Please provide a valid PostgreSQL URI." },
      { status: 400 }
    );
  }

  try {
    // 1. Verify the URI actually connects before issuing a session cookie.
    await testPgConnection(uri);
    // 2. Encrypt URI into an HttpOnly session cookie and return safe metadata only.
    const session = await setConnectionSession(uri);

    return NextResponse.json({
      connected: true,
      displayLabel: session.displayLabel,
      sessionKey: session.sessionKey,
    });
  } catch (err) {
    const rawMessage =
      err instanceof Error ? err.message : "Failed to connect to database.";
    const safeMessage = maskDatabaseUri(rawMessage);
    console.error("[POST /api/connect] Connection failed:", safeMessage);

    return NextResponse.json(
      { error: `Connection failed: ${safeMessage}` },
      { status: 400 }
    );
  }
}
