import { describe, it, expect } from 'vitest'
import {
  createEmptyTree,
  addRule,
  addGroup,
  removeNode,
  updateRule,
  moveNode,
} from '@/lib/utils/nodeHelpers'
import type { GroupNode, RuleNode } from '@/lib/queryEngine/types'

describe('nodeHelpers', () => {
  describe('createEmptyTree', () => {
    it('Returns a GroupNode with one RuleNode child', () => {
      const tree = createEmptyTree()
      expect(tree.type).toBe('group')
      expect(tree.children).toHaveLength(1)
      expect(tree.children[0].type).toBe('rule')
    })

    it('Root id is a non-empty string', () => {
      const tree = createEmptyTree()
      expect(typeof tree.id).toBe('string')
      expect(tree.id.length).toBeGreaterThan(0)
    })
  })

  describe('addRule', () => {
    it('Adds a RuleNode to the specified group', () => {
      const tree = createEmptyTree()
      const result = addRule(tree, tree.id)
      expect(result.children).toHaveLength(2)
      expect(result.children[1].type).toBe('rule')
    })

    it('Added node has type: \'rule\' and a unique id', () => {
      const tree = createEmptyTree()
      const result = addRule(tree, tree.id)
      const newRule = result.children[1]
      expect(newRule.id).toBeDefined()
      expect(newRule.id).not.toBe(tree.children[0].id)
    })

    it('Does NOT mutate input tree', () => {
      const tree = createEmptyTree()
      const result = addRule(tree, tree.id)
      expect(Object.is(tree, result)).toBe(false)
      expect(tree.children).toHaveLength(1)
    })
  })

  describe('addGroup', () => {
    it('Adds a GroupNode with one empty RuleNode child', () => {
      const tree = createEmptyTree()
      const result = addGroup(tree, tree.id)
      const newGroup = result.children[1] as GroupNode
      expect(newGroup.type).toBe('group')
      expect(newGroup.children).toHaveLength(1)
      expect(newGroup.children[0].type).toBe('rule')
    })

    it('Returned tree has one more child in the target group', () => {
      const tree = createEmptyTree()
      const result = addGroup(tree, tree.id)
      expect(result.children).toHaveLength(2)
    })

    it('Does NOT mutate input tree', () => {
      const tree = createEmptyTree()
      const result = addGroup(tree, tree.id)
      expect(Object.is(tree, result)).toBe(false)
    })
  })

  describe('removeNode', () => {
    it('Removes a rule — parent\'s children array decreases by 1', () => {
      let tree = createEmptyTree()
      tree = addRule(tree, tree.id)
      const ruleId = tree.children[1].id
      
      const result = removeNode(tree, ruleId)
      expect(result.children).toHaveLength(1)
      expect(result.children.find(c => c.id === ruleId)).toBeUndefined()
    })

    it('Removes a nested group — subtree disappears', () => {
      let tree = createEmptyTree()
      tree = addGroup(tree, tree.id)
      const groupId = tree.children[1].id
      
      const result = removeNode(tree, groupId)
      expect(result.children).toHaveLength(1)
      expect(result.children.find(c => c.id === groupId)).toBeUndefined()
    })

    it('Removing root group -> returns tree unchanged (guard)', () => {
      const tree = createEmptyTree()
      const result = removeNode(tree, tree.id)
      expect(result).toBe(tree)
      expect(Object.is(tree, result)).toBe(true)
    })

    it('Does NOT mutate input tree', () => {
      let tree = createEmptyTree()
      tree = addRule(tree, tree.id)
      const ruleId = tree.children[1].id
      const result = removeNode(tree, ruleId)
      expect(Object.is(tree, result)).toBe(false)
    })
  })

  describe('updateRule', () => {
    it('Updates specified fields on a rule', () => {
      const tree = createEmptyTree()
      const ruleId = tree.children[0].id
      const result = updateRule(tree, ruleId, { field: 'name', value: 'Alice' })
      const updatedRule = result.children[0] as RuleNode
      expect(updatedRule.field).toBe('name')
      expect(updatedRule.value).toBe('Alice')
    })

    it('Other fields remain unchanged', () => {
      const tree = createEmptyTree()
      const ruleId = tree.children[0].id
      const result = updateRule(tree, ruleId, { value: 'Alice' })
      const updatedRule = result.children[0] as RuleNode
      expect(updatedRule.field).toBe('') // default empty
      expect(updatedRule.operator).toBe('equals') // default
    })

    it('Deep-nested rule can be updated', () => {
      let tree = createEmptyTree()
      tree = addGroup(tree, tree.id)
      const nestedGroup = tree.children[1] as GroupNode
      const ruleId = nestedGroup.children[0].id
      
      const result = updateRule(tree, ruleId, { field: 'age' })
      const updatedNestedGroup = result.children[1] as GroupNode
      const updatedRule = updatedNestedGroup.children[0] as RuleNode
      expect(updatedRule.field).toBe('age')
    })

    it('Does NOT mutate input tree', () => {
      const tree = createEmptyTree()
      const result = updateRule(tree, tree.children[0].id, { field: 'name' })
      expect(Object.is(tree, result)).toBe(false)
    })
  })

  describe('moveNode', () => {
    it('Moving item from index 0 to index 2 -> correct new order', () => {
      let tree = createEmptyTree() // Index 0: R1
      tree = addRule(tree, tree.id) // Index 1: R2
      tree = addRule(tree, tree.id) // Index 2: R3
      
      const r1Id = tree.children[0].id
      const result = moveNode(tree, r1Id, tree.id, 2)
      
      expect(result.children[2].id).toBe(r1Id)
    })

    it('Moving item within same group -> children reorder correctly', () => {
      let tree = createEmptyTree()
      tree = addRule(tree, tree.id)
      const r2Id = tree.children[1].id
      
      const result = moveNode(tree, r2Id, tree.id, 0)
      expect(result.children[0].id).toBe(r2Id)
    })

    it('Does NOT mutate input tree', () => {
      let tree = createEmptyTree()
      tree = addRule(tree, tree.id)
      const result = moveNode(tree, tree.children[1].id, tree.id, 0)
      expect(Object.is(tree, result)).toBe(false)
    })
  })
})
