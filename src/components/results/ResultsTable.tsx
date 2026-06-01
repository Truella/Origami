"use client";

import React, { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { SCHEMAS } from "@/lib/schemas";
import type { Row, SchemaKey } from "@/lib/queryEngine/types";

interface ResultsTableProps {
  rows: Row[];
  schemaKey: SchemaKey;
  onSortChange?: (column: string | null, direction: "asc" | "desc" | null) => void;
  sortColumn: string | null;
  sortDirection: "asc" | "desc" | null;
}

export default function ResultsTable({
  rows,
  schemaKey,
  onSortChange,
  sortColumn,
  sortDirection,
}: ResultsTableProps) {
  const schema = SCHEMAS[schemaKey];
  const columns = Object.keys(schema);
  const parentRef = useRef<HTMLDivElement>(null);

  const isVirtual = rows.length > 100;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 5,
  });

  const handleHeaderClick = (column: string) => {
    let nextDirection: "asc" | "desc" | null = "asc";

    if (sortColumn === column) {
      if (sortDirection === "asc") nextDirection = "desc";
      else if (sortDirection === "desc") nextDirection = null;
    }

    onSortChange?.(nextDirection ? column : null, nextDirection);
  };

  function formatValue(value: unknown, type: string): string {
    if (value === null || value === undefined) return "—";

    if (type === "boolean") {
      return value ? "Yes" : "No";
    }

    if (type === "date") {
      if (value instanceof Date) return value.toISOString().slice(0, 10);
      if (typeof value === "string") return value.slice(0, 10);
    }

    return String(value);
  }

  if (isVirtual) {
    const virtualRows = rowVirtualizer.getVirtualItems();
    const totalSize = rowVirtualizer.getTotalSize();

    return (
      <div
        ref={parentRef}
        data-testid="results-table-virtual"
        className="w-full overflow-auto h-[400px]"
      >
        <table className="w-full border-collapse relative">
          <thead className="sticky top-0 z-10">
            <tr className="bg-forge-void">
              {columns.map((col) => {
                const isActive = sortColumn === col;
                return (
                  <th
                    key={col}
                    onClick={() => handleHeaderClick(col)}
                    className={`group cursor-pointer text-xs font-mono uppercase tracking-wider px-4 py-2 text-left border-b border-forge-rim transition-colors select-none ${
                      isActive ? "text-forge-ember" : "text-forge-ash hover:text-forge-silver"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {schema[col].label || col}
                      <span
                        className={`text-[10px] ${
                          isActive ? "text-forge-ember" : "text-forge-rim group-hover:text-forge-ash"
                        }`}
                      >
                        {isActive ? (sortDirection === "asc" ? "↑" : "↓") : "↕"}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            <tr style={{ height: `${virtualRows[0]?.start ?? 0}px` }}></tr>
            {virtualRows.map((virtualRow) => {
              const row = rows[virtualRow.index];
              return (
                <tr
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  className={virtualRow.index % 2 === 0 ? "bg-forge-steel" : "bg-forge-plate"}
                  style={{ height: `${virtualRow.size}px` }}
                >
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="text-forge-silver text-sm font-mono px-4 py-2 whitespace-nowrap"
                    >
                      {formatValue(row[col], schema[col].type)}
                    </td>
                  ))}
                </tr>
              );
            })}
            <tr style={{ height: `${totalSize - (virtualRows[virtualRows.length - 1]?.end ?? 0)}px` }}></tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto" data-testid="results-table-standard">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-forge-void">
            {columns.map((col) => {
              const isActive = sortColumn === col;
              return (
                <th
                  key={col}
                  onClick={() => handleHeaderClick(col)}
                  className={`group cursor-pointer text-xs font-mono uppercase tracking-wider px-4 py-2 text-left border-b border-forge-rim transition-colors select-none ${
                    isActive ? "text-forge-ember" : "text-forge-ash hover:text-forge-silver"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {schema[col].label || col}
                    <span
                      className={`text-[10px] ${
                        isActive ? "text-forge-ember" : "text-forge-rim group-hover:text-forge-ash"
                      }`}
                    >
                      {isActive ? (sortDirection === "asc" ? "↑" : "↓") : "↕"}
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-forge-rim">
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={rowIndex % 2 === 0 ? "bg-forge-steel" : "bg-forge-plate"}
            >
              {columns.map((col) => (
                <td
                  key={col}
                  className="text-forge-silver text-sm font-mono px-4 py-2 whitespace-nowrap"
                >
                  {formatValue(row[col], schema[col].type)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
