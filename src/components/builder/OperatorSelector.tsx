'use client'

import React from 'react'

import type { FieldType, Operator } from '@/lib/queryEngine/types'
import { OPERATOR_LABELS, getOperatorsForType } from '@/lib/utils/operators'

interface OperatorSelectorProps {
  value: Operator | ''
  fieldType: FieldType | null
  onChange: (operator: Operator) => void
}

function OperatorSelector({ value, fieldType, onChange }: OperatorSelectorProps) {
  const operators = fieldType ? getOperatorsForType(fieldType) : []

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    if (e.target.value) onChange(e.target.value as Operator)
  }

  return (
    <select
      value={value}
      onChange={handleChange}
      disabled={fieldType === null}
      data-testid="operator-selector"
      className="bg-surface-elevated border border-border text-text-primary rounded-md px-3 py-1.5 text-sm focus:border-text-secondary focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed w-full"
    >
      <option value="">{fieldType === null ? 'Select field first' : 'Select operator...'}</option>
      {operators.map((op) => (
        <option key={op} value={op}>
          {OPERATOR_LABELS[op]}
        </option>
      ))}
    </select>
  )
}

export default React.memo(OperatorSelector)
