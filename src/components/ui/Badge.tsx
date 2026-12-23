"use client";

import type { HTMLAttributes } from "react";
import { useTheme } from "@/hooks/context/useTheme";

export type BadgeVariant =
  | "neutral"
  | "muted"
  | "safe"
  | "normal"
  | "pass"
  | "fail";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BASE =
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-mono font-medium border whitespace-nowrap";

export function Badge({
  variant = "neutral",
  className = "",
  ...props
}: BadgeProps) {
  const { appearance, theme } = useTheme();
  const isLight = appearance === "light";

  const variantClasses: Record<BadgeVariant, string> = {
    neutral: theme.badgeColor,
    muted: `${theme.inputBg} ${theme.textMuted} ${theme.borderColor}`,
    safe: isLight
      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
      : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    normal: isLight
      ? "bg-amber-50 text-amber-800 border-amber-300"
      : "bg-amber-500/15 text-amber-400 border-amber-500/30",
    pass: isLight
      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
      : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    fail: isLight
      ? "bg-rose-50 text-rose-700 border-rose-300"
      : "bg-rose-500/15 text-rose-400 border-rose-500/30",
  };

  return (
    <span className={`${BASE} ${variantClasses[variant]} ${className}`} {...props} />
  );
}