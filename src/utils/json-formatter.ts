export type JsonResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

/**
 * Safely parses a JSON string without throwing.
 * Useful for validating RLS payloads, custom JWTs, and function args.
 */
export function parseJson<T = unknown>(raw: string): JsonResult<T> { // turn to object
  const trimmed = raw.trim();

  if (!trimmed) {
    return { ok: false, error: "JSON input is empty." };
  }

  try {
    return { ok: true, value: JSON.parse(trimmed) as T };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid JSON syntax.",
    };
  }
}

/**
 * Validates and pretty-prints a JSON string for Textarea inputs.
 */
export function formatJson(raw: string, indent = 2): JsonResult<string> {
  const parsed = parseJson(raw);

  if (!parsed.ok) {
    return parsed;
  }

  return {
    ok: true,
    value: JSON.stringify(parsed.value, null, indent),
  };
}

/**
 * Formats any value (such as a Postgres JSONB column) for display without throwing.
 */
export function stringifyJsonSafe(value: unknown, indent = 2): string { // turn to string
  if (value === undefined) return "undefined";

  try {
    return JSON.stringify(value, null, indent);
  } catch {
    return String(value);
  }
}