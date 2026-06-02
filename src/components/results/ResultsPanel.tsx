"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import { useUIStore } from "@/store/uiStore";
import { executeQuery } from "@/lib/queryEngine/executor";
import { DATASETS } from "@/lib/mockData";
import { generateSQL } from "@/lib/queryEngine/generator";
import type { Row } from "@/lib/queryEngine/types";
import ResultsTable from "./ResultsTable";
import EmptyState from "./EmptyState";
import { SCHEMAS } from "@/lib/schemas";

export default function ResultsPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<Row[] | null>(null);
  const [hasExecuted, setHasExecuted] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);

  const tree = useQueryStore((s) => s.tree);
  const validationErrors = useQueryStore((s) => s.validationErrors);
  const activeSchema = useSchemaStore((s) => s.activeSchema);
  const { addToHistory, executeTrigger, triggerExecute } = useUIStore();

  const sqlOutput = useMemo(() => generateSQL(tree, activeSchema), [tree, activeSchema]);
  const isTreeValid = validationErrors.length === 0 && !!sqlOutput;

  const handleExecute = useCallback(async () => {
    if (!isTreeValid) return;

    setIsLoading(true);
    // Simulated async delay
    await new Promise((resolve) => setTimeout(resolve, 400));

    const dataset = DATASETS[activeSchema];
    const output = executeQuery(tree, dataset);

    setResults(output);
    setIsLoading(false);
    setHasExecuted(true);
    setCurrentPage(1);
    setSortColumn(null);
    setSortDirection(null);

    // Record in history
    addToHistory({
      tree,
      resultCount: output.length,
      schemaKey: activeSchema,
    });
    
    // Trigger pulse animation in preview
    triggerExecute();
  }, [isTreeValid, tree, activeSchema, addToHistory, triggerExecute]);

  // Handle keyboard shortcut trigger
  useEffect(() => {
    if (executeTrigger > 0 && isTreeValid && !isLoading) {
      const timer = setTimeout(() => handleExecute(), 0);
      return () => clearTimeout(timer);
    }
  }, [executeTrigger, isTreeValid, isLoading, handleExecute]);

  const handleSortChange = useCallback(
    (column: string | null, direction: "asc" | "desc" | null) => {
      setSortColumn(column);
      setSortDirection(direction);
      setCurrentPage(1);
    },
    [],
  );

  const sortedResults = useMemo(() => {
    if (!results) return [];
    if (!sortColumn || !sortDirection) return results;

    const schema = SCHEMAS[activeSchema];
    const fieldType = schema[sortColumn].type;

    return [...results].sort((a, b) => {
      const valA = a[sortColumn];
      const valB = b[sortColumn];

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      let comparison = 0;

      if (fieldType === "number") {
        comparison = Number(valA) - Number(valB);
      } else if (fieldType === "boolean") {
        comparison = valA === valB ? 0 : valA ? 1 : -1;
      } else {
        // string or date
        comparison = String(valA).localeCompare(String(valB));
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [results, sortColumn, sortDirection, activeSchema]);

  const pagedRows = useMemo(() => {
    return sortedResults.slice((currentPage - 1) * 10, currentPage * 10);
  }, [sortedResults, currentPage]);

  const totalPages = Math.ceil(sortedResults.length / 10);

  return (
    <div className="h-full flex flex-col">
      {/* Header bar */}
      <div className="h-10 bg-forge-steel border-b border-forge-rim flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-forge-silver text-sm font-medium">Results</span>
          {hasExecuted && results !== null && !isLoading && (
            <span className="text-forge-spark text-sm font-mono">
              {results.length} results
            </span>
          )}
        </div>

        <button
          onClick={handleExecute}
          disabled={!isTreeValid || isLoading}
          className={`px-3 py-1 rounded text-xs font-mono transition-colors flex items-center gap-1.5 ${
            isTreeValid && !isLoading
              ? "bg-forge-ember text-white hover:bg-forge-spark"
              : "bg-forge-plate text-forge-ash cursor-not-allowed"
          }`}
        >
          {isLoading ? (
            <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            "▶"
          )}
          {isLoading ? "Executing..." : "Execute Query"}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-4 flex flex-col">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-forge-ember/20 border-t-forge-ember rounded-full animate-spin" />
            <span className="text-forge-ash text-sm animate-pulse">Running query...</span>
          </div>
        ) : !hasExecuted ? (
          <EmptyState variant="idle" />
        ) : results && results.length > 0 ? (
          <>
            <div className="flex-1">
              <ResultsTable
                rows={pagedRows}
                schemaKey={activeSchema}
                sortColumn={sortColumn}
                sortDirection={sortDirection}
                onSortChange={handleSortChange}
              />
            </div>

            {results.length > 10 && (
              <div className="mt-4 pt-4 border-t border-forge-rim flex items-center justify-center gap-6">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="text-forge-silver hover:text-forge-ember disabled:text-forge-ash disabled:cursor-not-allowed transition-colors text-sm font-mono"
                >
                  ← Prev
                </button>
                <span className="font-mono text-forge-ash text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="text-forge-silver hover:text-forge-ember disabled:text-forge-ash disabled:cursor-not-allowed transition-colors text-sm font-mono"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        ) : (
          <EmptyState variant="no-results" />
        )}
      </div>
    </div>
  );
}
