"use client";

import { useMemo, useState } from "react";
import { useTheme } from "@/hooks/context/useTheme";

interface DataTableProps<T extends Record<string, unknown>> {
  rows: readonly T[];
  columns?: readonly string[];
  emptyText?: string;
  title?: string;
  className?: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> { // check if an eligible object
  return ( // filter Date, array, null
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function flattenRow( // return data like {...meta.role = 'user'}
  obj: Record<string, unknown>,
  prefix = ""
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (isPlainObject(value) && Object.keys(value).length > 0) {
      Object.assign(result, flattenRow(value, fullKey));
    } else {
      result[fullKey] = value;
    }
  }
  return result;
}

export function DataTable<T extends Record<string, unknown>>({
  rows,
  columns,
  emptyText = "No rows returned",
  title,
  className = "",
}: DataTableProps<T>) {
  const { theme } = useTheme();
  const [flatten, setFlatten] = useState(false);

  const hasNestedObject = useMemo( // check if the row exist object value
    () => rows.some((row) => Object.values(row).some(isPlainObject)),
    [rows]
  );

  const displayRows = useMemo<readonly Record<string, unknown>[]>(() => {
    if (!flatten || !hasNestedObject) return rows;
    return rows.map((row) => flattenRow(row)); // return an array[object]
  }, [rows, flatten, hasNestedObject]);

  const resolvedColumns = useMemo<readonly string[]>(() => {
    if (!flatten && columns && columns.length > 0) return columns;
    const keySet = new Set<string>(); // no repeat column
    for (const row of displayRows) {
      for (const key of Object.keys(row)) keySet.add(key);
    }
    return Array.from(keySet); // return the column[]
  }, [columns, displayRows, flatten]);

  const formatCell = (value: unknown) => {
    if (value === null || value === undefined) {
      return <span className={`italic opacity-65 ${theme.textMuted}`}>NULL</span>;
    }
    if (value === "") {
      return <span className={`opacity-50 ${theme.textMuted}`}>&quot;&quot;</span>;
    }
    if (typeof value === "object") {
      return JSON.stringify(value);
    }
    return String(value);
  };

  return (
    <div
      className={`w-full rounded-lg border overflow-hidden ${theme.borderColor} ${theme.cardBg} ${className}`}
    >
      {(title || hasNestedObject) && (
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 border-b ${theme.borderColor} ${theme.inputBg}`}
        >
          <span className={`text-xs font-mono ${theme.textMuted}`}>
            {title ?? `${rows.length} rows`}
          </span>
          {hasNestedObject && (
            <button
              type="button"
              onClick={() => setFlatten((prev) => !prev)}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-mono cursor-pointer outline-none transition ${flatten
                ? theme.badgeColor
                : `${theme.cardBg} ${theme.textMuted} ${theme.borderColor} ${theme.hoverBg}`
                }`}
            >
              {flatten ? "Flatten: ON" : "Flatten JSON"}
            </button>
          )}
        </div>
      )}

      <div className="w-full overflow-x-auto scrollbar-width:thin [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-500/30">
        {displayRows.length === 0 ? (
          <div className={`px-4 py-6 text-center text-xs font-mono ${theme.textMuted}`}>
            {emptyText}
          </div>
        ) : (
          <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
            <thead>
              <tr className={`border-b ${theme.borderColor} ${theme.inputBg}`}>
                {resolvedColumns.map((col) => (
                  <th
                    key={col}
                    className={`px-3 py-2 font-semibold whitespace-nowrap ${theme.textMuted}`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={`border-t first:border-t-0 transition-colors ${theme.borderColor} ${theme.hoverBg}`}
                >
                  {resolvedColumns.map((col) => (
                    <td
                      key={col}
                      className={`px-3 py-2 whitespace-nowrap ${theme.textPrimary}`}
                    >
                      {formatCell(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}