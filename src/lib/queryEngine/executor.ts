import type { GroupNode, QueryNode, QueryTree, Row, RuleNode } from './types'

function isRuleComplete(rule: RuleNode): boolean {
  if (!rule.field) return false
  const needsValue = !['isNull', 'isNotNull'].includes(rule.operator)
  if (needsValue && (rule.value === '' || rule.value === null || rule.value === undefined)) return false
  return true
}

function evaluateRule(rule: RuleNode, row: Row): boolean {
  // Incomplete rules are treated as passing
  if (!isRuleComplete(rule)) return true

  const { field, operator, value, valueTo } = rule
  const cell = row[field]

  switch (operator) {
    case 'equals':      return cell == value
    case 'notEquals':   return cell != value
    case 'contains':    return String(cell).toLowerCase().includes(String(value).toLowerCase())
    case 'startsWith':  return String(cell).toLowerCase().startsWith(String(value).toLowerCase())
    case 'greaterThan': return Number(cell) > Number(value)
    case 'lessThan':    return Number(cell) < Number(value)
    case 'between':     return Number(cell) >= Number(value) && Number(cell) <= Number(valueTo)
    case 'inArray':     return Array.isArray(value) && value.includes(cell)
    case 'regex': {
      try {
        return new RegExp(String(value)).test(String(cell))
      } catch {
        return false
      }
    }
    case 'isNull':      return cell == null || cell === undefined
    case 'isNotNull':   return cell != null && cell !== undefined
    case 'before':      return new Date(String(cell)) < new Date(String(value))
    case 'after':       return new Date(String(cell)) > new Date(String(value))
    default:            return true
  }
}

function evaluateNode(node: QueryNode, row: Row): boolean {
  if (node.type === 'rule') return evaluateRule(node, row)
  return evaluateGroup(node, row)
}

function evaluateGroup(group: GroupNode, row: Row): boolean {
  if (group.logic === 'AND') return group.children.every((child) => evaluateNode(child, row))
  return group.children.some((child) => evaluateNode(child, row))
}

export function executeQuery(tree: QueryTree, dataset: Row[]): Row[] {
  return dataset.filter((row) => evaluateGroup(tree, row))
}
