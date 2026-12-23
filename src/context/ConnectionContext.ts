"use client";

import { createContext } from "react";
import { type ExecutionMode } from "@/lib/themes";

export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

export interface ConnectionContextValue {
  connectionUri: string; // In-memory only (never persisted — contains DB password)
  executionMode: ExecutionMode; // Defaults to "safe" (BEGIN ... ROLLBACK)
  status: ConnectionStatus;
  errorMessage: string | null;
  setConnectionUri: (uri: string) => void;
  setExecutionMode: (mode: ExecutionMode) => void;
  setStatus: (status: ConnectionStatus, errorMessage?: string | null) => void;
  disconnect: () => void;
}

export const ConnectionContext = createContext<ConnectionContextValue | null>(
  null
);
