"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";
import { useViewport } from "@/hooks/ui/useViewport";
import { DataVaneLogo } from "@/components/icons/DataVaneLogo";
import { Dropdown } from "@/components/ui/Dropdown";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  DB_TARGET_OPTIONS,
  GET_STARTED_NAV_ITEM,
  SETTINGS_NAV_ITEM,
  TOOL_NAV_ITEMS,
  type DbTarget,
} from "@/lib/nav/navConfig";

interface DesktopSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  dbTarget: DbTarget;
  onDbTargetChange: (target: DbTarget) => void;
}

export function DesktopSidebar({
  collapsed,
  onToggleCollapse,
  dbTarget,
  onDbTargetChange,
}: DesktopSidebarProps) {
  const pathname = usePathname();
  const { theme } = useTheme();
  const { canHover } = useViewport();

  const GetStartedIcon = GET_STARTED_NAV_ITEM.icon;
  const isGetStartedActive = pathname === GET_STARTED_NAV_ITEM.href;
  const SettingsIcon = SETTINGS_NAV_ITEM.icon;
  const isSettingsActive = pathname === SETTINGS_NAV_ITEM.href;

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r backdrop-blur-md transition-[width] duration-150 overflow-hidden overflow-x-hidden whitespace-nowrap select-none bg-linear-to-b ${theme.navGradient} ${theme.borderColor} ${collapsed ? "w-17" : "w-64"
        }`}
    >
      {/* Brand Header */}
      <div
        className={`flex shrink-0 border-b ${theme.borderColor} ${collapsed
          ? "flex-col items-center justify-center gap-2 py-3 px-2"
          : "h-14 items-center justify-between px-4"
          }`}
      >
        <Link
          href="/"
          aria-label="DataVane Home"
          className="flex items-center gap-2.5 min-w-0"
        >
          <DataVaneLogo size={28} showWordmark={!collapsed} />
        </Link>

        <Button
          type="button"
          variant="secondary"
          size="xs"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="p-1.5 border-transparent bg-transparent"
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Database Target Dropdown (hidden when collapsed to avoid crowding) */}
      {!collapsed && (
        <div className={`px-3 py-3 border-b ${theme.borderColor}`}>
          <p className={`text-[11px] font-medium uppercase tracking-wider mb-1.5 px-1 ${theme.textMuted}`}>
            Target
          </p>
          <Dropdown<DbTarget>
            value={dbTarget}
            options={DB_TARGET_OPTIONS}
            onChange={onDbTargetChange}
            ariaLabel="Database target"
          />
        </div>
      )}

      {/* Navigation: Get Started (standalone) + Core Tools */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-1">
        <Link
          href={GET_STARTED_NAV_ITEM.href}
          title={collapsed && canHover ? GET_STARTED_NAV_ITEM.label : undefined}
          className={`relative flex items-center rounded-lg text-sm transition-colors ${collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-2.5 px-3 py-2"
            } ${isGetStartedActive
              ? `${theme.badgeColor} font-semibold`
              : `${theme.textMuted} ${theme.hoverBg}`
            }`}
        >
          {isGetStartedActive && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-linear-to-b from-sky-400 to-teal-400" />
          )}
          <GetStartedIcon className="w-4.5 h-4.5 shrink-0" />
          {!collapsed && <span className="truncate">{GET_STARTED_NAV_ITEM.label}</span>}
        </Link>

        <div className={`my-2.5 border-t ${theme.borderColor}`} />

        {!collapsed && (
          <p className={`text-[11px] font-medium uppercase tracking-wider mb-1.5 px-2.5 ${theme.textMuted}`}>
            Tools
          </p>
        )}

        {TOOL_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed && canHover ? item.label : undefined}
              className={`relative flex items-center rounded-lg text-sm transition-colors ${collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-2.5 px-3 py-2"
                } ${isActive
                  ? `${theme.badgeColor} font-semibold`
                  : `${theme.textMuted} ${theme.hoverBg}`
                }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-linear-to-b from-sky-400 to-teal-400" />
              )}
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Utilities: Settings & Guest Quota */}
      <div className={`p-2 border-t space-y-2 ${theme.borderColor}`}>
        <Link
          href={SETTINGS_NAV_ITEM.href}
          title={collapsed && canHover ? SETTINGS_NAV_ITEM.label : undefined}
          className={`relative flex items-center rounded-lg text-sm transition-colors ${collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-2.5 px-3 py-2"
            } ${isSettingsActive
              ? `${theme.badgeColor} font-semibold`
              : `${theme.textMuted} ${theme.hoverBg}`
            }`}
        >
          <SettingsIcon className="w-4.5 h-4.5 shrink-0" />
          {!collapsed && <span>{SETTINGS_NAV_ITEM.label}</span>}
        </Link>

        {!collapsed && (
          <div className="px-2 pb-1">
            <Badge variant="muted" className="w-full justify-center py-1">
              Guest · 15 left
            </Badge>
          </div>
        )}
      </div>
    </aside>
  );
}