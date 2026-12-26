"use client";

import { createContext } from "react";
import { type ExecutionMode } from "@/lib/themes";
import { type DbTarget } from "@/lib/nav/navConfig";

export type ConnectionStatus =
  | "restoring"
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

export interface ConnectionContextValue {
  dbTarget: DbTarget; // Defaults to "supabase" (shared across Sidebar, Strip & Intro page)
  status: ConnectionStatus;
  displayLabel: string | null; // Sanitized host label from server (never contains password)
  sessionKey: string | null; // Random non-sensitive ID used as the SWR schema cache key
  executionMode: ExecutionMode; // Defaults to "safe" (BEGIN ... ROLLBACK)
  errorMessage: string | null;
  setDbTarget: (target: DbTarget) => void;
  setExecutionMode: (mode: ExecutionMode) => void;
  connect: (uri: string) => Promise<boolean>;
  disconnect: () => Promise<void>;
}

export const ConnectionContext = createContext<ConnectionContextValue | null>(
  null
);
