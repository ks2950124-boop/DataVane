"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Pause,
  Play,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { getExecutionModeStyle } from "@/lib/themes";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface WalkthroughStep {
  id: number;
  shortTitle: string;
  headline: string;
  description: string;
}

// Structured as a clean array so future DB targets (Neon, MySQL, etc.) can plug in later.
const SUPABASE_STEPS: readonly WalkthroughStep[] = [
  {
    id: 0,
    shortTitle: "Copy Pooler URI",
    headline: "1. Copy Supabase Session Pooler URI",
    description:
      "In Supabase Dashboard, open Connect and copy the Session Pooler string (port 5432) for reliable IPv4 cloud connections.",
  },
  {
    id: 1,
    shortTitle: "Pick Role & Safe Mode",
    headline: "2. Pick Role, User & Safe Mode",
    description:
      "Simulate authenticated as user_2222 with Safe Mode enabled so every INSERT, UPDATE, or DELETE auto-rolls back.",
  },
  {
    id: 2,
    shortTitle: "Run & Catch Bugs",
    headline: "3. Run & Catch Silent RLS Blocks",
    description:
      "Execute in milliseconds and inspect affected row counts to catch silent 0-row Postgres RLS blocks immediately.",
  },
];

const CYCLE_MS = 4500;

export function SimulatedWalkthrough() {
  const { theme } = useTheme();
  const safeStyle = getExecutionModeStyle("safe");
  const [activeStep, setActiveStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % SUPABASE_STEPS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const current = SUPABASE_STEPS[activeStep];

  return (
    <section
      aria-label="Interactive walkthrough preview"
      className={`rounded-xl border p-5 space-y-4 transition-colors duration-300 ${theme.cardBg} ${theme.borderColor}`}
    >
      {/* Header & step selector pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {SUPABASE_STEPS.map((step) => {
            const isActive = step.id === activeStep;
            return (
              <Button
                key={step.id}
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => {
                  setActiveStep(step.id);
                  setAutoPlay(false);
                }}
                className={
                  isActive
                    ? `${theme.badgeColor} font-semibold`
                    : theme.textMuted
                }
              >
                <span className="font-mono">{step.id + 1}</span>
                <span>{step.shortTitle}</span>
              </Button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="xs"
          onClick={() => setAutoPlay((prev) => !prev)}
          aria-label={autoPlay ? "Pause walkthrough" : "Resume walkthrough"}
          className={`font-mono text-[11px] ${theme.textMuted}`}
        >
          {autoPlay ? (
            <>
              <Pause className="w-3 h-3" />
              <span>Auto</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3" />
              <span>Paused</span>
            </>
          )}
        </Button>
      </div>

      {/* Active step caption */}
      <div className="space-y-1">
        <h2 className="text-sm font-semibold">{current.headline}</h2>
        <p className={`text-xs leading-relaxed ${theme.textMuted}`}>
          {current.description}
        </p>
      </div>

      {/* Simulated mockup viewport (100% frontend Tailwind transitions, 0 API calls) */}
      <div
        className={`rounded-lg border p-4 min-h-36 flex flex-col justify-center gap-3 transition-all duration-300 ${theme.inputBg} ${theme.borderColor}`}
      >
        {activeStep === 0 && (
          <div className="space-y-2.5 transition-all duration-300">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={`font-medium ${theme.textMuted}`}>
                Supabase · Connect → Session Pooler
              </span>
              <Badge variant="pass">IPv4 · port 5432</Badge>
            </div>
            <div
              className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 font-mono text-xs ${theme.cardBg} ${theme.borderColor}`}
            >
              <span className="truncate">
                postgresql://postgres.ref:••••••@aws-0-region.pooler.supabase.com:5432/postgres
              </span>
              <Copy className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
            </div>
          </div>
        )}

        {activeStep === 1 && (
          <div className="space-y-2.5 transition-all duration-300">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-mono font-medium ${safeStyle.badgeColor}`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                SAFE · AUTO-ROLLBACK
              </span>
              <Badge variant="muted">DELETE · public.meals</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              <div className={`rounded-md border px-3 py-2 ${theme.cardBg} ${theme.borderColor}`}>
                <span className={theme.textMuted}>Role: </span>
                <span>authenticated</span>
              </div>
              <div className={`rounded-md border px-3 py-2 ${theme.cardBg} ${theme.borderColor}`}>
                <span className={theme.textMuted}>User: </span>
                <span>user_2222</span>
              </div>
            </div>
          </div>
        )}

        {activeStep === 2 && (
          <div className="space-y-2.5 transition-all duration-300">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="pass">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>PASS</span>
                </Badge>
                <span className="font-mono text-xs tabular-nums">14 ms</span>
              </div>
              <Badge variant="safe">Rolled Back</Badge>
            </div>
            <div
              className={`flex items-center gap-2 rounded-md border px-3 py-2 font-mono text-xs ${theme.cardBg} ${theme.borderColor}`}
            >
              <Terminal className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span className="wrap-break-word">
                Blocked (0 rows affected) · Expected Block matched safely
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
