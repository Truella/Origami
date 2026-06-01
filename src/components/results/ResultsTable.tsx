"use client";

import React from "react";
import { SCHEMAS } from "@/lib/schemas";
import type { Row, SchemaKey } from "@/lib/queryEngine/types";

interface ResultsTableProps {
  rows: Row[];
  schemaKey: SchemaKey;
}

export default function ResultsTable({ rows, schemaKey }: ResultsTableProps) {
  const schema = SCHEMAS[schemaKey];
  const columns = Object.keys(schema);

  function formatValue(value: unknown, type: string): string {
    if (value === null || value === undefined) return "—";
    
    if (type === "boolean") {
      return value ? "Yes" : "No";
    }
    
    if (type === "date" && value instanceof Date) {
      return value.toISOString().slice(0, 10);
    }
    
    if (type === "date" && typeof value === "string") {
      return value.slice(0, 10);
    }

    return String(value);
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-forge-void">
            {columns.map((col) => (
              <th
                key={col}
                className="text-forge-ember text-xs font-mono uppercase tracking-wider px-4 py-2 text-left border-b border-forge-rim"
              >
                {schema[col].label || col}
              </th>
            ))}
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
