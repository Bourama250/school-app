"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface DataTableColumn {
  key: string;
  label: string;
}

export interface DataTableProps {
  columns: DataTableColumn[];
  data: Record<string, unknown>[];
  onRowClick?: (row: Record<string, unknown>, index: number) => void;
  className?: string;
  emptyMessage?: string;
}

export function DataTable({
  columns,
  data,
  onRowClick,
  className,
  emptyMessage = "No data available",
}: DataTableProps) {
  return (
    <div
      className={cn(
        "w-full overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800",
        className
      )}
    >
      <table className="w-full text-left text-sm text-gray-700 dark:text-gray-300">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400">
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" className="px-6 py-3 font-semibold">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-800 dark:bg-gray-900">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={String(row.id ?? index)}
                onClick={() => onRowClick?.(row, index)}
                className={cn(
                  "transition-colors",
                  onRowClick
                    ? "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    : "hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-6 py-4 whitespace-nowrap">
                    {row[col.key] !== undefined && row[col.key] !== null
                      ? String(row[col.key])
                      : "-"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
