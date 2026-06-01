'use client'

import React from 'react'

import { SCHEMAS } from '@/lib/schemas'
import type { FieldType, SchemaKey } from '@/lib/queryEngine/types'

interface FieldSelectorProps {
  value: string
  onChange: (field: string, fieldType: FieldType) => void
  schemaKey: SchemaKey
}

function FieldSelector({ value, onChange, schemaKey }: FieldSelectorProps) {
  const schema = SCHEMAS[schemaKey]

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const field = e.target.value
    if (!field) return
    onChange(field, schema[field].type)
  }

  return (
    <select
      value={value}
      onChange={handleChange}
      data-testid="field-selector"
      className="bg-forge-plate border border-forge-rim text-forge-silver rounded px-3 py-1.5 text-sm font-mono focus:border-forge-ember focus:outline-none"
    >
      <option value="">Select field...</option>
      {Object.entries(schema).map(([key, fieldSchema]) => (
        <option key={key} value={key}>
          {fieldSchema.label ?? key}
        </option>
      ))}
    </select>
  )
}

export default React.memo(FieldSelector)
