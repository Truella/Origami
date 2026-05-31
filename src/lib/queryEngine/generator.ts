import type { GroupNode, QueryNode, QueryTree, RuleNode } from './types'

// Format a scalar value for SQL — numbers unquoted, booleans as 1/0, everything else single-quoted
function formatValue(value: unknown): string {
  if (typeof value === 'number') return String(value)
  if (typeof value === 'boolean') return value ? '1' : '0'
  return `'${value}'`
}

// Build the SQL fragment for a single RuleNode
function ruleToSQL(rule: RuleNode): string {
  const { field, operator, value, valueTo } = rule

  // Skip incomplete rules
  const needsValue = !['isNull', 'isNotNull'].includes(operator)
  if (!field || (needsValue && (value === '' || value === null || value === undefined))) {
    return ''
  }

  switch (operator) {
    case 'equals':      return `${field} = ${formatValue(value)}`
    case 'notEquals':   return `${field} != ${formatValue(value)}`
    case 'contains':    return `${field} LIKE '%${value}%'`
    case 'startsWith':  return `${field} LIKE '${value}%'`
    case 'greaterThan': return `${field} > ${formatValue(value)}`
    case 'lessThan':    return `${field} < ${formatValue(value)}`
    case 'between':     return `${field} BETWEEN ${formatValue(value)} AND ${formatValue(valueTo)}`
    case 'inArray': {
      const items = (Array.isArray(value) ? value : [value]).map(formatValue).join(', ')
      return `${field} IN (${items})`
    }
    case 'regex':       return `${field} REGEXP '${value}'`
    case 'isNull':      return `${field} IS NULL`
    case 'isNotNull':   return `${field} IS NOT NULL`
    case 'before':      return `${field} < '${value}'`
    case 'after':       return `${field} > '${value}'`
    default:            return ''
  }
}

// Recursively build SQL for any node; depth tracks nesting for parenthesis wrapping
function nodeToSQL(node: QueryNode, depth: number): string {
  if (node.type === 'rule') return ruleToSQL(node)
  return groupToSQL(node, depth)
}

function groupToSQL(group: GroupNode, depth: number): string {
  const parts = group.children
    .map((child) => nodeToSQL(child, depth + 1))
    .filter(Boolean)

  if (parts.length === 0) return ''

  const joined = parts.join(` ${group.logic} `)
  // Wrap nested groups in parentheses so precedence is explicit
  return depth > 0 ? `(${joined})` : joined
}

export function generateSQL(tree: QueryTree, tableName = 'records'): string {
  const where = groupToSQL(tree, 0)
  if (!where) return ''
  return `SELECT * FROM ${tableName} WHERE ${where}`
}
