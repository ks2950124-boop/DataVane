"use client";

import { createContext } from "react";
import type { AppearanceMode, ThemeStyle } from "@/lib/themes";

export interface ThemeContextValue {
  appearance: AppearanceMode;
  theme: ThemeStyle;
  setAppearance: (mode: AppearanceMode) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
