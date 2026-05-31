import type { ImportError, QueryTree } from './types'

export function isImportError(result: QueryTree | ImportError): result is ImportError {
  return (result as ImportError).type === 'ImportError'
}

export function exportQuery(tree: QueryTree, schemaKey: string): string {
  return JSON.stringify(
    { version: '1.0', schemaKey, exportedAt: new Date().toISOString(), tree },
    null,
    2,
  )
}

// Recursively validates the shape of a parsed node; returns an error message or null
function validateNode(node: unknown, depth: number): string | null {
  if (depth > 10) return 'Maximum nesting depth (10) exceeded'

  if (typeof node !== 'object' || node === null) return 'Invalid node type'

  const n = node as Record<string, unknown>

  if (n.type !== 'rule' && n.type !== 'group') return 'Invalid node type'

  if (n.type === 'group') {
    if (!Array.isArray(n.children)) return 'Group missing children array'
    for (const child of n.children) {
      const err = validateNode(child, depth + 1)
      if (err) return err
    }
  }

  if (n.type === 'rule' && !n.id) return 'Rule missing id'

  return null
}

export function importQuery(json: string): QueryTree | ImportError {
  if (!json.trim()) {
    return { type: 'ImportError', message: 'Invalid JSON' }
  }

  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(json)
  } catch {
    return { type: 'ImportError', message: 'Invalid JSON' }
  }

  if (!parsed.version || !parsed.tree) {
    return { type: 'ImportError', message: 'Missing required fields: version, tree' }
  }

  const err = validateNode(parsed.tree, 0)
  if (err) return { type: 'ImportError', message: err }

  return parsed.tree as QueryTree
}
