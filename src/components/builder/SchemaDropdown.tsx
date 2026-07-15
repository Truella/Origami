'use client'

import { useState, useRef, useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons'
import { SCHEMAS } from '@/lib/schemas'
import type { SchemaKey } from '@/lib/queryEngine/types'

interface SchemaDropdownProps {
  value: SchemaKey
  onChange: (key: SchemaKey) => void
}

export default function SchemaDropdown({ value, onChange }: SchemaDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const keys = Object.keys(SCHEMAS) as SchemaKey[]

  return (
    <div ref={ref} className="relative" data-testid="schema-selector">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-md border border-border bg-surface text-text-secondary hover:text-text-primary hover:border-text-secondary transition-colors cursor-pointer min-w-[130px]"
      >
        <span className="flex-1 text-left">{value.charAt(0).toUpperCase() + value.slice(1)}</span>
        <HugeiconsIcon
          icon={open ? ArrowUp01Icon : ArrowDown01Icon}
          size={12}
          strokeWidth={1.5}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-full bg-surface-elevated border border-border rounded-md shadow-lg z-50 overflow-hidden">
          {keys.map((key) => (
            <button
              key={key}
              data-testid={`schema-tab-${key}`}
              onClick={() => {
                onChange(key)
                setOpen(false)
              }}
              className={`w-full text-left text-xs px-3 py-2 transition-colors cursor-pointer ${
                key === value
                  ? 'bg-accent/10 text-accent font-medium'
                  : 'text-text-secondary hover:bg-surface hover:text-text-primary'
              }`}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
