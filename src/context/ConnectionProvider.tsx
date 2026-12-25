"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { type ExecutionMode } from "@/lib/themes";
import { type DbTarget } from "@/lib/nav/navConfig";
import {
  ConnectionContext,
  type ConnectionContextValue,
  type ConnectionStatus,
} from "@/context/ConnectionContext";

export function ConnectionProvider({ children }: { children: ReactNode }) {
  const [dbTarget, setDbTarget] = useState<DbTarget>("supabase");
  // SECURITY: The URI contains a plain-text DB password.
  // Keep it in memory ONLY. Never write it to localStorage / sessionStorage / cookies.
  const [connectionUri, setUri] = useState("");
  // Mode is NOT persisted: every new page load starts in Safe Mode
  const [executionMode, setExecutionMode] = useState<ExecutionMode>("safe");
  const [status, setStatusState] = useState<ConnectionStatus>("disconnected");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const setStatus = useCallback(
    (next: ConnectionStatus, message: string | null = null) => {
      setStatusState(next);
      setErrorMessage(next === "error" ? message : null);
    },
    []
  );

  // A new URI must be verified again (e.g. by /api/schema)
  const setConnectionUri = useCallback(
    (uri: string) => {
      setUri(uri.trim());
      setStatus("disconnected");
    },
    [setStatus]
  );

  const disconnect = useCallback(() => {
    setUri("");
    setExecutionMode("safe");
    setStatus("disconnected");
  }, [setStatus]);

  // Auto-disconnect when leaving or reloading the website (also prevents bfcache retention)
  useEffect(() => {
    window.addEventListener("pagehide", disconnect);
    return () => window.removeEventListener("pagehide", disconnect);
  }, [disconnect]);

  const contextValue = useMemo<ConnectionContextValue>(
    () => ({
      dbTarget,
      connectionUri,
      executionMode,
      status,
      errorMessage,
      setDbTarget,
      setConnectionUri,
      setExecutionMode,
      setStatus,
      disconnect,
    }),
    [
      dbTarget,
      connectionUri,
      executionMode,
      status,
      errorMessage,
      setConnectionUri,
      setStatus,
      disconnect,
    ]
  );

  return (
    <ConnectionContext.Provider value={contextValue}>
      {children}
    </ConnectionContext.Provider>
  );
}
