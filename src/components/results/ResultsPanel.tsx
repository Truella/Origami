"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import { useUIStore } from "@/store/uiStore";
import { executeQuery } from "@/lib/queryEngine/executor";
import { DATASETS } from "@/lib/mockData";
import ResultsTable from "./ResultsTable";
import EmptyState from "./EmptyState";
import { SCHEMAS } from "@/lib/schemas";
import { toCSV, toJSON } from "@/lib/utils/exportResults";
import { hasAnyFieldSelected } from "@/lib/utils/nodeHelpers";

import { HugeiconsIcon } from "@hugeicons/react";
import { PlayIcon, ArrowLeft01Icon, ArrowRight01Icon, LayoutRightIcon } from "@hugeicons/core-free-icons";

export default function ResultsPanel() {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);

  const tree = useQueryStore((s) => s.tree);
  const validationErrors = useQueryStore((s) => s.validationErrors);
  const runValidation = useQueryStore((s) => s.runValidation);
  const clearValidationErrors = useQueryStore((s) => s.clearValidationErrors);
  const activeSchema = useSchemaStore((s) => s.activeSchema);
  
  // Use specific selectors for stability and to prevent unnecessary re-renders
  const executeTrigger = useUIStore((s) => s.executeTrigger);
  const addToHistory = useUIStore((s) => s.addToHistory);
  const markExecuted = useUIStore((s) => s.markExecuted);
  const executionResult = useUIStore(s => s.executionResult);
  const isExecuting = useUIStore(s => s.isExecuting);
  const setExecutionResult = useUIStore(s => s.setExecutionResult);
  const setIsExecuting = useUIStore(s => s.setIsExecuting);
  const clearResults = useUIStore(s => s.clearResults);
  const isQueryPreviewCollapsed = useUIStore(s => s.isQueryPreviewCollapsed);
  const toggleQueryPreview = useUIStore(s => s.toggleQueryPreview);
  
  const lastProcessedTrigger = useRef(0);

  const isTreeValid = validationErrors.length === 0;

  // Use a ref to track the last schema/result state to reset pagination when results change
  const lastResultRef = useRef(executionResult);
  
  useEffect(() => {
    if (lastResultRef.current !== executionResult) {
      setCurrentPage(1);
      setSortColumn(null);
      setSortDirection(null);
      lastResultRef.current = executionResult;
    }
  }, [executionResult]);


  const handleExecute = useCallback(async () => {
    // Check for filters first — empty queries bypass validation entirely
    const hasFilters = hasAnyFieldSelected(tree);

    if (!hasFilters) {
      clearValidationErrors();
    } else {
      runValidation(SCHEMAS[activeSchema]);
      const errors = useQueryStore.getState().validationErrors;
      if (errors.length > 0) return;
    }

    setIsExecuting(true);
    // Simulated async delay
    await new Promise((resolve) => setTimeout(resolve, 400));

    const dataset = DATASETS[activeSchema];
    const output = executeQuery(tree, dataset);

    setExecutionResult({
      rows: output,
      resultCount: output.length,
      schemaKey: activeSchema,
      executedAt: new Date().toISOString(),
    });
    setIsExecuting(false);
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
  }, [tree, activeSchema, addToHistory, markExecuted, setExecutionResult, setIsExecuting, runValidation, clearValidationErrors]);

  // Handle keyboard shortcut trigger
  useEffect(() => {
    if (executeTrigger > lastProcessedTrigger.current && !isExecuting) {
      lastProcessedTrigger.current = executeTrigger;
      // Use a small timeout to escape the current render cycle
      const timer = setTimeout(() => handleExecute(), 0);
      return () => clearTimeout(timer);
    }
  }, [executeTrigger, isExecuting, handleExecute]);

  const handleSortChange = useCallback(
    (column: string | null, direction: "asc" | "desc" | null) => {
      setSortColumn(column);
      setSortDirection(direction);
      setCurrentPage(1);
    },
    [],
  );

  const handleExportCSV = useCallback(() => {
    if (!executionResult) return
    const csv = toCSV(executionResult.rows)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `query-results-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [executionResult])

  const handleExportJSON = useCallback(() => {
    if (!executionResult) return
    const json = toJSON(executionResult.rows)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `query-results-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [executionResult])

  const sortedResults = useMemo(() => {
    if (!executionResult) return [];
    const results = executionResult.rows;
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
  }, [executionResult, sortColumn, sortDirection, activeSchema]);

  const totalPages = Math.ceil(sortedResults.length / 10);
  
  const hasExecuted = !!executionResult;
  const results = executionResult?.rows ?? null;

  return (
		<div className="h-full flex flex-col">
			{/* Header bar */}
			<div className="flex items-center justify-between px-4 h-10 border-b border-border shrink-0 bg-surface">
				<div className="flex items-center gap-4">
					{isQueryPreviewCollapsed && (
						<button
							onClick={toggleQueryPreview}
							className="p-1 -ml-1 text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
							title="Show preview"
						>
							<HugeiconsIcon
								icon={LayoutRightIcon}
								size={16}
								strokeWidth={1.5}
							/>
						</button>
					)}
					<span className="text-xs font-medium text-text-secondary">
						Results
					</span>
					{hasExecuted && results !== null && !isExecuting && (
						<span
							className={
								results.length === 0
									? "text-xs text-text-secondary"
									: "text-xs text-success font-medium"
							}
						>
							{results.length} results
						</span>
					)}
				</div>

				<div className="flex items-center gap-2">
					{hasExecuted && (
						<>
							<button
								onClick={handleExportCSV}
								className="text-text-tertiary hover:text-text-primary text-xs px-3 py-1.5 rounded-md border border-border hover:border-text-secondary transition-colors"
							>
								CSV
							</button>
							<button
								onClick={handleExportJSON}
								className="text-text-tertiary hover:text-text-primary text-xs px-3 py-1.5 rounded-md border border-border hover:border-text-secondary transition-colors"
							>
								JSON
							</button>
							<button
								onClick={clearResults}
								className="text-text-tertiary hover:text-text-primary text-xs px-3 py-1.5 rounded-md border border-border hover:border-text-secondary transition-colors"
							>
								Clear
							</button>
						</>
					)}
					<button
						onClick={handleExecute}
						disabled={!isTreeValid || isExecuting}
						className={
							isTreeValid && !isExecuting
								? "bg-accent text-accent-foreground text-sm font-medium px-4 py-1.5 rounded-md hover:opacity-90 transition-opacity flex items-center gap-2"
								: "bg-surface-elevated text-text-tertiary text-sm px-4 py-1.5 rounded-md cursor-not-allowed flex items-center gap-2"
						}
					>
						{isExecuting ? (
							<div className="w-4 h-4 rounded-full border-2 border-border border-t-text-secondary animate-spin" />
						) : (
							<HugeiconsIcon icon={PlayIcon} size={14} strokeWidth={2} />
						)}
						{isExecuting ? "Executing..." : "Execute Query"}
					</button>
				</div>
			</div>

			{/* Content Area */}
			<div className="flex-1 overflow-hidden flex flex-col">
				{isExecuting ? (
					<div className="h-full flex flex-col items-center justify-center gap-3">
						<div className="w-8 h-8 border-4 border-border border-t-text-secondary rounded-full animate-spin" />
						<span className="text-text-tertiary text-sm animate-pulse">
							Running query...
						</span>
					</div>
				) : !hasExecuted ? (
					<EmptyState variant="idle" />
				) : results && results.length > 0 ? (
					<>
						<div className="flex-1 overflow-hidden">
							<ResultsTable
								rows={sortedResults}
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
									<HugeiconsIcon
										icon={ArrowLeft01Icon}
										size={14}
										strokeWidth={1.5}
									/>
									Prev
								</button>
								<span className="font-medium">
									Page {currentPage} of {totalPages}
								</span>
								<button
									onClick={() =>
										setCurrentPage((p) => Math.min(totalPages, p + 1))
									}
									disabled={currentPage === totalPages}
									className={
										currentPage === totalPages
											? "text-text-tertiary cursor-not-allowed flex items-center gap-1"
											: "text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
									}
								>
									Next
									<HugeiconsIcon
										icon={ArrowRight01Icon}
										size={14}
										strokeWidth={1.5}
									/>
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