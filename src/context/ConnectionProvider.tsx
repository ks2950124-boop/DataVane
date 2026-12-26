"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSWRConfig } from "swr";
import { type ExecutionMode } from "@/lib/themes";
import { type DbTarget } from "@/lib/nav/navConfig";
import {
  ConnectionContext,
  type ConnectionContextValue,
  type ConnectionStatus,
} from "@/context/ConnectionContext";

interface SessionApiResponse {
  connected?: boolean;
  displayLabel?: string | null;
  sessionKey?: string | null;
  error?: string;
}

export function ConnectionProvider({ children }: { children: ReactNode }) {
  const { mutate } = useSWRConfig();

  const [dbTarget, setDbTarget] = useState<DbTarget>("supabase");
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [displayLabel, setDisplayLabel] = useState<string | null>(null);
  const [sessionKey, setSessionKey] = useState<string | null>(null);
  // Mode is never persisted: every new page load starts in Safe Mode.
  const [executionMode, setExecutionMode] = useState<ExecutionMode>("safe");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Restore active session after page refresh (F5) via HttpOnly session cookie.
  useEffect(() => {
    const controller = new AbortController(); // interrupt request 

    async function restoreSession() {
      try {
        const res = await fetch("/api/session", {
          cache: "no-store",
          signal: controller.signal, // listen the if the component vanish, if true -> interrupt http request
        });
        if (!res.ok) return;

        const data = (await res.json()) as SessionApiResponse;
        if (data.connected && data.displayLabel && data.sessionKey) {
          setDisplayLabel(data.displayLabel);
          setSessionKey(data.sessionKey);
          setStatus("connected");
          setErrorMessage(null);
        }
      } catch {
        // Ignore abort or transient network errors on initial restore
      }
    }

    void restoreSession();
    return () => controller.abort();
  }, []);

  const connect = useCallback(
    async (rawUri: string): Promise<boolean> => {
      const uri = rawUri.trim();
      if (!uri) return false;

      setStatus("connecting");
      setErrorMessage(null);

      try {
        const res = await fetch("/api/connect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ uri, dbTarget }),
        });

        const data = (await res.json()) as SessionApiResponse;
        if (!res.ok || !data.connected || !data.displayLabel || !data.sessionKey) {
          setStatus("error");
          setErrorMessage(data.error ?? "Failed to connect to database.");
          return false;
        }

        setDisplayLabel(data.displayLabel);
        setSessionKey(data.sessionKey);
        setStatus("connected");
        setErrorMessage(null);
        return true;
      } catch {
        setStatus("error");
        setErrorMessage("Network error while connecting to server.");
        return false;
      }
    },
    [dbTarget]
  );

  const disconnect = useCallback(async (): Promise<void> => {
    try {
      await fetch("/api/disconnect", { method: "POST", cache: "no-store" });
    } catch {
      // Still clear client state even if the network request fails
    }

    setDisplayLabel(null);
    setSessionKey(null);
    setExecutionMode("safe");
    setStatus("disconnected");
    setErrorMessage(null);

    // Clear any cached schema metadata from SWR memory
    await mutate(
      (key) => typeof key === "string" && key.startsWith("schema:"),
      undefined,
      { revalidate: false }
    );
  }, [mutate]);

  const contextValue = useMemo<ConnectionContextValue>(
    () => ({
      dbTarget,
      status,
      displayLabel,
      sessionKey,
      executionMode,
      errorMessage,
      setDbTarget,
      setExecutionMode,
      connect,
      disconnect,
    }),
    [
      dbTarget,
      status,
      displayLabel,
      sessionKey,
      executionMode,
      errorMessage,
      connect,
      disconnect,
    ]
  );

  return (
    <ConnectionContext.Provider value={contextValue}>
      {children}
    </ConnectionContext.Provider>
  );
}
