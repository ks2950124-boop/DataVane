import type { LucideIcon } from "lucide-react";
import {
    LayoutDashboard,
    ShieldCheck,
    Code2,
    Database,
    Zap,
    Settings,
} from "lucide-react";
import type { DropdownOption } from "@/components/ui/Dropdown";

export type DbTarget = "supabase" | "neon" | "postgresql" | "mysql";

export interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
}

export const DB_TARGET_OPTIONS: DropdownOption<DbTarget>[] = [
    {
        value: "supabase",
        label: "Supabase",
        description: "Auth, RLS & Postgres",
    },
    {
        value: "neon",
        label: "Neon",
        description: "Serverless Postgres",
        locked: true,
        badge: "Soon",
    },
    {
        value: "postgresql",
        label: "PostgreSQL",
        description: "Standard Postgres",
        locked: true,
        badge: "Soon",
    },
    {
        value: "mysql",
        label: "MySQL",
        description: "Standard MySQL",
        locked: true,
        badge: "Soon",
    },
];

export const TOOL_NAV_ITEMS: NavItem[] = [
    { label: "Overview", href: "/", icon: LayoutDashboard },
    { label: "RLS Tester", href: "/workspace/rls", icon: ShieldCheck },
    { label: "SQL Function", href: "/workspace/functions", icon: Code2 },
    { label: "Data Generator", href: "/workspace/generator", icon: Database },
    { label: "Concurrency", href: "/workspace/concurrency", icon: Zap },
];

export const SETTINGS_NAV_ITEM: NavItem = {
    label: "Settings",
    href: "/settings",
    icon: Settings,
};