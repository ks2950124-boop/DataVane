"use client";

import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { getExecutionModeStyle } from "@/lib/themes";

export default function HomePage() {
  const { appearance, theme, setAppearance } = useTheme(); // leverage useTheme to get the provider value
  const safeStyle = getExecutionModeStyle("safe");

  return (
    <main
      className={`flex-1 min-w-0 overflow-x-hidden bg-gradient-to-b ${theme.ambientGradient} ${theme.textPrimary} flex items-center justify-center p-6`}
    >
      <div
        className={`max-w-xl w-full rounded-xl border p-8 ${theme.cardBg} ${theme.borderColor} space-y-5 transition-colors duration-200`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Image
              src="/datavane-icon.svg"
              alt="DataVane Logo"
              width={40}
              height={40}
              priority
            />
            <span className="text-2xl font-bold tracking-tight">
              Data
              <span
                className={`bg-gradient-to-r ${theme.brandGradient} bg-clip-text text-transparent`}
              >
                Vane
              </span>
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-mono font-medium ${safeStyle.badgeColor}`}
          >
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
            SAFE · ROLLBACK
          </span>
        </div>

        <p className={`text-sm leading-relaxed ${theme.textMuted}`}>
          ThemeContext active (`{appearance}`). Test live `localStorage` theme
          switching:
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {(["datavane", "light", "dark"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAppearance(mode)}
              className={`rounded-lg px-3.5 py-2 text-xs font-mono font-medium transition cursor-pointer outline-none ${appearance === mode
                  ? theme.buttonPrimary
                  : `${theme.inputBg} ${theme.textPrimary} border ${theme.borderColor} ${theme.hoverBg}`
                }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
