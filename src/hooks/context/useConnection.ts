"use client";

import { useContext } from "react";
import {
  ConnectionContext,
  type ConnectionContextValue,
} from "@/context/ConnectionContext";

export function useConnection(): ConnectionContextValue {
  const context = useContext(ConnectionContext);
  if (!context) {
    throw new Error("useConnection must be used within a ConnectionProvider");
  }
  return context;
}
