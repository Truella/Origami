'use client'

import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { HugeiconsIcon } from '@hugeicons/react'
import { DragDropVerticalIcon, Delete02Icon, AlertCircleIcon } from '@hugeicons/core-free-icons'

import type { RuleNode } from '@/lib/queryEngine/types'
import { SCHEMAS } from '@/lib/schemas'
import { useQueryStore } from '@/store/queryStore'
import { useSchemaStore } from '@/store/schemaStore'

import FieldSelector from './FieldSelector'
import OperatorSelector from './OperatorSelector'
import ValueInput from './ValueInput'

interface RuleRowProps {
  ruleId: string
  groupId: string
  isDraggable?: boolean
}

function findRule(tree: import('@/lib/queryEngine/types').QueryTree, id: string): RuleNode | null {
  for (const child of tree.children) {
    if (child.type === 'rule' && child.id === id) return child
    if (child.type === 'group') {
      const found = findRule(child, id)
      if (found) return found
    }
  }
  return null
}

function RuleRow({ ruleId, isDraggable }: RuleRowProps) {
  const rule = useQueryStore((s) => findRule(s.tree, ruleId))
  const validationErrors = useQueryStore((s) => s.validationErrors)
  const { updateRule, removeNode, touchNode, revalidate } = useQueryStore()
  const activeSchema = useSchemaStore((s) => s.activeSchema)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ruleId, disabled: !isDraggable })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: (isDragging ? "relative" : undefined) as React.CSSProperties["position"],
    zIndex: isDragging ? 10 : 1,
  }

  if (!rule) return null

  const schema = SCHEMAS[activeSchema]
  const fieldType = schema[rule.field]?.type ?? null
  const fieldSchema = rule.field ? schema[rule.field] : undefined
  const error = validationErrors.find((e) => e.nodeId === ruleId)

  function handleFieldChange(field: string) {
    updateRule(ruleId, { field, operator: 'equals', value: '' })
    touchNode(ruleId)
    revalidate(SCHEMAS[activeSchema])
  }

  function handleOperatorChange(operator: RuleNode['operator']) {
    updateRule(ruleId, { operator, value: '' })
    touchNode(ruleId)
    revalidate(SCHEMAS[activeSchema])
  }

  function handleValueChange(value: unknown, valueTo?: unknown) {
    updateRule(ruleId, { value, valueTo })
    touchNode(ruleId)
    revalidate(SCHEMAS[activeSchema])
  }

  return (
    <div ref={setNodeRef} style={style} data-testid="rule-row" className="group flex flex-col gap-1">
      <div className="flex items-start gap-2 p-3 group w-full">
        {/* Drag handle */}
        <span
          {...attributes}
          {...listeners}
          className="text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity cursor-grab select-none flex items-center shrink-0 mt-2"
        >
          <HugeiconsIcon icon={DragDropVerticalIcon} size={16} strokeWidth={1.5} />
        </span>

        {/* Field selector — fixed width */}
        <div className="w-[30%] min-w-0 shrink-0">
          <FieldSelector
            value={rule.field}
            onChange={handleFieldChange}
            schemaKey={activeSchema}
          />
        </div>

        {/* Operator selector — fixed width */}
        <div className="w-[25%] min-w-0 shrink-0">
          <OperatorSelector
            value={rule.operator}
            fieldType={fieldType}
            onChange={handleOperatorChange}
          />
        </div>

        {/* Value input — takes remaining space */}
        <div className="flex-1 min-w-0">
          <ValueInput
            fieldType={fieldType}
            operator={rule.operator}
            value={rule.value}
            valueTo={rule.valueTo}
            fieldSchema={fieldSchema}
            onChange={handleValueChange}
          />
        </div>

        {/* Delete button */}
        <button
          type="button"
          onClick={() => removeNode(ruleId)}
          aria-label="Remove rule"
          data-testid="remove-rule"
          className="opacity-0 group-hover:opacity-100 transition-opacity text-text-tertiary hover:text-danger shrink-0 mt-1.5"
        >
          <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={1.5} />
        </button>
      </div>

      {error && (
        <div className="text-xs text-danger mt-1 flex items-center gap-1 pl-10">
          <HugeiconsIcon icon={AlertCircleIcon} size={12} strokeWidth={1.5} />
          {error.message}
        </div>
      )}
    </div>
  )
}

export default React.memo(RuleRow)
