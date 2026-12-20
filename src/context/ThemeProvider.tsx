"use client";

import { useMemo, type ReactNode } from "react";
import { ThemeContext, type ThemeContextValue } from "@/context/ThemeContext";
import { useLocalStorage } from "@/hooks/storage/useLocalStorage";
import { getThemeStyle, type AppearanceMode } from "@/lib/themes";

const THEME_STORAGE_KEY = "datavane:appearance";
const DEFAULT_APPEARANCE: AppearanceMode = "datavane";

function isAppearanceMode(raw: string | null): raw is AppearanceMode {
  return raw === "datavane" || raw === "light" || raw === "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useLocalStorage<AppearanceMode>(
    THEME_STORAGE_KEY,
    DEFAULT_APPEARANCE,
    isAppearanceMode
  );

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
