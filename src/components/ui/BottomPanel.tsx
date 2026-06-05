'use client'

import React, { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons'
import QueryPreview from '@/components/preview/QueryPreview'
import ResultsPanel from '@/components/results/ResultsPanel'
import { useUIStore } from '@/store/uiStore'

export default function BottomPanel() {
  const isPanelOpen = useUIStore(s => s.isPanelOpen)
  const isQueryPreviewCollapsed = useUIStore(s => s.isQueryPreviewCollapsed)
  const togglePanel = useUIStore(s => s.togglePanel)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'j') {
        e.preventDefault()
        togglePanel()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [togglePanel])

  return (
    <div 
      className="flex flex-col border-t border-border transition-all duration-200 overflow-hidden"
      style={{ height: isPanelOpen ? '340px' : '40px' }}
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
          onClick={togglePanel} 
          className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
          aria-label={isPanelOpen ? "Collapse panel" : "Expand panel"}
        >
          <HugeiconsIcon icon={isPanelOpen ? ArrowDown01Icon : ArrowUp01Icon} size={16} strokeWidth={1.5} />
        </button>
      </div>

      {/* Panel content — hidden when collapsed */}
      {isPanelOpen && (
        <div className="flex flex-1 divide-x divide-border overflow-hidden">
          <div 
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isQueryPreviewCollapsed ? 'w-0 flex-[0_0_0%]' : 'flex-1'
            }`}
          >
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
