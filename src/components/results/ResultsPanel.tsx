"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import { executeQuery } from "@/lib/queryEngine/executor";
import { DATASETS } from "@/lib/mockData";
import { generateSQL } from "@/lib/queryEngine/generator";
import type { Row } from "@/lib/queryEngine/types";

export default function ResultsPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<Row[] | null>(null);
  const [hasExecuted, setHasExecuted] = useState(false);

  const tree = useQueryStore((s) => s.tree);
  const validationErrors = useQueryStore((s) => s.validationErrors);
  const activeSchema = useSchemaStore((s) => s.activeSchema);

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
  }, [isTreeValid, tree, activeSchema]);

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
      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-forge-ember/20 border-t-forge-ember rounded-full animate-spin" />
            <span className="text-forge-ash text-sm animate-pulse">Running query...</span>
          </div>
        ) : !hasExecuted ? (
          <div className="h-full flex flex-col items-center justify-center text-forge-ash">
            <span className="text-lg mb-2">Ready to execute</span>
            <p className="text-sm italic">Click the "Execute Query" button to see results.</p>
          </div>
        ) : results && results.length > 0 ? (
          <div className="text-forge-silver">
            {/* Placeholder for ResultsTable */}
            <p className="text-xs text-forge-ash mb-4 italic">ResultsTable coming in 06-B</p>
            <pre className="text-xs font-mono">
              {JSON.stringify(results.slice(0, 3), null, 2)}
              {results.length > 3 && "\n..."}
            </pre>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-forge-ash">
            <span className="text-lg mb-2">No results found</span>
            <p className="text-sm italic">Adjust your conditions and try again.</p>
          </div>
        )}
      </div>
    </div>
  );
}
