"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { DesktopSidebar } from "@/components/layout/DesktopSidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { TopWorkspaceStrip } from "@/components/layout/TopWorkspaceStrip";

interface AppShellProps {
    children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
    const pathname = usePathname();
    const { theme } = useTheme();
    const { dbTarget, setDbTarget } = useConnection();
    const [collapsed, setCollapsed] = useState(false);
    const showWorkspaceStrip = pathname.startsWith("/workspace");

    return (
        <div
            className={`min-h-screen flex flex-col lg:flex-row bg-linear-to-b ${theme.ambientGradient} ${theme.textPrimary}`}
        >
            <DesktopSidebar
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((prev) => !prev)}
                dbTarget={dbTarget}
                onDbTargetChange={setDbTarget}
            />

            <div className="flex-1 flex flex-col min-w-0">
                <MobileNav dbTarget={dbTarget} onDbTargetChange={setDbTarget} />
                {showWorkspaceStrip && <TopWorkspaceStrip dbTarget={dbTarget} />}

                <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
            </div>
        </div>
    );
}