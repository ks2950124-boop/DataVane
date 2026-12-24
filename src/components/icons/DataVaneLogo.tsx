"use client";

import { useId } from "react";
import { useTheme } from "@/hooks/context/useTheme";

interface DataVaneLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

export function DataVaneLogo({
  size = 28,
  showWordmark = true,
  className = "",
  wordmarkClassName = "text-lg",
}: DataVaneLogoProps) {
  const { theme } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const wingGradId = `${uid}-wing`;
  const vaneGradId = `${uid}-vane`;
  const arrowTopId = `${uid}-arrow-top`;
  const arrowSideId = `${uid}-arrow-side`;

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className="shrink-0"
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "DataVane"}
        aria-hidden={showWordmark ? "true" : undefined}
      >
        <defs>
          <linearGradient id={wingGradId} x1="8" y1="18" x2="66" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id={vaneGradId} x1="28" y1="82" x2="74" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
          <linearGradient id={arrowTopId} x1="60" y1="32" x2="93" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
          <linearGradient id={arrowSideId} x1="93" y1="28" x2="80" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>

        {/* Upper wing */}
        <path
          d="M 9 18 L 66 42 C 51 54, 30 59, 17 48 C 9 40, 6 28, 9 18 Z"
          fill={`url(#${wingGradId})`}
        />
        {/* Lower sweeping vane */}
        <path
          d="M 23 60 C 39 67, 58 58, 74 41 L 78 51 L 46 85 Z"
          fill={`url(#${vaneGradId})`}
        />
        {/* Arrowhead top facet */}
        <path
          d="M 60 32 L 93 28 L 74 41 Z"
          fill={`url(#${arrowTopId})`}
        />
        {/* Arrowhead lower facet */}
        <path
          d="M 93 28 L 80 62 L 74 41 Z"
          fill={`url(#${arrowSideId})`}
        />
      </svg>

      {showWordmark && (
        <span className={`font-bold tracking-tight whitespace-nowrap ${theme.textPrimary} ${wordmarkClassName}`}>
          Data
          <span className={`bg-linear-to-r ${theme.brandGradient} bg-clip-text text-transparent`}>
            Vane
          </span>
        </span>
      )}
    </span>
  );
}