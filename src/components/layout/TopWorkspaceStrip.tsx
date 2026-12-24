"use client";

import { useCallback, useMemo, type SubmitEvent } from "react";
import { ShieldCheck, AlertTriangle, Plug, AlertCircle } from "lucide-react";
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
    supabase: "postgresql://postgres.ref:pass@aws-0-region.pooler.supabase.com:6543/postgres",
    neon: "postgresql://user:pass@ep-example.neon.tech/neondb?sslmode=require",
    postgresql: "postgresql://user:pass@host:5432/postgres",
    mysql: "mysql://user:pass@host:3306/database",
};

export function TopWorkspaceStrip({ dbTarget }: TopWorkspaceStripProps) {
    const { appearance, theme } = useTheme();
    const {
        connectionUri,
        executionMode,
        status,
        setConnectionUri,
        setExecutionMode,
        setStatus,
    } = useConnection();

    const isSafe = executionMode === "safe";
    const isLight = appearance === "light";

    const validation = useMemo(
        () => validateUri(connectionUri, dbTarget),
        [connectionUri, dbTarget]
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
        validation.status === "error" || validation.status === "warning";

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
            className={`hidden lg:flex items-center justify-between gap-4 h-14 px-5 shrink-0 sticky top-0 z-30 border-b backdrop-blur-md bg-linear-to-b ${theme.navGradient} ${theme.borderColor}`}
        >
            {/* Left: Connection URI form + floating validation popover */}
            <form
                onSubmit={handleConnect}
                className="relative flex items-center gap-2.5 flex-1 max-w-2xl min-w-0"
            >
                <div className="relative flex-1 min-w-0">
                    <Input
                        type="password"
                        mono
                        value={connectionUri}
                        onChange={(e) => setConnectionUri(e.target.value)}
                        placeholder={URI_PLACEHOLDERS[dbTarget]}
                        aria-label="Database Connection URI"
                    />

                    {showFeedback && (
                        <div
                            role="status"
                            className={`absolute left-0 top-full mt-2 w-full z-40 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs shadow-lg backdrop-blur-md ${feedbackCardClasses}`}
                        >
                            {isError ? (
                                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                            ) : (
                                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                            )}
                            <div className="min-w-0">
                                <p className="font-medium">{validation.message}</p>
                                {validation.hint && (
                                    <p className={`mt-0.5 ${theme.textMuted}`}>
                                        {validation.hint}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!canConnect || status === "connecting"}
                    className="shrink-0"
                >
                    <Plug className="w-3.5 h-3.5" />
                    {status === "connecting" ? "Connecting..." : "Connect"}
                </Button>

                <Badge
                    variant={
                        status === "connected"
                            ? "pass"
                            : status === "error" || isError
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
            </form>

            {/* Right: Safe / Normal mode switcher */}
            <div className="flex items-center gap-2 shrink-0">
                <Badge variant={isSafe ? "safe" : "normal"}>
                    {isSafe ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                    ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {isSafe ? "SAFE · ROLLBACK" : "NORMAL · COMMIT"}
                </Badge>

                <Button
                    type="button"
                    variant="modeRun"
                    size="sm"
                    onClick={() => setExecutionMode(isSafe ? "normal" : "safe")}
                >
                    Switch to {isSafe ? "Normal" : "Safe"}
                </Button>
            </div>
        </header>
    );
}