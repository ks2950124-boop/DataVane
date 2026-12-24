import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/context/ThemeProvider";
import { ConnectionProvider } from "@/context/ConnectionProvider";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DataVane — PostgreSQL & Supabase Testing Workspace",
  description:
    "Lightweight database testing tool for RLS policies, SQL functions, FK-aware test data generation, and concurrency race checks.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased font-sans`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ConnectionProvider>
            <AppShell>{children}</AppShell>
          </ConnectionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
