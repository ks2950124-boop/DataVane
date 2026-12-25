"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { useViewport } from "@/hooks/ui/useViewport";
import { DataVaneLogo } from "../icons/DataVaneLogo";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dropdown } from "@/components/ui/Dropdown";
import {
  DB_TARGET_OPTIONS,
  GET_STARTED_NAV_ITEM,
  SETTINGS_NAV_ITEM,
  TOOL_NAV_ITEMS,
  type DbTarget,
} from "@/lib/nav/navConfig";

interface MobileNavProps {
  dbTarget: DbTarget;
  onDbTargetChange: (target: DbTarget) => void;
}

export function MobileNav({ dbTarget, onDbTargetChange }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { theme } = useTheme();
  const { executionMode } = useConnection();
  const { isDesktop } = useViewport();
  const isSafe = executionMode === "safe";

  const GetStartedIcon = GET_STARTED_NAV_ITEM.icon;
  const isGetStartedActive = pathname === GET_STARTED_NAV_ITEM.href;
  const SettingsIcon = SETTINGS_NAV_ITEM.icon;
  const isSettingsActive = pathname === SETTINGS_NAV_ITEM.href;

  // Auto-close overlay when viewport widens to desktop (>= 1024px)
  useEffect(() => {
    if (isDesktop && open) {
      setOpen(false);
    }
  }, [isDesktop, open]);

  // Close on Escape and lock background page scroll while open
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden sticky top-0 z-40">
      {/* Compact Top Header Bar */}
      <header
        className={`h-14 px-4 flex items-center justify-between border-b backdrop-blur-md bg-linear-to-b ${theme.navGradient} ${theme.borderColor}`}
      >
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 min-w-0"
        >
          <DataVaneLogo size={26} />
        </Link>

        <div className="flex items-center gap-2.5">
          <Badge variant={isSafe ? "safe" : "normal"}>
            {isSafe ? "Safe" : "Normal"}
          </Badge>

          {/* 2-bar animated hamburger button */}
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="relative h-9 w-9 p-0 flex-col items-center justify-center gap-1.5"
          >
            <span
              className={`block h-0.5 w-4 rounded-full bg-current transition-transform duration-200 ${open ? "translate-y-1 rotate-45" : ""
                }`}
            />
            <span
              className={`block h-0.5 w-4 rounded-full bg-current transition-transform duration-200 ${open ? "-translate-y-1 -rotate-45" : ""
                }`}
            />
          </Button>
        </div>
      </header>

      {/* Full-viewport frosted overlay drawer */}
      <div
        aria-hidden={!open}
        className={`fixed inset-x-0 top-14 bottom-0 z-30 overflow-y-auto px-4 md:px-8 py-5 md:py-6 backdrop-blur-xl bg-linear-to-b transition-all duration-200 ease-out ${theme.navGradient} ${open
          ? "opacity-100 translate-y-0 visible pointer-events-auto"
          : "opacity-0 -translate-y-3 invisible pointer-events-none"
          }`}
      >
        <div className="min-h-full flex flex-col gap-6 w-full mx-auto">
          {/* Database Target */}
          <div>
            <p
              className={`text-[11px] font-medium uppercase tracking-wider mb-2 px-1 ${theme.textMuted}`}
            >
              Target
            </p>
            <Dropdown<DbTarget>
              value={dbTarget}
              options={DB_TARGET_OPTIONS}
              onChange={onDbTargetChange}
              ariaLabel="Database target"
            />
          </div>

          {/* Get Started (standalone) + Tools */}
          <nav className="space-y-1">
            <Link
              href={GET_STARTED_NAV_ITEM.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 min-h-11 px-3.5 rounded-lg text-sm transition-colors ${isGetStartedActive
                ? `${theme.badgeColor} font-semibold`
                : `${theme.textPrimary} ${theme.hoverBg}`
                }`}
            >
              <GetStartedIcon className="w-4.5 h-4.5 shrink-0" />
              <span>{GET_STARTED_NAV_ITEM.label}</span>
            </Link>

            <div className={`my-3 border-t ${theme.borderColor}`} />

            <p
              className={`text-[11px] font-medium uppercase tracking-wider mb-2 px-1 ${theme.textMuted}`}
            >
              Tools
            </p>
            {TOOL_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 min-h-11 px-3.5 rounded-lg text-sm transition-colors ${isActive
                    ? `${theme.badgeColor} font-semibold`
                    : `${theme.textPrimary} ${theme.hoverBg}`
                    }`}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Settings & Quota */}
          <div className={`mt-auto pt-4 border-t space-y-3 ${theme.borderColor}`}>
            <Link
              href={SETTINGS_NAV_ITEM.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 min-h-11 px-3.5 rounded-lg text-sm transition-colors ${isSettingsActive
                ? `${theme.badgeColor} font-semibold`
                : `${theme.textPrimary} ${theme.hoverBg}`
                }`}
            >
              <SettingsIcon className="w-4.5 h-4.5 shrink-0" />
              <span>{SETTINGS_NAV_ITEM.label}</span>
            </Link>

            <Badge variant="muted" className="w-full justify-center py-1.5">
              Guest · 15 left
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}