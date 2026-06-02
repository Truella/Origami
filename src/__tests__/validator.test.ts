import { describe, it, expect } from 'vitest'
import { validateTree } from '@/lib/queryEngine/validator'
import { createEmptyTree, updateRule, addGroup, addRule } from '@/lib/utils/nodeHelpers'
import { usersSchema } from '@/lib/schemas/users.schema'
import type { QueryTree, GroupNode } from '@/lib/queryEngine/types'

describe('validateTree', () => {
  it('Empty group (no children) -> 1 error on that group\'s nodeId', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: []
    }
    const errors = validateTree(tree, usersSchema)
    expect(errors).toHaveLength(1)
    expect(errors[0].nodeId).toBe('root')
    expect(errors[0].message).toContain('at least one valid condition')
  })

  it('Group with one incomplete rule (no field) -> error on rule nodeId with "select a field" message', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: '', operator: 'equals', value: 'test' })
    const errors = validateTree(tree, usersSchema)
    
    // One error for the rule (no field) and one for the group (no valid children)
    expect(errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ nodeId: ruleId, message: 'Please select a field' }),
      expect.objectContaining({ nodeId: tree.id, message: 'Group must contain at least one valid condition' })
    ]))
  })

  it('Group with one incomplete rule (field set, no value) -> error on rule nodeId', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: 'name', operator: 'equals', value: '' })
    const errors = validateTree(tree, usersSchema)
    
    expect(errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ nodeId: ruleId, message: 'Please enter a value' }),
      expect.objectContaining({ nodeId: tree.id, message: 'Group must contain at least one valid condition' })
    ]))
  })

  it('Rule with contains operator on a number field -> error about type incompatibility', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: 'age', operator: 'contains', value: '18' })
    const errors = validateTree(tree, usersSchema)
    
    expect(errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ 
        nodeId: ruleId, 
        message: expect.stringContaining('not valid for field type "number"') 
      })
    ]))
  })

  it('Rule with between operator and only one value (no valueTo) -> error', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: 'age', operator: 'between', value: 18, valueTo: '' })
    const errors = validateTree(tree, usersSchema)
    
    expect(errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ nodeId: ruleId, message: 'Between requires two values' })
    ]))
  })

  it('Rule with regex operator and invalid regex string (e.g. \'[\') -> error', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: 'name', operator: 'regex', value: '[' })
    const errors = validateTree(tree, usersSchema)
    
    expect(errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ nodeId: ruleId, message: 'Invalid regular expression' })
    ]))
  })

  it('Nested group with all children being incomplete -> error on both the nested group and its rules', () => {
    let tree = createEmptyTree()
    tree = addGroup(tree, tree.id)
    
    // In current implementation, root group won't have an error because it contains a group child.
    // We expect errors on: Rule 1, Nested Group, and Rule 2.
    const rule1Id = tree.children[0].id
    const nestedGroup = tree.children[1] as GroupNode
    const nestedRuleId = nestedGroup.children[0].id
    
    const errors = validateTree(tree, usersSchema)
    
    expect(errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ nodeId: rule1Id }),
      expect.objectContaining({ nodeId: nestedGroup.id }),
      expect.objectContaining({ nodeId: nestedRuleId })
    ]))
  })

  it('Valid tree: one rule, field set, operator set, value set, operator compatible with field type -> []', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: 'name', operator: 'equals', value: 'Alice' })
    const errors = validateTree(tree, usersSchema)
    expect(errors).toHaveLength(0)
  })

  it('Valid complex tree (2 levels, 4 rules) -> []', () => {
    let tree = createEmptyTree()
    const r1Id = tree.children[0].id
    tree = updateRule(tree, r1Id, { field: 'age', operator: 'greaterThan', value: 18 })
    
    tree = addGroup(tree, tree.id)
    // Access latest tree state
    const g2Id = tree.children[1].id
    
    tree = addRule(tree, g2Id)
    // Find the rule IDs from the updated tree
    const updatedG2 = tree.children[1] as GroupNode
    const r2Id = updatedG2.children[0].id
    const r3Id = updatedG2.children[1].id
    
    tree = updateRule(tree, r2Id, { field: 'status', operator: 'equals', value: 'active' })
    tree = updateRule(tree, r3Id, { field: 'country', operator: 'equals', value: 'US' })
    
    tree = addRule(tree, tree.id)
    const r4Id = tree.children[2].id
    tree = updateRule(tree, r4Id, { field: 'isPremium', operator: 'equals', value: true })

    const errors = validateTree(tree, usersSchema)
    expect(errors).toHaveLength(0)
  })

  it('isNull rule with no value -> no error (isNull doesn\'t need a value)', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: 'name', operator: 'isNull', value: '' })
    const errors = validateTree(tree, usersSchema)
    expect(errors).toHaveLength(0)
  })
})
