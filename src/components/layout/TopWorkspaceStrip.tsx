"use client";

import { useCallback, useMemo, type SubmitEvent } from "react";
import { ShieldCheck, AlertTriangle, Plug, Unplug, AlertCircle } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { useTransientUri } from "@/hooks/ui/useTransientUri";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { validateUri } from "@/utils/validate-uri";
import { getUriFeedback, URI_PLACEHOLDERS } from "@/utils/uri-feedback";
import type { DbTarget } from "@/lib/nav/navConfig";

interface TopWorkspaceStripProps {
  dbTarget: DbTarget;
}

export function TopWorkspaceStrip({ dbTarget }: TopWorkspaceStripProps) {
  const { appearance, theme } = useTheme();
  const {
    status,
    displayLabel,
    executionMode,
    errorMessage,
    setExecutionMode,
    connect,
    disconnect,
  } = useConnection();
  const { draftUri, setDraftUri, clearDraftUri } = useTransientUri();

  const isSafe = executionMode === "safe";
  const isLight = appearance === "light";
  const isRestoring = status === "restoring";
  const isConnected = status === "connected";
  const isConnecting = status === "connecting";

  const validation = useMemo(
    () => validateUri(draftUri, dbTarget),
    [draftUri, dbTarget]
  );

  const canConnect =
    validation.status === "valid" || validation.status === "warning";

  const handleConnect = useCallback(
    async (e: SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canConnect || isConnecting) return;

      const uriToConnect = draftUri;
      // Clear local URI state immediately on submit (never wait for response)
      clearDraftUri();
      await connect(uriToConnect);
    },
    [canConnect, isConnecting, draftUri, clearDraftUri, connect]
  );

  const feedback = getUriFeedback({ validation, status, errorMessage, draftUri });
  const isError = feedback?.tone === "error";

  const feedbackCardClasses = isError
    ? isLight
      ? "bg-white border-rose-300 text-rose-700"
      : "bg-slate-900/95 border-rose-500/40 text-rose-300"
    : isLight
      ? "bg-white border-amber-300 text-amber-800"
      : "bg-slate-900/95 border-amber-500/40 text-amber-300";

  return (
    <header
      className={`flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 lg:gap-4 px-4 lg:px-5 py-2.5 lg:py-0 lg:h-14 shrink-0 sticky top-14 lg:top-0 z-30 border-b backdrop-blur-md bg-linear-to-b ${theme.navGradient} ${theme.borderColor}`}
    >
      {/* Mobile Row 1 / Desktop Right: Safe / Normal mode switcher */}
      <div className="order-1 lg:order-2 flex items-center justify-between lg:justify-end gap-2 shrink-0">
        <Badge variant={isSafe ? "safe" : "normal"}>
          {isSafe ? (
            <ShieldCheck className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          <span>{isSafe ? "SAFE · ROLLBACK" : "NORMAL · COMMIT"}</span>
        </Badge>

        <Button
          type="button"
          variant="modeRun"
          size="sm"
          onClick={() => setExecutionMode(isSafe ? "normal" : "safe")}
        >
          <span>Switch to {isSafe ? "Normal" : "Safe"}</span>
        </Button>
      </div>

      {/* Mobile Rows 2-3 / Desktop Left: Restoring skeleton, Connected summary, OR URI input form */}
      {isRestoring ? (
        <div
          role="status"
          aria-label="Checking database session"
          className="order-2 lg:order-1 flex items-center gap-2.5 flex-1 min-w-0 animate-pulse"
        >
          <div className="h-6 w-24 rounded-full bg-slate-500/20 shrink-0" />
          <div className="h-4 w-48 max-w-full rounded bg-slate-500/15" />
        </div>
      ) : isConnected ? (
        <div className="order-2 lg:order-1 flex items-center justify-between lg:justify-start gap-2.5 flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <Badge variant="pass" className="shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Connected</span>
            </Badge>
            <span
              className={`font-mono text-xs truncate ${theme.textMuted}`}
              title={displayLabel ?? "Connected database"}
            >
              {displayLabel ?? "Connected database"}
            </span>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void disconnect()}
            className="shrink-0"
          >
            <Unplug className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </Button>
        </div>
      ) : (
        <form
          onSubmit={handleConnect}
          className="order-2 lg:order-1 relative flex flex-col lg:flex-row lg:items-center gap-2 flex-1 lg:max-w-2xl min-w-0"
        >
          {/* Mobile Row 2: Full-width Connection URI input + popover */}
          <div className="relative w-full lg:flex-1 min-w-0">
            <Input
              type="password"
              mono
              autoComplete="off"
              spellCheck={false}
              value={draftUri}
              onChange={(e) => setDraftUri(e.target.value)}
              placeholder={URI_PLACEHOLDERS[dbTarget]}
              aria-label="Database Connection URI"
            />

            {feedback && (
              <div
                role="status"
                className={`absolute left-0 top-full mt-2 w-full z-40 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs shadow-lg backdrop-blur-md overflow-hidden ${feedbackCardClasses}`}
              >
                {isError ? (
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium wrap-break-word">
                    {feedback.message}
                  </p>
                  {feedback.hint && (
                    <p className={`mt-0.5 break-all ${theme.textMuted}`}>
                      {feedback.hint}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Row 3: Connect button + status badge */}
          <div className="flex items-center justify-between lg:justify-start gap-2 shrink-0">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!canConnect || isConnecting}
              className="shrink-0"
            >
              <Plug className="w-3.5 h-3.5" />
              <span>{isConnecting ? "Connecting..." : "Connect"}</span>
            </Button>

            <Badge
              variant={
                status === "error" || validation.status === "error"
                  ? "fail"
                  : validation.status === "warning"
                    ? "normal"
                    : "muted"
              }
              className="shrink-0"
            >
              <span>
                {validation.status === "error"
                  ? "invalid uri"
                  : validation.status === "warning" && status === "disconnected"
                    ? "warning"
                    : status}
              </span>
            </Badge>
          </div>
        </form>
      )}
    </header>
  );
}
