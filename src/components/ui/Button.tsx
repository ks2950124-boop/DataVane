"use client";

import type { ButtonHTMLAttributes } from "react";
import { useTheme } from "@/hooks/context/useTheme";
import { useConnection } from "@/hooks/context/useConnection";
import { getExecutionModeStyle } from "@/lib/themes";

export type ButtonVariant = "primary" | "modeRun" | "secondary" | "danger";
export type ButtonSize = "xs" | "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const BASE =
  "inline-flex items-center justify-center font-medium select-none transition-all duration-150 outline-none focus:outline-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98]";

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "gap-1 rounded-md px-2 py-0.5 text-[11px] font-mono",
  sm: "gap-1.5 rounded-lg px-2.5 py-1.5 text-xs",
  md: "gap-2 rounded-lg px-3.5 py-2 text-sm",
};

const DANGER =
  "bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25";

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  const { theme } = useTheme();
  const { executionMode } = useConnection();

  const variantClass: Record<ButtonVariant, string> = {
    primary: theme.buttonPrimary,
    modeRun: getExecutionModeStyle(executionMode).runButton,
    secondary: `${theme.cardBg} ${theme.textPrimary} border ${theme.borderColor} ${theme.hoverBg}`,
    danger: DANGER,
  };

  return (
    <button
      type={type}
      className={`${BASE} ${SIZE_CLASSES[size]} ${variantClass[variant]} ${className}`}
      {...props}
    />
  );
}