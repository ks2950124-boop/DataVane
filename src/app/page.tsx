import type { Metadata } from "next";
import { HomeIntroView } from "@/components/onboarding/HomeIntroView";

export const metadata: Metadata = {
  title: {
    absolute: "DataVane — Safe PostgreSQL & Supabase Testing Workspace",
  },
  description:
    "Paste a Supabase Session Pooler or Postgres URI to test RLS policies, SQL functions, FK-ordered fake data, and 2–50x race conditions with Safe Auto-Rollback—no login required.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    type: "website",
    siteName: "DataVane",
    title: "DataVane — Safe PostgreSQL & Supabase Testing Workspace",
    description:
      "Test RLS policies, SQL functions, FK-ordered fake data, and race conditions in seconds with automatic rollback protection.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DataVane — Safe PostgreSQL & Supabase Testing Workspace",
    description:
      "Test RLS policies, SQL functions, FK-ordered fake data, and race conditions in seconds with automatic rollback protection.",
  },
};

export default function HomePage() {
  return <HomeIntroView />;
}
