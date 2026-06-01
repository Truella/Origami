'use client'

import React from 'react'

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

function RuleRow({ ruleId }: RuleRowProps) {
  const rule = useQueryStore((s) => findRule(s.tree, ruleId))
  const validationErrors = useQueryStore((s) => s.validationErrors)
  const { updateRule, removeNode } = useQueryStore.getState()
  const activeSchema = useSchemaStore((s) => s.activeSchema)

  if (!rule) return null

  const schema = SCHEMAS[activeSchema]
  const fieldType = schema[rule.field]?.type ?? null
  const fieldSchema = rule.field ? schema[rule.field] : undefined
  const error = validationErrors.find((e) => e.nodeId === ruleId)

  function handleFieldChange(field: string) {
    updateRule(ruleId, { field, operator: 'equals', value: '' })
  }

  function handleOperatorChange(operator: RuleNode['operator']) {
    updateRule(ruleId, { operator, value: '' })
  }

  function handleValueChange(value: unknown, valueTo?: unknown) {
    updateRule(ruleId, { value, valueTo })
  }

  return (
    <div className="group flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {/* Drag handle — wired to DnD in PR-07 */}
        <span className="text-forge-ash opacity-0 group-hover:opacity-100 transition-opacity cursor-grab select-none text-base">
          ⠿
        </span>

        <FieldSelector
          value={rule.field}
          onChange={handleFieldChange}
          schemaKey={activeSchema}
        />

        <OperatorSelector
          value={rule.operator}
          fieldType={fieldType}
          onChange={handleOperatorChange}
        />

        <ValueInput
          fieldType={fieldType}
          operator={rule.operator}
          value={rule.value}
          valueTo={rule.valueTo}
          fieldSchema={fieldSchema}
          onChange={handleValueChange}
        />

        {/* Delete button */}
        <button
          type="button"
          onClick={() => removeNode(ruleId)}
          aria-label="Remove rule"
          className="opacity-0 group-hover:opacity-100 transition-opacity text-forge-ash hover:text-forge-danger text-lg leading-none shrink-0"
        >
          ×
        </button>
      </div>

      {error && (
        <p className="text-forge-danger text-xs font-mono pl-6">{error.message}</p>
      )}
    </div>
  )
}

export default React.memo(RuleRow)
