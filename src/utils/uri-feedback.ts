import type { ConnectionStatus } from "@/context/ConnectionContext";
import type { DbTarget } from "@/lib/nav/navConfig";
import type { UriValidationResult } from "@/utils/validate-uri";

export const URI_PLACEHOLDERS: Record<DbTarget, string> = {
  supabase: "postgresql://postgres.ref:pass@aws-0-region.pooler.supabase.com:5432/postgres",
  neon: "postgresql://user:pass@ep-example.neon.tech/neondb?sslmode=require",
  postgresql: "postgresql://user:pass@host:5432/postgres",
  mysql: "mysql://user:pass@host:3306/database",
};

export interface UriFeedback {
  tone: "error" | "warning";
  message: string;
  hint?: string;
}

interface GetUriFeedbackParams {
  validation: UriValidationResult;
  status: ConnectionStatus;
  errorMessage: string | null;
  draftUri: string;
}

/** Resolves a single UI feedback banner from local URI validation or server errors. */
export function getUriFeedback({
  validation,
  status,
  errorMessage,
  draftUri,
}: GetUriFeedbackParams): UriFeedback | null {
  if (status === "connected") return null;

  if (validation.status === "error" || validation.status === "warning") {
    return {
      tone: validation.status,
      message: validation.message,
      hint: validation.hint,
    };
  }

  if (status === "error" && errorMessage && !draftUri) {
    return { tone: "error", message: errorMessage };
  }

  return null;
}
