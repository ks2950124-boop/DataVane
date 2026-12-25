"use client";

import { useCallback, useMemo, type SubmitEvent } from "react";
import { ShieldCheck, AlertTriangle, Plug, Unplug, AlertCircle } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { validateUri } from "@/utils/validate-uri";
import type { DbTarget } from "@/lib/nav/navConfig";

interface TopWorkspaceStripProps {
    dbTarget: DbTarget;
}

const URI_PLACEHOLDERS: Record<DbTarget, string> = {
    supabase: "postgresql://postgres.ref:pass@aws-0-region.pooler.supabase.com:5432/postgres",
    neon: "postgresql://user:pass@ep-example.neon.tech/neondb?sslmode=require",
    postgresql: "postgresql://user:pass@host:5432/postgres",
    mysql: "mysql://user:pass@host:3306/database",
};

/** Returns a password-free display label (e.g., host:port/db) for the connected bar. */
function formatDisplayLabel(rawUri: string): string {
    try {
        const parsed = new URL(rawUri);
        const port = parsed.port ? `:${parsed.port}` : "";
        const db = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";
        return `${parsed.hostname}${port}${db}`;
    } catch {
        return "Connected database";
    }
}

export function TopWorkspaceStrip({ dbTarget }: TopWorkspaceStripProps) {
    const { appearance, theme } = useTheme();
    const {
        connectionUri,
        executionMode,
        status,
        setConnectionUri,
        setExecutionMode,
        setStatus,
        disconnect,
    } = useConnection();

    const isSafe = executionMode === "safe";
    const isLight = appearance === "light";
    const isConnected = status === "connected";

    const validation = useMemo(
        () => validateUri(connectionUri, dbTarget),
        [connectionUri, dbTarget]
    );

    const displayLabel = useMemo(
        () => (isConnected ? formatDisplayLabel(connectionUri) : ""),
        [isConnected, connectionUri]
    );

    const canConnect =
        validation.status === "valid" || validation.status === "warning";

    const handleConnect = useCallback(
        (e: SubmitEvent<HTMLFormElement>) => {
            e.preventDefault();

            if (validation.status === "empty") return;
            if (validation.status === "error") {
                setStatus("error", validation.message);
                return;
            }

            // TODO: Call POST /api/schema here once Step 1 API route is ready.
            setStatus("connecting");
        },
        [validation, setStatus]
    );

    const showFeedback =
        !isConnected &&
        (validation.status === "error" || validation.status === "warning");

    const isError = validation.status === "error";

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

            {/* Mobile Rows 2-3 / Desktop Left: Connected summary OR URI input form */}
            {isConnected ? (
                <div className="order-2 lg:order-1 flex items-center justify-between lg:justify-start gap-2.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                        <Badge variant="pass" className="shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>Connected</span>
                        </Badge>
                        <span
                            className={`font-mono text-xs truncate ${theme.textMuted}`}
                            title={displayLabel}
                        >
                            {displayLabel}
                        </span>
                    </div>

                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={disconnect}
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
                            value={connectionUri}
                            onChange={(e) => setConnectionUri(e.target.value)}
                            placeholder={URI_PLACEHOLDERS[dbTarget]}
                            aria-label="Database Connection URI"
                        />

                        {showFeedback && (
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
                                        {validation.message}
                                    </p>
                                    {validation.hint && (
                                        <p className={`mt-0.5 break-all ${theme.textMuted}`}>
                                            {validation.hint}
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
                            disabled={!canConnect || status === "connecting"}
                            className="shrink-0"
                        >
                            <Plug className="w-3.5 h-3.5" />
                            <span>{status === "connecting" ? "Connecting..." : "Connect"}</span>
                        </Button>

                        <Badge
                            variant={
                                status === "error" || isError
                                    ? "fail"
                                    : validation.status === "warning"
                                        ? "normal"
                                        : "muted"
                            }
                            className="shrink-0"
                        >
                            {isError
                                ? "invalid uri"
                                : validation.status === "warning" && status === "disconnected"
                                    ? "warning"
                                    : status}
                        </Badge>
                    </div>
                </form>
            )}
        </header>
    );
}