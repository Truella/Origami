'use client'

import React, { useMemo } from 'react'
import { useQueryStore } from '@/store/queryStore'
import { computeTreeStats } from '@/lib/utils/nodeHelpers'

export default function QueryStats() {
  const tree = useQueryStore((s) => s.tree)

  const { ruleCount, groupCount, maxDepth } = useMemo(
    () => computeTreeStats(tree),
    [tree]
  )

  const complexity = useMemo(() => {
    if (ruleCount >= 9 || maxDepth >= 4) return 'Complex'
    if (ruleCount >= 4 || maxDepth >= 2) return 'Moderate'
    return 'Simple'
  }, [ruleCount, maxDepth])

  return (
    <div className="flex items-center gap-4 text-forge-ash text-xs font-mono py-2 px-1">
      <div className="flex items-center gap-2">
        <span className="bg-forge-steel px-1.5 py-0.5 rounded border border-forge-rim">
          {ruleCount} {ruleCount === 1 ? 'condition' : 'conditions'}
        </span>
        <span className="bg-forge-steel px-1.5 py-0.5 rounded border border-forge-rim">
          {groupCount} {groupCount === 1 ? 'group' : 'groups'}
        </span>
        <span className="bg-forge-steel px-1.5 py-0.5 rounded border border-forge-rim">
          depth: {maxDepth}
        </span>
      </div>
      <div className="h-3 w-[1px] bg-forge-rim" />
      <div className="flex items-center gap-1.5">
        <span>Complexity:</span>
        <span className={
          complexity === 'Simple' ? 'text-forge-safe' :
          complexity === 'Moderate' ? 'text-forge-spark' :
          'text-forge-danger'
        }>
          {complexity}
        </span>
      </div>
    </div>
  )
}
