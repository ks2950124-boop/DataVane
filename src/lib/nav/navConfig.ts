import type { LucideIcon } from "lucide-react";
import {
    Compass,
    ShieldCheck,
    Code2,
    Database,
    Zap,
    Settings,
} from "lucide-react";
import type { DropdownOption } from "@/components/ui/Dropdown";
import { DbBrandIcon } from "@/components/icons/DbBrandIcon";
import { createElement } from "react";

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
        icon: createElement(DbBrandIcon, { brand: "supabase", size: 16 })
    },
    {
        value: "neon",
        label: "Neon",
        description: "Serverless Postgres",
        icon: createElement(DbBrandIcon, { brand: "neon", size: 16 }),
        locked: true,
        badge: "Soon",
    },
    {
        value: "postgresql",
        label: "PostgreSQL",
        description: "Standard Postgres",
        icon: createElement(DbBrandIcon, { brand: "postgresql", size: 16 }),
        locked: true,
        badge: "Soon",
    },
    {
        value: "mysql",
        label: "MySQL",
        description: "Standard MySQL",
        icon: createElement(DbBrandIcon, { brand: "mysql", size: 16 }),
        locked: true,
        badge: "Soon",
    },
];

export const GET_STARTED_NAV_ITEM: NavItem = {
    label: "Get Started",
    href: "/",
    icon: Compass,
};

export const TOOL_NAV_ITEMS: NavItem[] = [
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