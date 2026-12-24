import type { AppearanceMode } from "@/lib/themes";

export const THEME_STORAGE_KEY = "datavane:appearance";
export const THEME_COOKIE_NAME = "datavane-theme";
export const DEFAULT_APPEARANCE: AppearanceMode = "datavane";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function isAppearanceMode(
  raw: string | null | undefined
): raw is AppearanceMode {
  return raw === "datavane" || raw === "light" || raw === "dark";
}

export function resolveAppearance(
  raw: string | null | undefined
): AppearanceMode {
  return isAppearanceMode(raw) ? raw : DEFAULT_APPEARANCE;
}

/**
 * Persists the non-sensitive UI theme in a cookie so SSR can match it on load.
 */
export function writeThemeCookie(mode: AppearanceMode): void {
  if (typeof document === "undefined") return;

  const secureFlag =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  // no repeated cookie
  document.cookie = `${THEME_COOKIE_NAME}=${mode}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax${secureFlag}`;
}