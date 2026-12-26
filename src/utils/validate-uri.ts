import type { DbTarget } from "@/lib/nav/navConfig";

export type UriValidationStatus = "empty" | "valid" | "warning" | "error";

export interface UriValidationResult {
  status: UriValidationStatus;
  message: string;
  hint?: string;
}

interface DbUriRule {
  label: string;
  protocols: string[];
  example: string;
  checkWarning?: (parsed: URL) => string | null;
}

const SUPABASE_DIRECT_HOST_PATTERN = /^db\.[a-z0-9-]+\.supabase\.co$/i;

const DB_URI_RULES: Record<DbTarget, DbUriRule> = {
  supabase: {
    label: "Supabase (PostgreSQL)",
    protocols: ["postgres:", "postgresql:"],
    example: "postgresql://postgres.ref:password@aws-0-region.pooler.supabase.com:5432/postgres",
    checkWarning: (parsed) =>
      SUPABASE_DIRECT_HOST_PATTERN.test(parsed.hostname)
        ? "Switch to the Session Pooler URI (*.pooler.supabase.com:5432) for reliable IPv4 connections."
        : null,
  },
  neon: {
    label: "Neon (PostgreSQL)",
    protocols: ["postgres:", "postgresql:"],
    example: "postgresql://user:password@ep-example.neon.tech/neondb?sslmode=require",
    checkWarning: (parsed) =>
      parsed.hostname.endsWith(".neon.tech") && !parsed.searchParams.has("sslmode")
        ? "Neon recommends adding ?sslmode=require to the connection URI."
        : null,
  },
  postgresql: {
    label: "PostgreSQL",
    protocols: ["postgres:", "postgresql:"],
    example: "postgresql://user:password@host:5432/database",
  },
  mysql: {
    label: "MySQL",
    protocols: ["mysql:", "mysql2:"],
    example: "mysql://user:password@host:3306/database",
  },
};

/**
 * Checks a pasted database URI on the client before calling /api/schema.
 * Never includes the raw URI or password in returned messages.
 */
export function validateUri(
  rawUri: string,
  target: DbTarget = "supabase"
): UriValidationResult {
  const trimmed = rawUri.trim();
  const rule = DB_URI_RULES[target];

  if (!trimmed) {
    return { status: "empty", message: "" };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return {
      status: "error",
      message: "This looks like a web or API URL, not a database URI.",
      hint: `Paste a ${rule.label} URI like: ${rule.example}`,
    };
  }

  // Check raw authority section (between "://" and first "/", "?", or "#")
  // for unencoded '@' or '%' inside user:password credentials.
  const schemeEnd = trimmed.indexOf("://");
  if (schemeEnd !== -1) {
    const afterScheme = trimmed.slice(schemeEnd + 3);
    const authority = afterScheme.split(/[/?#]/, 1)[0] ?? "";
    const atCount = (authority.match(/@/g) ?? []).length;

    if (atCount > 1) {
      return {
        status: "error",
        message: "Unencoded '@' detected in credentials (often inside the password).",
        hint: "URL-encode '@' in your password as '%40' (also: # -> %23, % -> %25).",
      };
    }

    if (atCount === 1) {
      const credentials = authority.slice(0, authority.indexOf("@"));
      if (/%(?![0-9a-fA-F]{2})/.test(credentials)) {
        return {
          status: "error",
          message: "Unencoded '%' detected in credentials (often inside the password).",
          hint: "URL-encode '%' in your password as '%25' (also: @ -> %40, # -> %23).",
        };
      }
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      status: "error",
      message: "Invalid URI format.",
      hint: `Expected format: ${rule.example} — Tip: URL-encode special password characters (@ -> %40, # -> %23, % -> %25).`,
    };
  }

  // '#' starts a URL fragment and truncates the host when left unencoded in passwords
  if (parsed.hash) {
    return {
      status: "error",
      message: "Unencoded '#' detected in URI (often inside the password).",
      hint: "URL-encode special characters in your password: # -> %23, @ -> %40, % -> %25, ? -> %3F.",
    };
  }

  // sample: using supabase but link: mysql://root:1234@localhost:3306/app
  if (!rule.protocols.includes(parsed.protocol)) {
    const allowed = rule.protocols.map((p) => `${p}//`).join(" or ");
    return {
      status: "error",
      message: `Unsupported protocol for ${rule.label}.`,
      hint: `Use a URI starting with ${allowed}.`,
    };
  }

  // sample: postgresql:///postgres
  if (!parsed.hostname) {
    return {
      status: "error",
      message: "Connection URI is missing a host name.",
      hint: `Expected format: ${rule.example}`,
    };
  }

  const warningHint = rule.checkWarning?.(parsed);
  if (warningHint) {
    return {
      status: "warning",
      message: `Connection warning for ${rule.label}.`,
      hint: warningHint,
    };
  }

  return {
    status: "valid",
    message: `${rule.label} URI format looks valid.`,
  };
}