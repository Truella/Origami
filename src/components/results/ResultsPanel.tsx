"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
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

import { HugeiconsIcon } from "@hugeicons/react";
import { PlayIcon, ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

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
  
  // Use specific selectors for stability and to prevent unnecessary re-renders
  const executeTrigger = useUIStore((s) => s.executeTrigger);
  const addToHistory = useUIStore((s) => s.addToHistory);
  const markExecuted = useUIStore((s) => s.markExecuted);
  
  const lastProcessedTrigger = useRef(0);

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
    markExecuted();
  }, [isTreeValid, tree, activeSchema, addToHistory, markExecuted]);

  // Handle keyboard shortcut trigger
  useEffect(() => {
    if (executeTrigger > lastProcessedTrigger.current && isTreeValid && !isLoading) {
      lastProcessedTrigger.current = executeTrigger;
      // Use a small timeout to escape the current render cycle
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
      <div className="flex items-center justify-between px-4 h-10 border-b border-border shrink-0 bg-surface">
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-text-secondary">Results</span>
          {hasExecuted && results !== null && !isLoading && (
            <span className={results.length === 0 ? "text-xs text-text-secondary" : "text-xs text-success font-medium"}>
              {results.length} results
            </span>
          )}
        </div>

        <button
          onClick={handleExecute}
          disabled={!isTreeValid || isLoading}
          className={
            isTreeValid && !isLoading
              ? "bg-accent text-accent-foreground text-sm font-medium px-4 py-1.5 rounded-md hover:opacity-90 transition-opacity flex items-center gap-2"
              : "bg-surface-elevated text-text-tertiary text-sm px-4 py-1.5 rounded-md cursor-not-allowed flex items-center gap-2"
          }
        >
          {isLoading ? (
            <div className="w-4 h-4 rounded-full border-2 border-border border-t-text-secondary animate-spin" />
          ) : (
            <HugeiconsIcon icon={PlayIcon} size={14} strokeWidth={2} />
          )}
          {isLoading ? "Executing..." : "Execute Query"}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto flex flex-col">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-border border-t-text-secondary rounded-full animate-spin" />
            <span className="text-text-tertiary text-sm animate-pulse">Running query...</span>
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
              <div className="flex items-center justify-between px-4 py-3 border-t border-border text-xs text-text-secondary">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={
                    currentPage === 1
                      ? "text-text-tertiary cursor-not-allowed flex items-center gap-1"
                      : "text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
                  }
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={14} strokeWidth={1.5} />
                  Prev
                </button>
                <span className="font-medium">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className={
                    currentPage === totalPages
                      ? "text-text-tertiary cursor-not-allowed flex items-center gap-1"
                      : "text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
                  }
                >
                  Next
                  <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={1.5} />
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
