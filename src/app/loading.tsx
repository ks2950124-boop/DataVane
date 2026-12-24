"use client";

import { useTheme } from "@/hooks/context/useTheme";

export default function Loading() {
  const { theme } = useTheme();

  return (
    <div
      aria-busy="true"
      aria-label="Loading workspace"
      className="p-6 space-y-6 animate-pulse"
    >
      {/* Page Header Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-slate-500/20" />
          <div className="h-4 w-72 rounded-md bg-slate-500/15" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-slate-500/20" />
      </div>

      {/* Main 2-Column Workspace Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Card: Config / Input */}
        <div
          className={`rounded-xl border p-5 space-y-4 ${theme.cardBg} ${theme.borderColor}`}
        >
          <div className="h-5 w-36 rounded-md bg-slate-500/20" />
          <div className="h-10 w-full rounded-lg bg-slate-500/15" />
          <div className="h-28 w-full rounded-lg bg-slate-500/15" />
          <div className="flex justify-end">
            <div className="h-9 w-32 rounded-lg bg-slate-500/20" />
          </div>
        </div>

        {/* Right Card: Live Result / Table */}
        <div
          className={`rounded-xl border p-5 space-y-4 ${theme.cardBg} ${theme.borderColor}`}
        >
          <div className="flex items-center justify-between">
            <div className="h-5 w-32 rounded-md bg-slate-500/20" />
            <div className="h-5 w-16 rounded-md bg-slate-500/15" />
          </div>
          <div className="space-y-2.5">
            <div className="h-8 w-full rounded-md bg-slate-500/15" />
            <div className="h-8 w-full rounded-md bg-slate-500/10" />
            <div className="h-8 w-full rounded-md bg-slate-500/10" />
            <div className="h-8 w-5/6 rounded-md bg-slate-500/10" />
          </div>
        </div>
      </div>
    </div>
  );
}