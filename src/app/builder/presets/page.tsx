'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import SubPageHeader from '@/components/builder/SubPageHeader'
import { useUIStore } from '@/store/uiStore'
import { exportPresets, importPresets } from '@/lib/queryEngine/serializer'
import type { ImportError } from '@/lib/queryEngine/types'
import type { PresetData } from '@/lib/queryEngine/serializer'
import { HugeiconsIcon } from '@hugeicons/react'
import { BookmarkIcon, Delete02Icon, ArrowRight01Icon, PlusSignIcon, Download01Icon, Upload01Icon } from '@hugeicons/core-free-icons'

const SCHEMA_BADGE_COLORS: Record<string, string> = {
  users:     'text-blue-400 bg-blue-400/10 border-blue-400/20',
  orders:    'text-purple-400 bg-purple-400/10 border-purple-400/20',
  products:  'text-success bg-success/10 border-success/20',
  employees: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  books:     'text-rose-400 bg-rose-400/10 border-rose-400/20',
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
  const [importMessage, setImportMessage] = useState<string | null>(null)
  const [importMessageType, setImportMessageType] = useState<'error' | 'success'>('error')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExportAll = () => {
    const json = exportPresets(presets)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `forge-presets-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      const result = importPresets(text)

      const err = result as ImportError
      if (err.type === 'ImportError') {
        setImportMessage(err.message)
        setImportMessageType('error')
        setTimeout(() => setImportMessage(null), 4000)
        return
      }

      const imported = result as PresetData[]
      const existingIds = new Set(presets.map(p => p.id))
      const newPresets = imported.filter(p => !existingIds.has(p.id))

      if (newPresets.length === 0) {
        setImportMessage('All presets already exist — nothing new to import.')
        setImportMessageType('success')
        setTimeout(() => setImportMessage(null), 4000)
        return
      }

      const merged = [...presets, ...newPresets]
      localStorage.setItem('forge-presets', JSON.stringify(merged))
      useUIStore.setState({ presets: merged })

      setImportMessage(`Imported ${newPresets.length} preset${newPresets.length !== 1 ? 's' : ''}.`)
      setImportMessageType('success')
      setTimeout(() => setImportMessage(null), 4000)
    }
    reader.readAsText(file)

    // Reset input so re-selecting the same file triggers onChange again
    e.target.value = ''
  }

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

      {/* Save / Export / Import bar */}
      <div className="px-6 py-3 border-b border-border shrink-0 space-y-2">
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

        <div className="flex items-center gap-2">
          {presets.length > 0 && (
            <button
              onClick={handleExportAll}
              className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-text-secondary rounded-md px-3 py-1.5 transition-colors cursor-pointer"
            >
              <HugeiconsIcon icon={Download01Icon} size={14} strokeWidth={1.5} />
              Export All
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-text-secondary rounded-md px-3 py-1.5 transition-colors cursor-pointer"
          >
            <HugeiconsIcon icon={Upload01Icon} size={14} strokeWidth={1.5} />
            Import
          </button>
        </div>

        {importMessage && (
          <div className={`px-3 py-1.5 text-xs rounded ${
            importMessageType === 'error'
              ? 'bg-danger-subtle border border-danger text-danger'
              : 'bg-success/10 border border-success text-success'
          }`}>
            {importMessageType === 'error' ? 'Import Error: ' : ''}{importMessage}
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
