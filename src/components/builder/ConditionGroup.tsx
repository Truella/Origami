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
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DragDropVerticalIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  PlusSignIcon,
  Delete02Icon,
  AlertCircleIcon,
} from "@hugeicons/core-free-icons";

import type { GroupNode, QueryNode } from "@/lib/queryEngine/types";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import { SCHEMAS } from "@/lib/schemas";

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
  const { addRule, addGroup, removeNode, setLogic, moveNode, touchNode, revalidate } = useQueryStore();
  const activeSchema = useSchemaStore((s) => s.activeSchema);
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
  };

  const handleToggleCollapse = useCallback(() => setIsCollapsed((v) => !v), []);
  const handleSetAnd = useCallback(
    () => {
      setLogic(groupId, "AND");
      touchNode(groupId);
      revalidate(SCHEMAS[activeSchema]);
    },
    [setLogic, groupId, touchNode, revalidate, activeSchema],
  );
  const handleSetOr = useCallback(
    () => {
      setLogic(groupId, "OR");
      touchNode(groupId);
      revalidate(SCHEMAS[activeSchema]);
    },
    [setLogic, groupId, touchNode, revalidate, activeSchema],
  );
  const handleAddRule = useCallback(
    () => {
      addRule(groupId);
      touchNode(groupId);
      revalidate(SCHEMAS[activeSchema]);
    },
    [addRule, groupId, touchNode, revalidate, activeSchema],
  );
  const handleAddGroup = useCallback(
    () => {
      addGroup(groupId);
      touchNode(groupId);
      revalidate(SCHEMAS[activeSchema]);
    },
    [addGroup, groupId, touchNode, revalidate, activeSchema],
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
        touchNode(groupId);
        revalidate(SCHEMAS[activeSchema]);
      }
    },
    [group, groupId, moveNode, touchNode, revalidate, activeSchema],
  );

  if (!group) return null;

  const error = validationErrors.find((e) => e.nodeId === groupId);

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid="condition-group"
      className={`border border-border rounded-lg bg-surface ${depth > 0 ? 'ml-4' : ''}`}
    >
      {/* Group header */}
      <div className="flex items-center gap-2 p-3 border-b border-border-subtle flex-wrap group">
        {/* Drag handle for nested groups */}
        {depth > 0 && (
          <span
            {...attributes}
            {...listeners}
            className="text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity cursor-grab select-none flex items-center justify-center"
          >
            <HugeiconsIcon icon={DragDropVerticalIcon} size={16} strokeWidth={1.5} />
          </span>
        )}

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={handleToggleCollapse}
          aria-label={isCollapsed ? "Expand group" : "Collapse group"}
          data-testid="collapse-toggle"
          className="text-text-tertiary hover:text-text-primary transition-colors text-sm w-4 shrink-0 flex items-center justify-center cursor-pointer"
        >
          <motion.span
            animate={{ rotate: isCollapsed ? -90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <HugeiconsIcon icon={isCollapsed ? ArrowUp01Icon : ArrowDown01Icon} size={16} strokeWidth={1.5} />
          </motion.span>
        </button>

        {/* AND / OR toggle pills */}
        <div className="flex gap-1">
          <button
            type="button"
            onClick={handleSetAnd}
            data-testid="logic-and"
            className={`px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
              group.logic === "AND"
                ? "bg-accent text-accent-foreground"
                : "bg-transparent text-text-tertiary hover:text-text-secondary"
            }`}
          >
            AND
          </button>
          <button
            type="button"
            onClick={handleSetOr}
            data-testid="logic-or"
            className={`px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
              group.logic === "OR"
                ? "bg-accent text-accent-foreground"
                : "bg-transparent text-text-tertiary hover:text-text-secondary"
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
          className="bg-transparent border border-border text-text-secondary text-sm px-3 py-1.5 rounded-md hover:border-text-secondary hover:text-text-primary transition-colors flex items-center gap-1 cursor-pointer"
        >
          <HugeiconsIcon icon={PlusSignIcon} size={16} strokeWidth={1.5} />
          Rule
        </button>

        {/* Add Group */}
        <button
          type="button"
          onClick={handleAddGroup}
          data-testid="add-group"
          className={
            depth === 0
              ? "bg-accent text-accent-foreground text-sm font-medium px-3 py-1.5 rounded-md hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
              : "bg-transparent border border-border text-text-secondary text-sm px-3 py-1.5 rounded-md hover:border-text-secondary hover:text-text-primary transition-colors flex items-center gap-1 cursor-pointer"
          }
        >
          <HugeiconsIcon icon={PlusSignIcon} size={16} strokeWidth={1.5} />
          Group
        </button>

        {/* Remove Group — hidden at root */}
        {depth > 0 && (
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove group"
            data-testid="remove-group"
            className="ml-auto text-text-tertiary hover:text-danger transition-colors cursor-pointer"
          >
            <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Group error */}
      {error && (
        <div className="text-xs text-danger mt-1 flex items-center gap-1 px-3 py-1">
          <HugeiconsIcon icon={AlertCircleIcon} size={12} strokeWidth={1.5} />
          {error.message}
        </div>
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
