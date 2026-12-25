"use client";

import { useCallback, useMemo, useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Plug, AlertCircle, AlertTriangle } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { validateUri } from "@/utils/validate-uri";
import type { DbTarget } from "@/lib/nav/navConfig";

const PLACEHOLDERS: Record<DbTarget, string> = {
  supabase: "postgresql://postgres.ref:pass@aws-0-region.pooler.supabase.com:5432/postgres",
  neon: "postgresql://user:pass@ep-example.neon.tech/neondb?sslmode=require",
  postgresql: "postgresql://user:pass@host:5432/postgres",
  mysql: "mysql://user:pass@host:3306/database",
};

export function QuickStartBar() {
  const router = useRouter();
  const { appearance, theme } = useTheme();
  const { dbTarget, setConnectionUri } = useConnection();
  const [draftUri, setDraftUri] = useState("");

  const validation = useMemo(
    () => validateUri(draftUri, dbTarget),
    [draftUri, dbTarget]
  );

  const canLaunch =
    validation.status === "valid" || validation.status === "warning";
  const showFeedback =
    validation.status === "error" || validation.status === "warning";
  const isError = validation.status === "error";

  const handleLaunch = useCallback(
    (e: SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canLaunch) return;
      setConnectionUri(draftUri);
      router.push("/workspace/rls");
    },
    [canLaunch, draftUri, setConnectionUri, router]
  );

  const feedbackTone = isError
    ? appearance === "light"
      ? "bg-rose-50 border-rose-300 text-rose-700"
      : "bg-rose-950/40 border-rose-500/40 text-rose-300"
    : appearance === "light"
      ? "bg-amber-50 border-amber-300 text-amber-800"
      : "bg-amber-950/40 border-amber-500/40 text-amber-300";

  return (
    <div className="space-y-3">
      <form
        onSubmit={handleLaunch}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <div className="flex-1 min-w-0">
          <Input
            type="password"
            mono
            autoComplete="off"
            spellCheck={false}
            value={draftUri}
            onChange={(e) => setDraftUri(e.target.value)}
            placeholder={PLACEHOLDERS[dbTarget]}
            aria-label="Paste Database Connection URI"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!canLaunch}
          className="shrink-0"
        >
          <Plug className="w-4 h-4" />
          <span>Connect &amp; Launch</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      {showFeedback && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${feedbackTone}`}
        >
          {isError ? (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium wrap-break-word">{validation.message}</p>
            {validation.hint && (
              <p className={`mt-0.5 break-all ${theme.textMuted}`}>
                {validation.hint}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className={`text-xs ${theme.textMuted}`}>
          Recommended: Supabase{" "}
          <span className="font-mono">Session Pooler (port 5432)</span> · Safe
          Rollback enabled by default.
        </p>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => router.push("/workspace/rls")}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Explore Workspace First</span>
        </Button>
      </div>
    </div>
  );
}
