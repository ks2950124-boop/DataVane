import type { Metadata } from "next";
import { EmptyWorkspaceState } from "@/components/onboarding/EmptyWorkspaceState";

export const metadata: Metadata = {
  title: "Concurrency Tester",
  description:
    "Release 2 to 50 simultaneous Postgres requests together to detect race conditions, deadlocks, and lock timeouts.",
};

export default function ConcurrencyWorkspacePage() {
  return (
    <EmptyWorkspaceState
      toolName="Concurrency Tester"
      toolDescription="Fire 2–50 simultaneous requests together to surface hidden race conditions, deadlocks, and constraint failures."
    />
  );
}
