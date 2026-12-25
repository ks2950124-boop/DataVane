import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { ThemeProvider } from "@/context/ThemeProvider";
import { ConnectionProvider } from "@/context/ConnectionProvider";
import { AppShell } from "@/components/layout/AppShell";
import { THEME_COOKIE_NAME, resolveAppearance } from "@/lib/theme-storage";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const instant = false;

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "DataVane",
  title: {
    default: "DataVane — PostgreSQL & Supabase Testing Workspace",
    template: "%s | DataVane",
  },
  description:
    "Lightweight database testing tool for RLS policies, SQL functions, FK-aware test data generation, and concurrency race checks.",
  keywords: [
    "PostgreSQL",
    "Supabase",
    "RLS tester",
    "SQL function tester",
    "test data generator",
    "database concurrency testing",
  ],
  openGraph: {
    type: "website",
    siteName: "DataVane",
    title: "DataVane — PostgreSQL & Supabase Testing Workspace",
    description:
      "Test RLS policies, SQL functions, FK-aware fake data, and race conditions safely with rollback protection.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DataVane — PostgreSQL & Supabase Testing Workspace",
    description:
      "Test RLS policies, SQL functions, FK-aware fake data, and race conditions safely with rollback protection.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const initialAppearance = resolveAppearance(
    cookieStore.get(THEME_COOKIE_NAME)?.value
  );

  return (
    <html
      lang="en"
      translate="no"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased font-sans`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider initialAppearance={initialAppearance}>
          <ConnectionProvider>
            <AppShell>{children}</AppShell>
          </ConnectionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}