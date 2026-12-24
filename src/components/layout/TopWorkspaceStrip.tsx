"use client";

import { ShieldCheck, AlertTriangle } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function TopWorkspaceStrip() {
    const { theme } = useTheme();
    const {
        connectionUri,
        executionMode,
        status,
        setConnectionUri,
        setExecutionMode,
    } = useConnection();

    const isSafe = executionMode === "safe";

    return (
        <header
            className={`hidden lg:flex items-center justify-between gap-4 h-14 px-5 shrink-0 sticky top-0 z-30 border-b backdrop-blur-md bg-linear-to-b ${theme.navGradient} ${theme.borderColor}`}
        >
            {/* Left: Connection URI input + status pill */}
            <div className="flex items-center gap-2.5 flex-1 max-w-xl min-w-0">
                <Input
                    type="password"
                    mono
                    value={connectionUri}
                    onChange={(e) => setConnectionUri(e.target.value)}
                    placeholder="postgresql://user:pass@host:5432/postgres"
                    aria-label="Database Connection URI"
                />
                <Badge
                    variant={
                        status === "connected"
                            ? "pass"
                            : status === "error"
                                ? "fail"
                                : "muted"
                    }
                    className="shrink-0"
                >
                    {status}
                </Badge>
            </div>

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