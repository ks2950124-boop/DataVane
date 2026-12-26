"use client";

import { useCallback, useMemo, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Plug, Unplug, AlertCircle, AlertTriangle } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { useTransientUri } from "@/hooks/ui/useTransientUri";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { validateUri } from "@/utils/validate-uri";
import { getUriFeedback, URI_PLACEHOLDERS } from "@/utils/uri-feedback";

export function QuickStartBar() {
  const router = useRouter();
  const { appearance, theme } = useTheme();
  const { dbTarget, status, displayLabel, errorMessage, connect, disconnect } =
    useConnection();
  const { draftUri, setDraftUri, clearDraftUri } = useTransientUri();

  const isConnected = status === "connected";
  const isConnecting = status === "connecting";

  const validation = useMemo(
    () => validateUri(draftUri, dbTarget),
    [draftUri, dbTarget]
  );

  const canLaunch =
    validation.status === "valid" || validation.status === "warning";
  const feedback = getUriFeedback({ validation, status, errorMessage, draftUri });
  const isError = feedback?.tone === "error";

  const handleLaunch = useCallback(
    async (e: SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canLaunch || isConnecting) return;

      const uriToConnect = draftUri;
      // Clear local URI state immediately on submit (never wait for response)
      clearDraftUri();
      const connected = await connect(uriToConnect);
      if (connected) {
        router.push("/workspace/rls");
      }
    },
    [canLaunch, isConnecting, draftUri, clearDraftUri, connect, router]
  );

  const feedbackTone = isError
    ? appearance === "light"
      ? "bg-rose-50 border-rose-300 text-rose-700"
      : "bg-rose-950/40 border-rose-500/40 text-rose-300"
    : appearance === "light"
      ? "bg-amber-50 border-amber-300 text-amber-800"
      : "bg-amber-950/40 border-amber-500/40 text-amber-300";

  if (isConnected) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 bg-emerald-500/5 border-emerald-500/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <Badge variant="pass" className="shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Connected</span>
          </Badge>
          <span
            className={`font-mono text-xs truncate ${theme.textPrimary}`}
            title={displayLabel ?? "Connected database"}
          >
            {displayLabel ?? "Connected database"}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => router.push("/workspace/rls")}
          >
            <span>Open Workspace</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void disconnect()}
          >
            <Unplug className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </Button>
        </div>
      </div>
    );
  }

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
            placeholder={URI_PLACEHOLDERS[dbTarget]}
            aria-label="Paste Database Connection URI"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!canLaunch || isConnecting}
          className="shrink-0"
        >
          <Plug className="w-4 h-4" />
          <span>{isConnecting ? "Connecting..." : "Connect & Launch"}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      {feedback && (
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
            <p className="font-medium wrap-break-word">{feedback.message}</p>
            {feedback.hint && (
              <p className={`mt-0.5 break-all ${theme.textMuted}`}>
                {feedback.hint}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className={`text-xs ${theme.textMuted}`}>
          Recommended: Supabase{" "}
          <span className="font-mono">Session Pooler (port 5432)</span> · Encode
          special password chars (<span className="font-mono">@ → %40</span>,{" "}
          <span className="font-mono"># → %23</span>,{" "}
          <span className="font-mono">% → %25</span>).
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
