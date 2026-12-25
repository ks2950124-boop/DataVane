import type { Metadata } from "next";
import { EmptyWorkspaceState } from "@/components/onboarding/EmptyWorkspaceState";

export const metadata: Metadata = {
  title: "Smart Data Generator",
  description:
    "Generate foreign-key-ordered fake Postgres data with 5-row preview, SQL export, and 1-click batch undo.",
};

export default function GeneratorWorkspacePage() {
  return (
    <EmptyWorkspaceState
      toolName="Smart Data Generator"
      toolDescription="Generate parent-first, foreign-key-ordered fake rows with a 5-row preview, .sql export, and 1-click batch undo."
    />
  );
}
