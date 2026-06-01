"use client";

import React, { useCallback, useState } from "react";

import type { GroupNode, QueryNode } from "@/lib/queryEngine/types";
import { useQueryStore } from "@/store/queryStore";

import RuleRow from "./RuleRow";

interface ConditionGroupProps {
  groupId: string;
  depth: number;
}

function findGroup(node: QueryNode, id: string): GroupNode | null {
  if (node.type !== "group") return null;
  if (node.id === id) return node;
  for (const child of node.children) {
    const found = findGroup(child, id);
    if (found) return found;
  }
  return null;
}

function ConditionGroup({ groupId, depth }: ConditionGroupProps) {
  const group = useQueryStore((s) => findGroup(s.tree, groupId));
  const validationErrors = useQueryStore((s) => s.validationErrors);
  const addRule = useQueryStore((s) => s.addRule);
  const addGroup = useQueryStore((s) => s.addGroup);
  const removeNode = useQueryStore((s) => s.removeNode);
  const setLogic = useQueryStore((s) => s.setLogic);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleToggleCollapse = useCallback(() => setIsCollapsed((v) => !v), []);
  const handleSetAnd = useCallback(
    () => setLogic(groupId, "AND"),
    [setLogic, groupId],
  );
  const handleSetOr = useCallback(
    () => setLogic(groupId, "OR"),
    [setLogic, groupId],
  );
  const handleAddRule = useCallback(() => addRule(groupId), [addRule, groupId]);
  const handleAddGroup = useCallback(
    () => addGroup(groupId),
    [addGroup, groupId],
  );
  const handleRemove = useCallback(
    () => removeNode(groupId),
    [removeNode, groupId],
  );

  if (!group) return null;

  const error = validationErrors.find((e) => e.nodeId === groupId);

  return (
    <div
      className="border border-forge-rim rounded-lg"
      style={{ marginLeft: depth * 16 }}
    >
      {/* Group header */}
      <div className="flex items-center gap-2 p-3 bg-forge-plate rounded-t-lg flex-wrap">
        {/* Collapse toggle */}
        <button
          type="button"
          onClick={handleToggleCollapse}
          aria-label={isCollapsed ? "Expand group" : "Collapse group"}
          className="text-forge-ash hover:text-forge-silver transition-colors text-sm w-4 shrink-0"
        >
          {isCollapsed ? "▶" : "▼"}
        </button>

        {/* AND / OR toggle */}
        <div className="flex rounded overflow-hidden border border-forge-rim">
          <button
            type="button"
            onClick={handleSetAnd}
            className={`px-3 py-1 text-xs font-mono transition-colors ${
              group.logic === "AND"
                ? "bg-forge-ember text-forge-void"
                : "bg-forge-steel text-forge-ash hover:text-forge-silver"
            }`}
          >
            AND
          </button>
          <button
            type="button"
            onClick={handleSetOr}
            className={`px-3 py-1 text-xs font-mono transition-colors ${
              group.logic === "OR"
                ? "bg-forge-ember text-forge-void"
                : "bg-forge-steel text-forge-ash hover:text-forge-silver"
            }`}
          >
            OR
          </button>
        </div>

        {/* Add Rule */}
        <button
          type="button"
          onClick={handleAddRule}
          className="px-2 py-1 text-xs font-mono text-forge-ash hover:text-forge-silver border border-forge-rim rounded transition-colors"
        >
          + Rule
        </button>

        {/* Add Group */}
        <button
          type="button"
          onClick={handleAddGroup}
          className="px-2 py-1 text-xs font-mono text-forge-ash hover:text-forge-silver border border-forge-rim rounded transition-colors"
        >
          + Group
        </button>

        {/* Remove Group — hidden at root */}
        {depth > 0 && (
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove group"
            className="ml-auto text-forge-ash hover:text-forge-danger transition-colors text-sm"
          >
            ×
          </button>
        )}
      </div>

      {/* Group error */}
      {error && (
        <p className="text-forge-danger text-xs font-mono px-3 py-1 bg-forge-plate border-t border-forge-rim">
          {error.message}
        </p>
      )}

      {/* Children */}
      {!isCollapsed && (
        <div className="p-3 space-y-2">
          {group.children.map((child) =>
            child.type === "rule" ? (
              <RuleRow key={child.id} ruleId={child.id} groupId={groupId} />
            ) : (
              <ConditionGroup
                key={child.id}
                groupId={child.id}
                depth={depth + 1}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}

export default React.memo(ConditionGroup);
