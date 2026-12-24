type DateInput = string | number | Date;

function toValidDate(value: DateInput): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function pad(num: number): string {
  return String(num).padStart(2, "0"); // add 0 in the left side until len(num) > 2
}

/**
 * Formats a date or ISO string as "YYYY-MM-DD HH:mm:ss" in local time.
 */
export function formatTimestamp(value: DateInput): string {
  const date = toValidDate(value);
  if (!date) return "—";

  const datePart = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const timePart = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

  return `${datePart} ${timePart}`;
}

/**
 * Formats a past timestamp as a short relative label (e.g. "2m ago").
 */
export function formatRelativeTime(
  value: DateInput,
  now: number = Date.now()
): string {
  const date = toValidDate(value);
  if (!date) return "—";

  const diffSeconds = Math.floor((now - date.getTime()) / 1000);
  if (diffSeconds < 5) return "just now";
  if (diffSeconds < 60) return `${diffSeconds}s ago`;

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return formatTimestamp(date).slice(0, 10);
}

/**
 * Formats execution duration in milliseconds (e.g. "14 ms" or "1.24 s").
 */
export function formatLatency(durationMs: number): string {
  if (!Number.isFinite(durationMs) || durationMs < 0) {
    return "—";
  }

  if (durationMs < 1000) {
    return `${Math.round(durationMs)} ms`;
  }

  return `${(durationMs / 1000).toFixed(2)} s`;
}