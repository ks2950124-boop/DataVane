"use client";

import { createContext } from "react";
import { type ExecutionMode } from "@/lib/themes";
import { type DbTarget } from "@/lib/nav/navConfig";

export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

export interface ConnectionContextValue {
  dbTarget: DbTarget; // Defaults to "supabase" (shared across Sidebar, Strip & Intro page)
  connectionUri: string; // In-memory only (never persisted — contains DB password)
  executionMode: ExecutionMode; // Defaults to "safe" (BEGIN ... ROLLBACK)
  status: ConnectionStatus;
  errorMessage: string | null;
  setDbTarget: (target: DbTarget) => void;
  setConnectionUri: (uri: string) => void;
  setExecutionMode: (mode: ExecutionMode) => void;
  setStatus: (status: ConnectionStatus, errorMessage?: string | null) => void;
  disconnect: () => void;
}

export const ConnectionContext = createContext<ConnectionContextValue | null>(
  null
);
