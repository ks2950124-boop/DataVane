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

const SESSION_CHANNEL_NAME = "datavane-session";

/** Notifies other open DataVane tabs to re-sync from /api/session (sends zero secrets). */
function broadcastSessionChange(): void {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(SESSION_CHANNEL_NAME);
  channel.postMessage({ type: "sync" });
  channel.close();
}

export function ConnectionProvider({ children }: { children: ReactNode }) {
  const { mutate } = useSWRConfig();

  const [dbTarget, setDbTarget] = useState<DbTarget>("supabase");
  const [status, setStatus] = useState<ConnectionStatus>("restoring");
  const [displayLabel, setDisplayLabel] = useState<string | null>(null);
  const [sessionKey, setSessionKey] = useState<string | null>(null);
  // Mode is never persisted: every new page load starts in Safe Mode.
  const [executionMode, setExecutionMode] = useState<ExecutionMode>("safe");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearSchemaCache = useCallback(async (): Promise<void> => {
    await mutate(
      (key) => typeof key === "string" && key.startsWith("schema:"),
      undefined,
      { revalidate: false }
    );
  }, [mutate]);

  const syncSession = useCallback(
    async (options?: { signal?: AbortSignal; resetMode?: boolean }) => {
      try {
        const res = await fetch("/api/session", {
          cache: "no-store",
          signal: options?.signal,
        });
        if (!res.ok) {
          setStatus("disconnected");
          return;
        }

        const data = (await res.json()) as SessionApiResponse;
        if (data.connected && data.displayLabel && data.sessionKey) {
          setDisplayLabel(data.displayLabel);
          setSessionKey(data.sessionKey);
          setStatus("connected");
          setErrorMessage(null);
        } else {
          setDisplayLabel(null);
          setSessionKey(null);
          setStatus("disconnected");
          setErrorMessage(null);
        }

        if (options?.resetMode) {
          setExecutionMode("safe");
          await clearSchemaCache();
        }
      } catch {
        // Ignore abort on unmount (e.g. React Strict Mode); fall back to disconnected on network error.
        if (!options?.signal?.aborted) {
          setStatus("disconnected");
        }
      }
    },
    [clearSchemaCache]
  );

  // Restore active session on mount/F5 and stay in sync when another tab connects or disconnects.
  useEffect(() => {
    const controller = new AbortController();
    void syncSession({ signal: controller.signal });

    if (typeof BroadcastChannel === "undefined") {
      return () => controller.abort();
    }

    const channel = new BroadcastChannel(SESSION_CHANNEL_NAME);
    channel.onmessage = () => {
      void syncSession({ resetMode: true });
    };

    return () => {
      controller.abort();
      channel.close();
    };
  }, [syncSession]);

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
        broadcastSessionChange();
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

    await clearSchemaCache();
    broadcastSessionChange();
  }, [clearSchemaCache]);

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
