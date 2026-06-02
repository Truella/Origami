'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import SubPageHeader from '@/components/builder/SubPageHeader'
import { useUIStore } from '@/store/uiStore'
import { useQueryStore } from '@/store/queryStore'
import { useSchemaStore } from '@/store/schemaStore'
import { HugeiconsIcon } from '@hugeicons/react'
import { BookmarkIcon, Delete02Icon, ArrowRight01Icon, PlusSignIcon } from '@hugeicons/core-free-icons'

const SCHEMA_BADGE_COLORS: Record<string, string> = {
  users:    'text-blue-400 bg-blue-400/10 border-blue-400/20',
  orders:   'text-purple-400 bg-purple-400/10 border-purple-400/20',
  products: 'text-success bg-success/10 border-success/20',
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function PresetsPage() {
  const router = useRouter()
  const presets = useUIStore(s => s.presets)
  const savePreset = useUIStore(s => s.savePreset)
  const loadPreset = useUIStore(s => s.loadPreset)
  const deletePreset = useUIStore(s => s.deletePreset)

  const [isSaving, setIsSaving] = useState(false)
  const [presetName, setPresetName] = useState('')

  const handleSave = () => {
    if (!presetName.trim()) return
    savePreset(presetName.trim())
    setPresetName('')
    setIsSaving(false)
  }

  const handleLoad = (presetId: string) => {
    loadPreset(presetId)
    router.push('/builder')
  }

  return (
    <div className="flex flex-col h-full">
      <SubPageHeader
        title="Saved Queries"
        description="Save and reload your most useful queries."
      />

      {/* Save current query bar */}
      <div className="px-6 py-3 border-b border-border shrink-0">
        {!isSaving ? (
          <button
            onClick={() => setIsSaving(true)}
            className="flex items-center justify-center gap-2 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-text-secondary rounded-md px-3 py-2 transition-colors w-full cursor-pointer"
          >
            <HugeiconsIcon icon={PlusSignIcon} size={14} strokeWidth={2} />
            Save Current Query
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <input
              autoFocus
              type="text"
              placeholder="Preset name..."
              value={presetName}
              onChange={e => setPresetName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setIsSaving(false) }}
              className="flex-1 bg-surface-elevated border border-border rounded-md px-3 py-1.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-text-secondary transition-colors"
            />
            <button
              onClick={handleSave}
              disabled={!presetName.trim()}
              className="bg-accent text-accent-foreground text-xs font-medium px-3 py-1.5 rounded-md hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Save
            </button>
            <button
              onClick={() => { setIsSaving(false); setPresetName('') }}
              className="text-xs text-text-tertiary hover:text-text-primary transition-colors px-2 py-1.5 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Presets list */}
      <div className="flex-1 overflow-auto">
        {presets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-20 gap-3">
            <HugeiconsIcon icon={BookmarkIcon} size={40} strokeWidth={1} className="text-text-tertiary" />
            <p className="text-sm font-medium text-text-secondary">No saved queries</p>
            <p className="text-xs text-text-tertiary">Save your current query using the button above.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {presets.map(preset => (
              <div
                key={preset.id}
                className="flex items-center justify-between px-6 py-4 hover:bg-surface-elevated transition-colors"
              >
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text-primary truncate">{preset.name}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded border shrink-0 ${SCHEMA_BADGE_COLORS[preset.schemaKey]}`}>
                      {preset.schemaKey}
                    </span>
                  </div>
                  <span className="text-xs text-text-tertiary">{formatDate(preset.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-4">
                  <button
                    onClick={() => handleLoad(preset.id)}
                    className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-text-secondary rounded-md px-3 py-1.5 transition-colors cursor-pointer"
                  >
                    Load
                    <HugeiconsIcon icon={ArrowRight01Icon} size={12} strokeWidth={2} />
                  </button>
                  <button
                    onClick={() => deletePreset(preset.id)}
                    className="text-text-tertiary hover:text-danger transition-colors p-1.5 cursor-pointer"
                  >
                    <HugeiconsIcon icon={Delete02Icon} size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
