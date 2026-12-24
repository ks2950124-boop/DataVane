"use client";

import { useCallback, useEffect, useMemo, type ReactNode } from "react";
import { ThemeContext, type ThemeContextValue } from "@/context/ThemeContext";
import { useLocalStorage } from "@/hooks/storage/useLocalStorage";
import { getThemeStyle, type AppearanceMode } from "@/lib/themes";
import {
  DEFAULT_APPEARANCE,
  THEME_STORAGE_KEY,
  isAppearanceMode,
  writeThemeCookie,
} from "@/lib/theme-storage";

interface ThemeProviderProps {
  children: ReactNode;
  initialAppearance?: AppearanceMode;
}

export function ThemeProvider({
  children,
  initialAppearance = DEFAULT_APPEARANCE,
}: ThemeProviderProps) {
  const [appearance, setStoredAppearance] = useLocalStorage<AppearanceMode>(
    THEME_STORAGE_KEY,
    initialAppearance,
    isAppearanceMode
  );

  const setAppearance = useCallback(
    (next: AppearanceMode) => {
      setStoredAppearance(next);
      writeThemeCookie(next);
    },
    [setStoredAppearance]
  );

  // Keep cookie synced on initial drift (e.g. existing localStorage) or cross-tab changes
  useEffect(() => {
    writeThemeCookie(appearance);
  }, [appearance]);

  const theme = useMemo(() => getThemeStyle(appearance), [appearance]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({ appearance, theme, setAppearance }),
    [appearance, theme, setAppearance]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <div
        className={`min-h-full flex-1 flex flex-col transition-colors duration-200 ${theme.pageBg} ${theme.textPrimary}`}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}