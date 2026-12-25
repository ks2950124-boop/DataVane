import type { Metadata } from "next";
import { EmptyWorkspaceState } from "@/components/onboarding/EmptyWorkspaceState";

export const metadata: Metadata = {
  title: "SQL Function Tester",
  description:
    "Auto-detect public SQL functions and Supabase RPC parameters to verify expected return values or errors.",
};

export default function FunctionsWorkspacePage() {
  return (
    <EmptyWorkspaceState
      toolName="SQL Function Tester"
      toolDescription="Select any public SQL function or Supabase RPC, fill auto-generated typed arguments, and assert expected outputs or errors."
    />
  );
}
