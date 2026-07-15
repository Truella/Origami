"use client";

import React, { useCallback, useRef, useState, useEffect } from "react";

import { SCHEMAS } from "@/lib/schemas";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import type { SchemaKey } from "@/lib/queryEngine/types";
import { exportQuery, importQuery, isImportError } from "@/lib/queryEngine/serializer";
import { useUIStore } from "@/store/uiStore";
import { useDatasetImport } from "@/hooks/useDatasetImport";

import ConditionGroup from "./ConditionGroup";
import QueryStats from "./QueryStats";
import SchemaDropdown from "./SchemaDropdown";

export default function QueryBuilder() {
  const tree = useQueryStore((s) => s.tree);
  const { resetTree, setTree } = useQueryStore();
  const activeSchema = useSchemaStore((s) => s.activeSchema);
  const setActiveSchema = useSchemaStore((s) => s.setActiveSchema);
  const datasetOverrides = useSchemaStore((s) => s.datasetOverrides);
  const resetDataset = useSchemaStore((s) => s.resetDataset);
  const triggerSavePreset = useUIStore((s) => s.triggerSavePreset);
  const { handleFile: handleDatasetImport, fileInputRef: datasetFileInputRef, errors: datasetImportErrors, clearErrors: clearDatasetImportErrors } = useDatasetImport(activeSchema);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importErrorMessage, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (importErrorMessage) {
      const timer = setTimeout(() => setImportError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [importErrorMessage]);

  const handleSchemaChange = useCallback(
    (schemaKey: SchemaKey) => {
      setActiveSchema(schemaKey);
      resetTree();
      clearDatasetImportErrors();
    },
    [setActiveSchema, resetTree, clearDatasetImportErrors],
  );

  const handleReset = useCallback(() => {
    resetTree();
  }, [resetTree]);

  const handleExport = useCallback(() => {
    const json = exportQuery(tree, activeSchema);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `forge-query-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [tree, activeSchema]);

  const handleImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const result = importQuery(text);

        if (isImportError(result)) {
          setImportError(result.message);
        } else {
          setTree(result);
          // Try to restore schema if present in JSON
          try {
            const parsed = JSON.parse(text);
            if (parsed.schemaKey && SCHEMAS[parsed.schemaKey as SchemaKey]) {
              setActiveSchema(parsed.schemaKey as SchemaKey);
            }
          } catch {
            // keep current schema
          }
          setImportError(null);
        }
      };
      reader.readAsText(file);
      // Reset input so the same file can be imported twice
      e.target.value = "";
    },
    [setTree, setActiveSchema],
  );

  return (
		<div className="space-y-4">
			{/* Toolbar */}
			<div className="flex items-center justify-between bg-surface border border-border p-3 rounded-lg gap-3 flex-wrap">
				<div className="flex items-center gap-3">
					<SchemaDropdown value={activeSchema} onChange={handleSchemaChange} />

					<span className="px-2 py-0.5 bg-surface-elevated border border-border rounded text-text-secondary text-xs flex items-center gap-1.5">
						<span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
						Active Schema: {activeSchema}
					</span>

					{datasetOverrides[activeSchema] && (
						<button
							type="button"
							onClick={() => resetDataset(activeSchema)}
							className="text-xs text-danger hover:text-danger/80 transition-colors cursor-pointer"
						>
							Reset to sample data
						</button>
					)}
				</div>

				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={triggerSavePreset}
						className="px-3 py-1.5 bg-transparent border border-border text-text-secondary text-sm rounded-md hover:border-text-secondary hover:text-text-primary transition-colors cursor-pointer"
					>
						Save Preset
					</button>

					<button
						type="button"
						onClick={handleExport}
						className="px-3 py-1.5 bg-transparent border border-border text-text-secondary text-sm rounded-md hover:border-text-secondary hover:text-text-primary transition-colors cursor-pointer"
					>
						Export JSON
					</button>

					<button
						type="button"
						onClick={() => fileInputRef.current?.click()}
						className="px-3 py-1.5 bg-transparent border border-border text-text-secondary text-sm rounded-md hover:border-text-secondary hover:text-text-primary transition-colors cursor-pointer"
					>
						Import JSON
					</button>
					<input
						type="file"
						ref={fileInputRef}
						onChange={handleImport}
						accept=".json"
						className="hidden"
					/>

					<button
						type="button"
						onClick={handleReset}
						className="px-3 py-1.5 bg-transparent border border-border text-text-secondary text-sm rounded-md hover:border-text-secondary hover:text-text-primary transition-colors cursor-pointer"
					>
						Reset Query
					</button>

					<button
						type="button"
						onClick={() => datasetFileInputRef.current?.click()}
						className="px-3 py-1.5 bg-transparent border border-border text-text-secondary text-sm rounded-md hover:border-text-secondary hover:text-text-primary transition-colors cursor-pointer"
					>
						Import Dataset
					</button>
					<input
						type="file"
						ref={datasetFileInputRef}
						onChange={handleDatasetImport}
						accept=".csv,.json"
						className="hidden"
					/>
				</div>
			</div>

			{/* Error Messages */}
			{importErrorMessage && (
				<div className="px-4 py-2 bg-danger-subtle border border-danger text-danger text-xs rounded animate-in fade-in slide-in-from-top-1 duration-200">
					Import Error: {importErrorMessage}
				</div>
			)}
			{datasetImportErrors && datasetImportErrors.length > 0 && (
				<div className="px-4 py-2 bg-danger-subtle border border-danger text-danger text-xs rounded animate-in fade-in slide-in-from-top-1 duration-200">
					<p className="font-medium mb-1">Dataset Import Error{datasetImportErrors.length > 1 ? 's' : ''}:</p>
					<ul className="list-disc list-inside space-y-0.5">
						{datasetImportErrors.map((err, i) => (
							<li key={i}>{err.message}</li>
						))}
					</ul>
				</div>
			)}

			{/* Builder Root */}
			<div className="bg-surface rounded-lg">
				<ConditionGroup groupId={tree.id} depth={0} />
			</div>

			<QueryStats />
		</div>
	);
}
