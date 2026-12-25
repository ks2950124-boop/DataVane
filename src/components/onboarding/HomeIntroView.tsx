"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Database,
  FunctionSquare,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { DataVaneLogo } from "@/components/icons/DataVaneLogo";
import { Badge } from "@/components/ui/Badge";
import { QuickStartBar } from "@/components/onboarding/QuickStartBar";
import { SimulatedWalkthrough } from "@/components/onboarding/SimulatedWalkthrough";

const SUPERPOWERS = [
  {
    href: "/workspace/rls",
    title: "RLS Policy Tester",
    description:
      "Simulate anon, authenticated, or custom roles + auth.uid() to catch silent 0-row blocks.",
    icon: ShieldCheck,
  },
  {
    href: "/workspace/functions",
    title: "SQL Function Tester",
    description:
      "Auto-generate typed inputs for public RPCs and assert expected outputs or errors.",
    icon: FunctionSquare,
  },
  {
    href: "/workspace/generator",
    title: "Smart Data Generator",
    description:
      "Insert FK-ordered fake rows with 5-row preview, .sql export, and 1-click batch undo.",
    icon: Database,
  },
  {
    href: "/workspace/concurrency",
    title: "Concurrency Tester",
    description:
      "Fire 2–50 simultaneous requests together to expose hidden race conditions and locks.",
    icon: Zap,
  },
] as const;

export function HomeIntroView() {
  const { theme } = useTheme();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      {/* Compact Hero + Quick-Start Bar */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DataVaneLogo size={36} />
          <Badge variant="safe">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SAFE · AUTO-ROLLBACK BY DEFAULT</span>
          </Badge>
        </div>

        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Test Supabase &amp; Postgres{" "}
            <span
              className={`bg-linear-to-r ${theme.brandGradient} bg-clip-text text-transparent`}
            >
              without breaking data
            </span>
          </h1>
          <p className={`text-sm sm:text-base leading-relaxed ${theme.textMuted}`}>
            Paste your Session Pooler URI to test RLS policies, SQL functions,
            FK-ordered fake data, and race conditions in seconds—zero login
            required.
          </p>
        </div>

        <div
          className={`rounded-xl border p-4 sm:p-5 ${theme.cardBg} ${theme.borderColor}`}
        >
          <QuickStartBar />
        </div>
      </section>

      {/* Simulated 3-Step Interactive Guide */}
      <SimulatedWalkthrough />

      {/* 4 Core Testing Superpowers */}
      <section aria-label="Core testing tools" className="space-y-3">
        <h2
          className={`text-xs font-semibold uppercase tracking-wider ${theme.textMuted}`}
        >
          4 Core Testing Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {SUPERPOWERS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={`group rounded-xl border p-4 transition-colors ${theme.cardBg} ${theme.borderColor} ${theme.hoverBg}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border ${theme.badgeColor}`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </span>
                    <h3 className="text-sm font-semibold">{tool.title}</h3>
                  </div>
                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${theme.textMuted}`}
                  />
                </div>
                <p
                  className={`mt-2.5 text-xs leading-relaxed ${theme.textMuted}`}
                >
                  {tool.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
