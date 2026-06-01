"use client";

import React, { useCallback, useMemo } from "react";

import { SCHEMAS } from "@/lib/schemas";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import type { SchemaKey, QueryNode } from "@/lib/queryEngine/types";

import ConditionGroup from "./ConditionGroup";

function countConditions(node: QueryNode): number {
  if (node.type === "rule") return 1;
  return node.children.reduce((acc, child) => acc + countConditions(child), 0);
}

export default function QueryBuilder() {
  const tree = useQueryStore((s) => s.tree);
  const { resetTree, revalidate } = useQueryStore();
  const activeSchema = useSchemaStore((s) => s.activeSchema);
  const setActiveSchema = useSchemaStore((s) => s.setActiveSchema);

  const conditionCount = useMemo(() => countConditions(tree), [tree]);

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

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-forge-steel border border-forge-rim p-2 rounded-lg">
        <div className="flex items-center gap-3">
          <select
            value={activeSchema}
            onChange={handleSchemaChange}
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

        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1 bg-forge-plate hover:bg-forge-rim border border-forge-rim text-forge-silver text-xs rounded transition-colors"
        >
          Reset Query
        </button>
      </div>

      {/* Builder Root */}
      <div className="bg-forge-void rounded-lg">
        <ConditionGroup groupId={tree.id} depth={0} />
      </div>
    </div>
  );
}
