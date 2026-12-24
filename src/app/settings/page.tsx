"use client";

import { useState } from "react";
import { Check, ShieldCheck, AlertTriangle, Trash2, RotateCcw } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import {
  themeStyles,
  getExecutionModeStyle,
  type AppearanceMode,
} from "@/lib/themes";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const THEME_OPTIONS: {
  mode: AppearanceMode;
  title: string;
  description: string;
}[] = [
    {
      mode: "datavane",
      title: "DataVane",
      description: "Deep maritime sapphire (default)",
    },
    {
      mode: "light",
      title: "Light",
      description: "Clean high-contrast daylight",
    },
    {
      mode: "dark",
      title: "Dark",
      description: "Neutral carbon monochrome",
    },
  ];

export default function SettingsPage() {
  const { appearance, theme, setAppearance } = useTheme();
  const { executionMode, setExecutionMode } = useConnection();
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2500);
  };

  const handleClearPresets = () => {
    if (typeof window === "undefined") return;
    // Keep theme preference; clear saved workspace presets
    Object.keys(window.localStorage).forEach((key) => {
      if (key.startsWith("datavane:") && key !== "datavane:appearance") {
        window.localStorage.removeItem(key);
      }
    });
    showNotice("Local test presets cleared.");
  };

  const handleClearSchemaCache = () => {
    if (typeof window === "undefined") return;
    window.sessionStorage.clear();
    showNotice("Cached database schemas cleared.");
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <header className="space-y-1">
        <h1 className={`text-2xl font-bold tracking-tight ${theme.textPrimary}`}>
          Settings
        </h1>
        <p className={`text-sm ${theme.textMuted}`}>
          Customize DataVane appearance, execution safety defaults, and local browser cache.
        </p>
      </header>

      {/* 1. Appearance Theme Cards */}
      <section className="space-y-3">
        <div>
          <h2 className={`text-base font-semibold ${theme.textPrimary}`}>
            Appearance
          </h2>
          <p className={`text-xs ${theme.textMuted}`}>
            Choose a color theme. Saved automatically in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {THEME_OPTIONS.map(({ mode, title, description }) => {
            const preview = themeStyles[mode];
            const isSelected = appearance === mode;

            return (
              <button
                key={mode}
                type="button"
                onClick={() => setAppearance(mode)}
                className={`text-left rounded-xl border p-4 transition cursor-pointer outline-none focus:outline-none ${theme.cardBg} ${isSelected
                  ? "border-sky-400 ring-2 ring-sky-400/30"
                  : `${theme.borderColor} ${theme.hoverBg}`
                  }`}
              >
                {/* Mini Theme Preview */}
                <div
                  className={`h-20 rounded-lg border p-2.5 mb-3 flex flex-col justify-between ${preview.pageBg} ${preview.borderColor}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`h-2.5 w-14 rounded-full bg-linear-to-r ${preview.brandGradient}`}
                    />
                    <span
                      className={`h-2.5 w-6 rounded-full border ${preview.badgeColor}`}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div
                      className={`h-3 w-full rounded border ${preview.cardBg} ${preview.borderColor}`}
                    />
                    <div
                      className={`h-2.5 w-2/3 rounded border ${preview.inputBg} ${preview.borderColor}`}
                    />
                  </div>
                </div>

                {/* Label */}
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-semibold ${theme.textPrimary}`}>
                    {title}
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400">
                      <Check className="w-3.5 h-3.5" />
                      Active
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-1 ${theme.textMuted}`}>
                  {description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Workspace Safety & Cache Controls */}
      <section className="space-y-4">
        <div>
          <h2 className={`text-base font-semibold ${theme.textPrimary}`}>
            Workspace Safety &amp; Cache
          </h2>
          <p className={`text-xs ${theme.textMuted}`}>
            Control how SQL tests execute and manage local browser storage.
          </p>
        </div>

        {/* Execution Mode Card */}
        <div
          className={`rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${theme.cardBg} ${theme.borderColor}`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${theme.textPrimary}`}>
                Execution Mode
              </span>
              <Badge variant={executionMode === "safe" ? "safe" : "normal"}>
                {executionMode === "safe" ? "SAFE · ROLLBACK" : "NORMAL · COMMIT"}
              </Badge>
            </div>
            <p className={`text-xs ${theme.textMuted}`}>
              Safe Mode wraps every test in a transaction and rolls back changes automatically.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              variant={executionMode === "safe"
                ? "modeRun"
                : "secondary"}
              onClick={() => setExecutionMode("safe")}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Safe
            </Button>
            <Button
              type="button"
              size="sm"
              variant={executionMode === "normal"
                ? "modeRun"
                : "secondary"}
              onClick={() => setExecutionMode("normal")}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Normal
            </Button>
          </div>
        </div>

        {/* Cache & Presets Card */}
        <div
          className={`rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${theme.cardBg} ${theme.borderColor}`}
        >
          <div className="space-y-1">
            <span className={`text-sm font-semibold ${theme.textPrimary}`}>
              Local Cache &amp; Saved Presets
            </span>
            <p className={`text-xs ${theme.textMuted}`}>
              Clear cached database schemas or reset saved test input presets stored in this browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleClearSchemaCache}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Schema Cache
            </Button>
            <Button
              type="button"
              size="sm"
              variant="danger"
              onClick={handleClearPresets}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Local Presets
            </Button>
          </div>
        </div>

        {notice && (
          <p className="text-xs font-mono text-emerald-400">{notice}</p>
        )}
      </section>
    </div>
  );
}