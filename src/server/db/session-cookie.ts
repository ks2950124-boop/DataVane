import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { decryptSecret, encryptSecret } from "@/server/crypto/encryption";

const SESSION_COOKIE_NAME = "datavane_conn";
const SESSION_COOKIE_PATH = "/api";
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours server-side expiration

/** Header sent by frontend DB requests to prevent cross-tab DB mismatch. */
export const SESSION_KEY_HEADER = "x-datavane-session-key";

export interface ConnectionSession {
  uri: string;
  displayLabel: string;
  sessionKey: string;
  expiresAt: number;
}

export type SessionCheckResult =
  | { ok: true; session: ConnectionSession }
  | { ok: false; status: 401 | 409; error: string };

/** Builds a password-free label (e.g., user@host:port/db) for UI display. */
export function formatDisplayLabel(rawUri: string): string {
  try {
    const parsed = new URL(rawUri);
    const user = parsed.username ? `${decodeURIComponent(parsed.username)}@` : "";
    const port = parsed.port ? `:${parsed.port}` : "";
    const db = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";
    return `${user}${parsed.hostname}${port}${db}`;
  } catch {
    return "Connected database";
  }
}

/** Encrypts the DB URI and writes an HttpOnly session cookie (no Max-Age). */
export async function setConnectionSession(
  uri: string
): Promise<Omit<ConnectionSession, "uri">> {
  const session: ConnectionSession = {
    uri,
    displayLabel: formatDisplayLabel(uri),
    sessionKey: randomUUID(),
    expiresAt: Date.now() + SESSION_TTL_MS,
  };

  const token = encryptSecret(JSON.stringify(session));
  const cookieStore = await cookies();

  // Omitting maxAge/expires creates a browser Session Cookie:
  // survives page refresh (F5), cleared when the browser closes.
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: SESSION_COOKIE_PATH,
  });

  return {
    displayLabel: session.displayLabel,
    sessionKey: session.sessionKey,
    expiresAt: session.expiresAt,
  };
}

/** Reads, decrypts, and validates the session cookie. Returns null if missing/expired. */
export async function getConnectionSession(): Promise<ConnectionSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const plaintext = decryptSecret(token);
  if (!plaintext) return null;

  try {
    const parsed = JSON.parse(plaintext) as Partial<ConnectionSession>;
    if (
      typeof parsed.uri !== "string" ||
      typeof parsed.displayLabel !== "string" ||
      typeof parsed.sessionKey !== "string" ||
      typeof parsed.expiresAt !== "number"
    ) {
      return null;
    }

    if (Date.now() > parsed.expiresAt) return null;
    return parsed as ConnectionSession;
  } catch {
    return null;
  }
}

/**
 * Verifies the HttpOnly session cookie AND matches the client's X-DataVane-Session-Key header.
 * Prevents Tab 1 from accidentally querying Tab 2's newly connected database.
 */
export async function requireConnectionSession(
  request: Request
): Promise<SessionCheckResult> {
  const session = await getConnectionSession();
  if (!session) {
    return {
      ok: false,
      status: 401,
      error: "No active database session. Please connect a database first.",
    };
  }

  const clientKey = request.headers.get(SESSION_KEY_HEADER)?.trim();
  if (!clientKey || clientKey !== session.sessionKey) {
    return {
      ok: false,
      status: 409,
      error:
        "Active database connection changed in another tab. Please refresh this page to sync.",
    };
  }

  return { ok: true, session };
}

/** Clears the session cookie from the browser. */
export async function clearConnectionSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: SESSION_COOKIE_PATH,
    maxAge: 0,
  });
}
