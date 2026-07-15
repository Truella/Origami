'use client'

import { useRouter } from 'next/navigation'
import SubPageHeader from '@/components/builder/SubPageHeader'
import { useUIStore } from '@/store/uiStore'
import { useQueryStore } from '@/store/queryStore'
import { useSchemaStore } from '@/store/schemaStore'
import { SCHEMAS } from '@/lib/schemas'
import { HugeiconsIcon } from '@hugeicons/react'
import { Clock01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'

import { QueryNode, GroupNode } from '@/lib/queryEngine/types'

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
    ' at ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

const SCHEMA_BADGE_COLORS: Record<string, string> = {
  users:     'text-blue-400 bg-blue-400/10 border-blue-400/20',
  orders:    'text-purple-400 bg-purple-400/10 border-purple-400/20',
  products:  'text-success bg-success/10 border-success/20',
  employees: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  books:     'text-rose-400 bg-rose-400/10 border-rose-400/20',
}

export default function HistoryPage() {
  const router = useRouter()
  const history = useUIStore(s => s.history)
  const clearHistory = useUIStore(s => s.clearHistory)
  const setTree = useQueryStore(s => s.setTree)
  const setActiveSchema = useSchemaStore(s => s.setActiveSchema)
  const revalidate = useQueryStore(s => s.revalidate)

  const handleLoad = (entry: typeof history[0]) => {
    setActiveSchema(entry.schemaKey)
    setTree(entry.tree)
    revalidate(SCHEMAS[entry.schemaKey])
    router.push('/builder')
  }

  return (
    <div className="flex flex-col h-full">
      <SubPageHeader
        title="Query History"
        description="Your last 20 executed queries. Click Load to restore any query."
      />

      {/* Actions bar */}
      {history.length > 0 && (
        <div className="flex items-center justify-between px-6 py-3 border-b border-border shrink-0">
          <span className="text-xs text-text-tertiary">{history.length} entr{history.length === 1 ? 'y' : 'ies'}</span>
          <button
            onClick={clearHistory}
            className="text-xs text-text-tertiary hover:text-danger transition-colors cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-auto">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-20 gap-3">
            <HugeiconsIcon icon={Clock01Icon} size={40} strokeWidth={1} className="text-text-tertiary" />
            <p className="text-sm font-medium text-text-secondary">No history yet</p>
            <p className="text-xs text-text-tertiary">Execute a query in the builder to see it here.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {history.map((entry) => {
              const ruleCount = countRules(entry.tree)
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-surface-elevated transition-colors group"
                >
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded border ${SCHEMA_BADGE_COLORS[entry.schemaKey]}`}>
                        {entry.schemaKey}
                      </span>
                      <span className="text-xs text-text-tertiary">{formatDate(entry.timestamp)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-text-secondary">{ruleCount} condition{ruleCount !== 1 ? 's' : ''}</span>
                      <span className={`text-xs font-medium ${entry.resultCount > 0 ? 'text-success' : 'text-text-tertiary'}`}>
                        {entry.resultCount} result{entry.resultCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-4">
                    <button
                      onClick={() => handleLoad(entry)}
                      className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-text-secondary rounded-md px-3 py-1.5 transition-colors cursor-pointer"
                    >
                      Load
                      <HugeiconsIcon icon={ArrowRight01Icon} size={12} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function isGroupNode(node: QueryNode): node is GroupNode {
  return node.type === 'group'
}

// Helper — count rule nodes in a tree
function countRules(node: QueryNode): number {
  if (node.type === 'rule') return 1
  if (isGroupNode(node)) {
    return node.children.reduce((sum: number, child: QueryNode) => sum + countRules(child), 0)
  }
  return 0
}
