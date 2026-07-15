import { produce } from 'immer'
import { nanoid } from 'nanoid'

import type {
  GroupNode,
  QueryNode,
  QueryTree,
  RuleNode,
} from '@/lib/queryEngine/types'

// Factory helpers
function createEmptyRule(): RuleNode {
  return { id: nanoid(), type: 'rule', field: '', operator: 'equals', value: '' }
}

export function createEmptyTree(): QueryTree {
  return {
    id: nanoid(),
    type: 'group',
    logic: 'AND',
    children: [createEmptyRule()],
  }
}

// Internal recursive utilities

/** Find a GroupNode by id anywhere in the tree. */
function findGroup(node: QueryNode, id: string): GroupNode | null {
  if (node.type !== 'group') return null
  if (node.id === id) return node
  for (const child of node.children) {
    const found = findGroup(child, id)
    if (found) return found
  }
  return null
}

/** Find the parent GroupNode of a node with the given id. */
function findParent(node: GroupNode, targetId: string): GroupNode | null {
  for (const child of node.children) {
    if (child.id === targetId) return node
    if (child.type === 'group') {
      const found = findParent(child, targetId)
      if (found) return found
    }
  }
  return null
}

/** Find a RuleNode by id anywhere in the tree (Immer draft-compatible). */
function findRule(node: QueryNode, id: string): RuleNode | null {
  if (node.type === 'rule') return node.id === id ? node : null
  for (const child of node.children) {
    const found = findRule(child, id)
    if (found) return found
  }
  return null
}

// Exported tree manipulation functions
/**
 * Append a new empty RuleNode to the group identified by `parentGroupId`.
 */
export function addRule(tree: QueryTree, parentGroupId: string): QueryTree {
  return produce(tree, (draft) => {
    const group = findGroup(draft, parentGroupId)
    if (group) group.children.push(createEmptyRule())
  })
}

/**
 * Append a new GroupNode (with one empty rule child) to the group
 * identified by `parentGroupId`.
 */
export function addGroup(tree: QueryTree, parentGroupId: string): QueryTree {
  return produce(tree, (draft) => {
    const group = findGroup(draft, parentGroupId)
    if (group) {
      const newGroup: GroupNode = {
        id: nanoid(),
        type: 'group',
        logic: 'AND',
        children: [createEmptyRule()],
      }
      group.children.push(newGroup)
    }
  })
}

/**
 * Remove the node with `nodeId` from the tree.
 * The root node cannot be removed — the original tree is returned unchanged.
 */
export function removeNode(tree: QueryTree, nodeId: string): QueryTree {
  if (nodeId === tree.id) return tree
  return produce(tree, (draft) => {
    const parent = findParent(draft, nodeId)
    if (parent) {
      parent.children = parent.children.filter((c) => c.id !== nodeId)
    }
  })
}

/**
 * Apply a partial patch to the RuleNode identified by `ruleId`.
 */
export function updateRule(
  tree: QueryTree,
  ruleId: string,
  patch: Partial<Omit<RuleNode, 'id' | 'type'>>,
): QueryTree {
  return produce(tree, (draft) => {
    const rule = findRule(draft, ruleId)
    if (rule) Object.assign(rule, patch)
  })
}

/**
 * Move the node with `nodeId` to `targetIndex` inside the group
 * identified by `targetGroupId`.
 */
export function moveNode(
  tree: QueryTree,
  nodeId: string,
  targetGroupId: string,
  targetIndex: number,
): QueryTree {
  return produce(tree, (draft) => {
    // Locate and detach the node from its current parent
    const sourceParent = findParent(draft, nodeId)
    if (!sourceParent) return

    const sourceIndex = sourceParent.children.findIndex((c) => c.id === nodeId)
    const [node] = sourceParent.children.splice(sourceIndex, 1)

    // Insert into the target group
    const targetGroup = findGroup(draft, targetGroupId)
    if (!targetGroup) {
      // Roll back by reinserting at original position if target not found
      sourceParent.children.splice(sourceIndex, 0, node)
      return
    }

    const clampedIndex = Math.min(targetIndex, targetGroup.children.length)
    targetGroup.children.splice(clampedIndex, 0, node)
  })
}

/**
 * Computes rule count, group count (excluding root), and max depth.
 */
/**
 * Returns true if any rule in the tree has a field selected.
 * An empty/incomplete tree with no fields returns false.
 */
export function hasAnyFieldSelected(tree: QueryTree): boolean {
  function walk(node: QueryNode): boolean {
    if (node.type === 'rule') return node.field !== ''
    return node.children.some(walk)
  }
  return walk(tree)
}

export function computeTreeStats(tree: QueryTree): {
  ruleCount: number
  groupCount: number
  maxDepth: number
} {
  let ruleCount = 0
  let groupCount = 0 // Excluding root

  function traverse(node: QueryNode, depth: number): number {
    if (node.type === 'rule') {
      ruleCount++
      return depth
    }

    if (depth > 0) groupCount++ // Don't count root

    let maxChildDepth = depth
    for (const child of node.children) {
      maxChildDepth = Math.max(maxChildDepth, traverse(child, depth + 1))
    }
    return maxChildDepth
  }

  const maxDepth = traverse(tree, 0)
  return { ruleCount, groupCount, maxDepth }
}
