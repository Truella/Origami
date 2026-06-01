"use client";

import React, { useCallback, useState } from "react";
import { DndContext, DragEndEvent, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion, AnimatePresence } from "framer-motion";

import type { GroupNode, QueryNode } from "@/lib/queryEngine/types";
import { useQueryStore } from "@/store/queryStore";

import RuleRow from "./RuleRow";

interface ConditionGroupProps {
  groupId: string;
  depth: number;
  isDraggable?: boolean;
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

function ConditionGroup({ groupId, depth, isDraggable }: ConditionGroupProps) {
  const group = useQueryStore((s) => findGroup(s.tree, groupId));
  const validationErrors = useQueryStore((s) => s.validationErrors);
  const { addRule, addGroup, removeNode, setLogic, moveNode } = useQueryStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: groupId, disabled: !isDraggable });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: (isDragging ? "relative" : undefined) as React.CSSProperties["position"],
    zIndex: isDragging ? 10 : 1,
    marginLeft: depth * 16,
  };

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

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id && group) {
        const newIndex = group.children.findIndex((c) => c.id === over.id);
        moveNode(String(active.id), groupId, newIndex);
      }
    },
    [group, groupId, moveNode],
  );

  if (!group) return null;

  const error = validationErrors.find((e) => e.nodeId === groupId);

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid="condition-group"
      className="border border-forge-rim rounded-lg bg-forge-void"
    >
      {/* Group header */}
      <div className="flex items-center gap-2 p-3 bg-forge-plate rounded-t-lg flex-wrap group">
        {/* Drag handle for nested groups */}
        {depth > 0 && (
          <span
            {...attributes}
            {...listeners}
            className="text-forge-ash opacity-0 group-hover:opacity-100 transition-opacity cursor-grab select-none text-base active:cursor-grabbing"
          >
            ⠿
          </span>
        )}

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={handleToggleCollapse}
          aria-label={isCollapsed ? "Expand group" : "Collapse group"}
          data-testid="collapse-toggle"
          className="text-forge-ash hover:text-forge-silver transition-colors text-sm w-4 shrink-0 flex items-center justify-center"
        >
          <motion.span
            animate={{ rotate: isCollapsed ? -90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            ▼
          </motion.span>
        </button>

        {/* AND / OR toggle */}
        <div className="flex rounded overflow-hidden border border-forge-rim">
          <button
            type="button"
            onClick={handleSetAnd}
            data-testid="logic-and"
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
            data-testid="logic-or"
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
          data-testid="add-rule"
          className="px-2 py-1 text-xs font-mono text-forge-ash hover:text-forge-silver border border-forge-rim rounded transition-colors"
        >
          + Rule
        </button>

        {/* Add Group */}
        <button
          type="button"
          onClick={handleAddGroup}
          data-testid="add-group"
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
            data-testid="remove-group"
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
      <motion.div
        initial={false}
        animate={{ height: isCollapsed ? 0 : "auto", opacity: isCollapsed ? 0 : 1 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        style={{ overflow: "hidden" }}
      >
        <div className="p-3 space-y-2" data-testid="group-children">
          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={group.children.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <AnimatePresence initial={false}>
                {group.children.map((child) => (
                  <motion.div
                    key={child.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    layout
                  >
                    {child.type === "rule" ? (
                      <RuleRow ruleId={child.id} groupId={groupId} isDraggable />
                    ) : (
                      <ConditionGroup
                        groupId={child.id}
                        depth={depth + 1}
                        isDraggable
                      />
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </SortableContext>
          </DndContext>
        </div>
      </motion.div>
    </div>
  );
}

export default React.memo(ConditionGroup);
