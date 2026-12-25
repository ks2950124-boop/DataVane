import type { Metadata } from "next";
import { EmptyWorkspaceState } from "@/components/onboarding/EmptyWorkspaceState";

export const metadata: Metadata = {
  title: "RLS Policy Tester",
  description:
    "Simulate Postgres roles and auth.uid() to test Row-Level Security policies safely with automatic rollback.",
};

export default function RlsWorkspacePage() {
  return (
    <EmptyWorkspaceState
      toolName="RLS Policy Tester"
      toolDescription="Simulate anon, authenticated, service_role, or custom Postgres roles with auth.uid() to catch silent 0-row RLS blocks safely."
    />
  );
}
