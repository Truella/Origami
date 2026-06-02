'use client'

import React, { useState, useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons'
import QueryPreview from '@/components/preview/QueryPreview'
import ResultsPanel from '@/components/results/ResultsPanel'

export default function BottomPanel() {
  const [isOpen, setIsOpen] = useState(true)

  const toggleOpen = () => setIsOpen((prev) => !prev)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'j') {
        e.preventDefault()
        toggleOpen()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div 
      className="flex flex-col border-t border-border transition-all duration-200 overflow-hidden"
      style={{ height: isOpen ? '340px' : '40px' }}
    >
      {/* Tab bar — always visible */}
      <div className="flex items-center justify-between px-4 h-10 shrink-0 border-b border-border bg-surface">
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-text-secondary">Query Output</span>
          {/* keyboard shortcut hint */}
          <kbd className="text-[10px] text-text-tertiary bg-surface-elevated border border-border rounded px-1.5 py-0.5 font-sans">
            ⌘J
          </kbd>
        </div>
        <button 
          onClick={toggleOpen} 
          className="text-text-tertiary hover:text-text-primary transition-colors"
          aria-label={isOpen ? "Collapse panel" : "Expand panel"}
        >
          <HugeiconsIcon icon={isOpen ? ArrowDown01Icon : ArrowUp01Icon} size={16} strokeWidth={1.5} />
        </button>
      </div>

      {/* Panel content — hidden when collapsed */}
      {isOpen && (
        <div className="flex flex-1 divide-x divide-border overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <QueryPreview />
          </div>
          <div className="flex-1 overflow-hidden">
            <ResultsPanel />
          </div>
        </div>
      )}
    </div>
  )
}
