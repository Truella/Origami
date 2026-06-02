"use client";

import React, { useCallback, useMemo, useRef, useState, useEffect } from "react";

import { SCHEMAS } from "@/lib/schemas";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import type { SchemaKey, QueryNode } from "@/lib/queryEngine/types";
import { exportQuery, importQuery, isImportError } from "@/lib/queryEngine/serializer";

import ConditionGroup from "./ConditionGroup";

function countConditions(node: QueryNode): number {
  if (node.type === "rule") return 1;
  return node.children.reduce((acc, child) => acc + countConditions(child), 0);
}

export default function QueryBuilder() {
  const tree = useQueryStore((s) => s.tree);
  const { resetTree, revalidate, setTree } = useQueryStore();
  const activeSchema = useSchemaStore((s) => s.activeSchema);
  const setActiveSchema = useSchemaStore((s) => s.setActiveSchema);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importErrorMessage, setImportError] = useState<string | null>(null);

  const conditionCount = useMemo(() => countConditions(tree), [tree]);

  useEffect(() => {
    if (importErrorMessage) {
      const timer = setTimeout(() => setImportError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [importErrorMessage]);

  const handleSchemaChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newKey = e.target.value as SchemaKey;
      setActiveSchema(newKey);
      resetTree();
      revalidate(SCHEMAS[newKey]);
    },
    [setActiveSchema, resetTree, revalidate],
  );

  const handleReset = useCallback(() => {
    resetTree();
    revalidate(SCHEMAS[activeSchema]);
  }, [resetTree, revalidate, activeSchema]);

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
              revalidate(SCHEMAS[parsed.schemaKey as SchemaKey]);
            } else {
              revalidate(SCHEMAS[activeSchema]);
            }
          } catch {
            revalidate(SCHEMAS[activeSchema]);
          }
          setImportError(null);
        }
      };
      reader.readAsText(file);
      // Reset input so the same file can be imported twice
      e.target.value = "";
    },
    [setTree, setActiveSchema, revalidate, activeSchema],
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-forge-steel border border-forge-rim p-2 rounded-lg gap-2 flex-wrap">
        <div className="flex items-center gap-3">
          <select
            value={activeSchema}
            onChange={handleSchemaChange}
            data-testid="schema-selector"
            className="bg-forge-plate border border-forge-rim text-forge-silver text-sm rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-forge-ember"
          >
            <option value="users">Users</option>
            <option value="orders">Orders</option>
            <option value="products">Products</option>
          </select>

          <span className="px-2 py-0.5 bg-forge-plate border border-forge-rim rounded text-forge-ember text-xs font-mono uppercase">
            {activeSchema}
          </span>

          <span className="text-forge-ash text-xs">
            {conditionCount} {conditionCount === 1 ? "condition" : "conditions"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="px-3 py-1 bg-forge-plate hover:bg-forge-rim border border-forge-rim text-forge-silver text-xs rounded transition-colors"
          >
            Export JSON
          </button>
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1 bg-forge-plate hover:bg-forge-rim border border-forge-rim text-forge-silver text-xs rounded transition-colors"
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
            className="px-3 py-1 bg-forge-plate hover:bg-forge-rim border border-forge-rim text-forge-silver text-xs rounded transition-colors"
          >
            Reset Query
          </button>
        </div>
      </div>

      {/* Error Message */}
      {importErrorMessage && (
        <div className="px-4 py-2 bg-forge-danger/10 border border-forge-danger text-forge-danger text-xs font-mono rounded animate-in fade-in slide-in-from-top-1 duration-200">
          Import Error: {importErrorMessage}
        </div>
      )}

      {/* Builder Root */}
      <div className="bg-forge-void rounded-lg">
        <ConditionGroup groupId={tree.id} depth={0} />
      </div>
    </div>
  );
}
