"use client";

import { useState, type ReactNode } from "react";
import {
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Plug,
  ShieldCheck,
  Table2,
} from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface EmptyWorkspaceStateProps {
  toolName: string;
  toolDescription: string;
  children?: ReactNode;
}

const SETUP_STEPS = [
  "Open your Supabase project dashboard and click Connect.",
  "Select Session Pooler (port 5432) for reliable IPv4 connections.",
  "Paste the URI into the top bar above and click Connect.",
] as const;

const MOCK_SCHEMA_TABLES = [
  { name: "auth.users", columns: "id (uuid), email (text), created_at" },
  { name: "public.profiles", columns: "id (uuid FK), role (text), full_name" },
  { name: "public.meals", columns: "id (uuid), user_id (uuid FK), calories (int4)" },
] as const;

const MOCK_ROLES = ["anon", "authenticated", "service_role"] as const;

export function EmptyWorkspaceState({
  toolName,
  toolDescription,
  children,
}: EmptyWorkspaceStateProps) {
  const { theme } = useTheme();
  const { status } = useConnection();
  const [showMockSchema, setShowMockSchema] = useState(false);

  if (status === "connected") {
    return children ? <>{children}</> : null;
  }

  if (status === "restoring") {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-6 sm:p-7 space-y-4 animate-pulse ${theme.cardBg} ${theme.borderColor}`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-5 w-44 rounded bg-slate-500/20" />
            <div className="h-5 w-28 rounded-full bg-slate-500/20" />
          </div>
          <div className="h-4 w-3/4 rounded bg-slate-500/15" />
          <div className="h-24 w-full rounded-lg bg-slate-500/10" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      <section
        className={`rounded-xl border p-6 sm:p-7 space-y-6 ${theme.cardBg} ${theme.borderColor}`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Plug className="w-4 h-4 text-sky-400 shrink-0" />
              <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                {toolName}
              </h1>
            </div>
            <p className={`text-sm leading-relaxed ${theme.textMuted}`}>
              {toolDescription}
            </p>
          </div>
          <Badge variant="safe">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SAFE · ROLLBACK</span>
          </Badge>
        </div>

        {/* 3-Step Quick Checklist */}
        <div
          className={`rounded-lg border p-4 space-y-3 ${theme.inputBg} ${theme.borderColor}`}
        >
          <p className="text-xs font-semibold uppercase tracking-wider">
            Connect in 3 Quick Steps
          </p>
          <ol className="space-y-2.5">
            {SETUP_STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-2.5 text-xs sm:text-sm"
              >
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-full border font-mono text-[11px] shrink-0 mt-0.5 ${theme.badgeColor}`}
                >
                  {index + 1}
                </span>
                <span className={theme.textMuted}>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Optional Mock Schema Preview Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={`text-xs ${theme.textMuted}`}>
            Not ready to paste a URI yet? Preview a sample schema in memory.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setShowMockSchema((prev) => !prev)}
          >
            {showMockSchema ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Hide Mock Schema</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Preview UI with Mock Schema</span>
              </>
            )}
          </Button>
        </div>

        {/* Read-Only Mock Schema Preview (In-Memory Only) */}
        {showMockSchema && (
          <div
            className={`rounded-lg border p-4 space-y-4 ${theme.inputBg} ${theme.borderColor}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Database className="w-3.5 h-3.5 text-sky-400" />
                <span>Sample Schema Preview (Read-Only)</span>
              </div>
              <Badge variant="muted">3 tables · 3 roles</Badge>
            </div>

            <div className="space-y-2">
              {MOCK_SCHEMA_TABLES.map((table) => (
                <div
                  key={table.name}
                  className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 rounded-md border px-3 py-2 text-xs ${theme.cardBg} ${theme.borderColor}`}
                >
                  <span className="inline-flex items-center gap-1.5 font-mono font-medium">
                    <Table2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    {table.name}
                  </span>
                  <span className={`font-mono ${theme.textMuted}`}>
                    {table.columns}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className={theme.textMuted}>Detected roles:</span>
              {MOCK_ROLES.map((role) => (
                <Badge key={role} variant="muted" className="font-mono">
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
