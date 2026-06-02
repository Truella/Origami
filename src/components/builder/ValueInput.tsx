'use client'

import React, { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon } from '@hugeicons/core-free-icons'

import type { FieldSchema, FieldType, Operator } from '@/lib/queryEngine/types'
import { NO_VALUE_OPERATORS } from '@/lib/utils/operators'

interface ValueInputProps {
  fieldType: FieldType | null
  operator: Operator | ''
  value: unknown
  valueTo?: unknown
  fieldSchema?: FieldSchema
  onChange: (value: unknown, valueTo?: unknown) => void
}

const inputClass =
  'bg-surface-elevated border border-border text-text-primary rounded-md px-3 py-1.5 text-sm focus:border-text-secondary focus:outline-none w-full'

const disabledInputClass =
  'bg-surface-elevated border border-border text-text-tertiary rounded-md px-3 py-1.5 text-sm opacity-40 cursor-not-allowed w-full'

// Tag input for inArray operator
function TagInput({ value, onChange }: { value: unknown; onChange: (v: string[]) => void }) {
  const tags = Array.isArray(value) ? (value as string[]) : []
  const [input, setInput] = useState('')

  function addTag(raw: string) {
    const tag = raw.trim()
    if (tag && !tags.includes(tag)) onChange([...tags, tag])
    setInput('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(input)
    } else if (e.key === 'Backspace' && input === '' && tags.length > 0) {
      onChange(tags.slice(0, -1))
    }
  }

  function removeTag(index: number) {
    onChange(tags.filter((_, i) => i !== index))
  }

  return (
    <div className="flex flex-wrap gap-1.5 items-center bg-surface-elevated border border-border rounded-md px-2 py-1.5 focus-within:border-text-secondary min-w-[180px]">
      {tags.map((tag, i) => (
        <span key={i} className="flex items-center gap-1 bg-surface border border-border text-text-secondary text-xs rounded px-2 py-0.5">
          {tag}
          <button type="button" onClick={() => removeTag(i)} className="text-text-tertiary hover:text-danger leading-none">×</button>
        </span>
      ))}
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => { if (input) addTag(input) }}
        placeholder="Type and press Enter..."
        className="bg-transparent text-text-primary text-sm focus:outline-none flex-1 min-w-[120px] placeholder:text-text-tertiary"
      />
    </div>
  )
}

function ValueInput({ fieldType, operator, value, valueTo, fieldSchema, onChange }: ValueInputProps) {
  const [regexError, setRegexError] = useState<string | null>(null)
  const [dateError, setDateError] = useState<string | null>(null)

  // No value needed for null-check operators
  if (operator && (NO_VALUE_OPERATORS as string[]).includes(operator)) return null

  // Between: two inputs side by side
  if (operator === 'between') {
    const handleDateBlur = () => {
      if (fieldType === 'date' && value && valueTo) {
        if (new Date(value as string) > new Date(valueTo as string)) {
          setDateError('Start date must be before or equal to end date')
        } else {
          setDateError(null)
        }
      }
    }

    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <input
            type={fieldType === 'date' ? 'date' : 'number'}
            value={value as string ?? ''}
            onChange={(e) => onChange(e.target.value, valueTo)}
            onBlur={handleDateBlur}
            data-testid="value-input-from"
            className={inputClass}
            placeholder="From"
          />
          <span className="text-text-tertiary text-sm shrink-0">and</span>
          <input
            type={fieldType === 'date' ? 'date' : 'number'}
            value={valueTo as string ?? ''}
            onChange={(e) => onChange(value, e.target.value)}
            onBlur={handleDateBlur}
            data-testid="value-input-to"
            className={inputClass}
            placeholder="To"
          />
        </div>
        {dateError && (
          <p className="text-xs text-danger mt-1 flex items-center gap-1">
            <HugeiconsIcon icon={AlertCircleIcon} size={12} strokeWidth={1.5} />
            {dateError}
          </p>
        )}
      </div>
    )
  }

  // inArray: tag input
  if (operator === 'inArray') {
    return <TagInput value={value} onChange={(v) => onChange(v)} />
  }

  // Disabled when no field selected yet
  if (!fieldType) {
    return <input type="text" value="" readOnly disabled data-testid="value-input-disabled" className={disabledInputClass} placeholder="Select a field first" />
  }

  // Type-aware inputs
  switch (fieldType) {
    case 'string': {
      const isRegex = operator === 'regex'
      const handleRegexBlur = () => {
        if (isRegex && value) {
          try {
            new RegExp(value as string)
            setRegexError(null)
          } catch {
            setRegexError('Invalid regex pattern')
          }
        } else {
          setRegexError(null)
        }
      }

      return (
        <div className="flex flex-col gap-1">
          <input
            type="text"
            value={value as string ?? ''}
            onChange={(e) => onChange(e.target.value)}
            onBlur={handleRegexBlur}
            data-testid="value-input-string"
            className={inputClass}
            placeholder={isRegex ? "Enter regex..." : "Enter value..."}
          />
          {regexError && (
            <p className="text-xs text-danger mt-1 flex items-center gap-1">
              <HugeiconsIcon icon={AlertCircleIcon} size={12} strokeWidth={1.5} />
              {regexError}
            </p>
          )}
        </div>
      )
    }

    case 'number':
      return (
        <input
          type="number"
          value={value as string ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          data-testid="value-input-number"
          className={inputClass}
          placeholder="Enter number..."
        />
      )

    case 'date':
      return (
        <input
          type="date"
          value={value as string ?? ''}
          onChange={(e) => onChange(e.target.value)}
          data-testid="value-input-date"
          className={inputClass}
        />
      )

    case 'enum': {
      const options = fieldSchema?.options ?? []
      return (
        <select
          value={value as string ?? ''}
          onChange={(e) => onChange(e.target.value)}
          data-testid="value-input-enum"
          className={inputClass}
        >
          <option value="">Select value...</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )
    }

    case 'boolean':
      return (
        <div className="flex items-center gap-4" data-testid="value-input-boolean">
          {(['true', 'false'] as const).map((opt) => (
            <label key={opt} className="flex items-center gap-1.5 text-text-secondary text-sm font-medium cursor-pointer">
              <input
                type="radio"
                value={opt}
                checked={String(value) === opt}
                onChange={() => onChange(opt === 'true')}
                className="accent-accent"
              />
              {opt === 'true' ? 'True' : 'False'}
            </label>
          ))}
        </div>
      )


    default:
      return null
  }
}

export default React.memo(ValueInput)
