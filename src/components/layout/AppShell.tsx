"use client";

import { useState, type ReactNode } from "react";
import { useTheme } from "@/hooks/context/useTheme";
import { DesktopSidebar } from "@/components/layout/DesktopSidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { TopWorkspaceStrip } from "@/components/layout/TopWorkspaceStrip";
import type { DbTarget } from "@/lib/nav/navConfig";

interface AppShellProps {
    children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
    const { theme } = useTheme();
    const [collapsed, setCollapsed] = useState(false);
    const [dbTarget, setDbTarget] = useState<DbTarget>("supabase");

    return (
        <div
            className={`min-h-screen flex flex-col lg:flex-row ${theme.ambientGradient} ${theme.textPrimary}`}
        >
            <DesktopSidebar
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((prev) => !prev)}
                dbTarget={dbTarget}
                onDbTargetChange={setDbTarget}
            />

            <div className="flex-1 flex flex-col min-w-0">
                <MobileNav dbTarget={dbTarget} onDbTargetChange={setDbTarget} />
                <TopWorkspaceStrip />

                <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
            </div>
        </div>
    );
}