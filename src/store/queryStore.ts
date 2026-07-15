import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { enableMapSet, produce } from 'immer'

enableMapSet()

import type { LogicOperator, QueryTree, RuleNode, SchemaDefinition, ValidationError } from '@/lib/queryEngine/types'
import { validateTree } from '@/lib/queryEngine/validator'
import {
  addGroup as helperAddGroup,
  addRule as helperAddRule,
  createEmptyTree,
  moveNode as helperMoveNode,
  removeNode as helperRemoveNode,
  updateRule as helperUpdateRule,
} from '@/lib/utils/nodeHelpers'

// setLogic is not in nodeHelpers — implement it here with produce
function setGroupLogic(tree: QueryTree, groupId: string, logic: LogicOperator): QueryTree {
  return produce(tree, (draft) => {
    function visit(node: QueryTree) {
      if (node.id === groupId) { node.logic = logic; return }
      for (const child of node.children) {
        if (child.type === 'group') visit(child)
      }
    }
    visit(draft)
  })
}

interface QueryStore {
  tree: QueryTree
  validationErrors: ValidationError[]
  isDirty: boolean
  isTouched: boolean
  addRule: (parentGroupId: string) => void
  addGroup: (parentGroupId: string) => void
  removeNode: (nodeId: string) => void
  updateRule: (ruleId: string, patch: Partial<Omit<RuleNode, 'id' | 'type'>>) => void
  moveNode: (nodeId: string, targetGroupId: string, targetIndex: number) => void
  setLogic: (groupId: string, logic: LogicOperator) => void
  resetTree: () => void
  setTree: (tree: QueryTree) => void
  clearValidationErrors: () => void
  runValidation: (schema: SchemaDefinition) => void
  revalidate: (schema: SchemaDefinition) => void
  touchedNodes: Set<string>
  touchNode: (nodeId: string) => void
  untouchNode: (nodeId: string) => void
  resetTouched: () => void
}

export const useQueryStore = create<QueryStore>()(
  immer((set) => ({
    tree: createEmptyTree(),
    validationErrors: [],
    isDirty: false,
    isTouched: false,
    touchedNodes: new Set<string>(),

    addRule: (parentGroupId) =>
      set((state) => {
        state.tree = helperAddRule(state.tree, parentGroupId)
        state.isDirty = true
        state.isTouched = true
      }),

    addGroup: (parentGroupId) =>
      set((state) => {
        state.tree = helperAddGroup(state.tree, parentGroupId)
        state.isDirty = true
        state.isTouched = true
      }),

    removeNode: (nodeId) =>
      set((state) => {
        state.tree = helperRemoveNode(state.tree, nodeId)
        state.isDirty = true
        state.isTouched = true
        state.untouchNode(nodeId)
      }),

    updateRule: (ruleId, patch) =>
      set((state) => {
        state.tree = helperUpdateRule(state.tree, ruleId, patch)
        state.isDirty = true
        state.isTouched = true
      }),

    moveNode: (nodeId, targetGroupId, targetIndex) =>
      set((state) => {
        state.tree = helperMoveNode(state.tree, nodeId, targetGroupId, targetIndex)
        state.isDirty = true
        state.isTouched = true
      }),

    setLogic: (groupId, logic) =>
      set((state) => {
        state.tree = setGroupLogic(state.tree, groupId, logic)
        state.isDirty = true
        state.isTouched = true
      }),

    resetTree: () =>
      set((state) => {
        state.tree = createEmptyTree()
        state.validationErrors = []
        state.isDirty = false
        state.isTouched = false
        state.resetTouched()
      }),

    setTree: (tree) =>
      set((state) => {
        state.tree = tree
        state.isDirty = true
        state.isTouched = true
      }),

    clearValidationErrors: () =>
      set((state) => {
        state.validationErrors = []
      }),

    runValidation: (schema) =>
      set((state) => {
        state.validationErrors = validateTree(state.tree, schema)
      }),

    revalidate: (schema) =>
      set((state) => {
        state.validationErrors = validateTree(state.tree, schema).filter((e) => state.touchedNodes.has(e.nodeId))
      }),
    
    touchNode: (nodeId) =>
      set((state) => {
        state.touchedNodes.add(nodeId)
      }),
    
    untouchNode: (nodeId) =>
      set((state) => {
        state.touchedNodes.delete(nodeId)
      }),
    
    resetTouched: () =>
      set((state) => {
        state.touchedNodes.clear()
      }),
  })),
)
