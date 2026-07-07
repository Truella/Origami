import { describe, it, expect } from 'vitest'
import { generateSQL, generateMongo, generateJSONFilter } from '@/lib/queryEngine/generator'
import { createEmptyTree, updateRule, addRule, addGroup } from '@/lib/utils/nodeHelpers'
import type { QueryTree } from '@/lib/queryEngine/types'

describe('generateSQL', () => {
  it('Single equals rule -> SELECT * FROM records WHERE name = \'Alice\'', () => {
    let tree = createEmptyTree()
    const ruleId = tree.children[0].id
    tree = updateRule(tree, ruleId, { field: 'name', operator: 'equals', value: 'Alice' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE name = 'Alice'")
  })

  it('Two rules AND group -> SELECT * FROM records WHERE age > 18 AND status = \'active\'', () => {
    let tree = createEmptyTree()
    const rule1Id = tree.children[0].id
    tree = updateRule(tree, rule1Id, { field: 'age', operator: 'greaterThan', value: 18 })
    
    tree = addRule(tree, tree.id)
    const rule2Id = tree.children[1].id
    tree = updateRule(tree, rule2Id, { field: 'status', operator: 'equals', value: 'active' })
    
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE age > 18 AND status = 'active'")
  })

  it('Two AND groups in an OR root -> SELECT * FROM records WHERE (age > 18 AND country = \'Nigeria\') OR (status = \'active\' AND totalPurchases > 10)', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'OR',
      children: [
        {
          id: 'g1',
          type: 'group',
          logic: 'AND',
          children: [
            { id: 'r1', type: 'rule', field: 'age', operator: 'greaterThan', value: 18 },
            { id: 'r2', type: 'rule', field: 'country', operator: 'equals', value: 'Nigeria' }
          ]
        },
        {
          id: 'g2',
          type: 'group',
          logic: 'AND',
          children: [
            { id: 'r3', type: 'rule', field: 'status', operator: 'equals', value: 'active' },
            { id: 'r4', type: 'rule', field: 'totalPurchases', operator: 'greaterThan', value: 10 }
          ]
        }
      ]
    }
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE (age > 18 AND country = 'Nigeria') OR (status = 'active' AND totalPurchases > 10)")
  })

  it('3-level nesting -> correct parenthesization at each level', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [
        { id: 'r1', type: 'rule', field: 'a', operator: 'equals', value: 1 },
        {
          id: 'g1',
          type: 'group',
          logic: 'OR',
          children: [
            { id: 'r2', type: 'rule', field: 'b', operator: 'equals', value: 2 },
            {
              id: 'g2',
              type: 'group',
              logic: 'AND',
              children: [
                { id: 'r3', type: 'rule', field: 'c', operator: 'equals', value: 3 },
                { id: 'r4', type: 'rule', field: 'd', operator: 'equals', value: 4 }
              ]
            }
          ]
        }
      ]
    }
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE a = 1 AND (b = 2 OR (c = 3 AND d = 4))")
  })

  it('between rule -> BETWEEN x AND y', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'between', value: 20, valueTo: 30 })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE age BETWEEN 20 AND 30")
  })

  it('inArray rule with array value -> IN (\'a\', \'b\', \'c\')', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'role', operator: 'inArray', value: ['a', 'b', 'c'] })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE role IN ('a', 'b', 'c')")
  })

  it('isNull -> field IS NULL', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'deletedAt', operator: 'isNull' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE deletedAt IS NULL")
  })

  it('isNotNull -> field IS NOT NULL', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'createdAt', operator: 'isNotNull' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE createdAt IS NOT NULL")
  })

  it('Incomplete rule (no value) -> skipped from output', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'equals', value: '' })
    expect(generateSQL(tree)).toBe("")
  })

  it('Empty group (all rules incomplete) -> returns \'\'', () => {
    const tree = createEmptyTree()
    expect(generateSQL(tree)).toBe("")
  })

  it('Numeric value -> not quoted', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'equals', value: 25 })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE age = 25")
  })

  it('notEquals -> field != value', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'notEquals', value: 'Alice' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE name != 'Alice'")
  })

  it('contains -> LIKE \'%value%\'', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'contains', value: 'ice' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE name LIKE '%ice%'")
  })

  it('startsWith -> LIKE \'value%\'', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'startsWith', value: 'Ali' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE name LIKE 'Ali%'")
  })

  it('lessThan -> field < value', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'lessThan', value: 25 })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE age < 25")
  })

  it('regex -> REGEXP \'pattern\'', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'regex', value: '^A.*' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE name REGEXP '^A.*'")
  })

  it('before -> field < \'date\'', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'createdAt', operator: 'before', value: '2024-01-01' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE createdAt < '2024-01-01'")
  })

  it('after -> field > \'date\'', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'createdAt', operator: 'after', value: '2024-06-01' })
    expect(generateSQL(tree)).toBe("SELECT * FROM records WHERE createdAt > '2024-06-01'")
  })
})

describe('generateMongo', () => {
  it('Single rule -> { fieldName: value }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'equals', value: 'Alice' })
    expect(generateMongo(tree)).toEqual({ name: 'Alice' })
  })

  it('AND group -> { "$and": [...] }', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [
        { id: 'r1', type: 'rule', field: 'age', operator: 'greaterThan', value: 18 },
        { id: 'r2', type: 'rule', field: 'status', operator: 'equals', value: 'active' }
      ]
    }
    expect(generateMongo(tree)).toEqual({
      $and: [
        { age: { $gt: 18 } },
        { status: 'active' }
      ]
    })
  })

  it('OR group -> { "$or": [...] }', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'OR',
      children: [
        { id: 'r1', type: 'rule', field: 'age', operator: 'greaterThan', value: 18 },
        { id: 'r2', type: 'rule', field: 'status', operator: 'equals', value: 'active' }
      ]
    }
    expect(generateMongo(tree)).toEqual({
      $or: [
        { age: { $gt: 18 } },
        { status: 'active' }
      ]
    })
  })

  it('greaterThan -> { "$gt": value }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'greaterThan', value: 18 })
    expect(generateMongo(tree)).toEqual({ age: { $gt: 18 } })
  })

  it('between -> { "$gte": value, "$lte": valueTo }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'between', value: 20, valueTo: 30 })
    expect(generateMongo(tree)).toEqual({ age: { $gte: 20, $lte: 30 } })
  })

  it('isNull -> { field: null }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'deletedAt', operator: 'isNull' })
    expect(generateMongo(tree)).toEqual({ deletedAt: null })
  })

  it('Empty tree -> {}', () => {
    const tree = createEmptyTree()
    expect(generateMongo(tree)).toEqual({})
  })

  it('notEquals -> { "$ne": value }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'notEquals', value: 'Alice' })
    expect(generateMongo(tree)).toEqual({ name: { $ne: 'Alice' } })
  })

  it('contains -> { "$regex": value, "$options": "i" }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'contains', value: 'ice' })
    expect(generateMongo(tree)).toEqual({ name: { $regex: 'ice', $options: 'i' } })
  })

  it('startsWith -> { "$regex": "^value", "$options": "i" }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'startsWith', value: 'Ali' })
    expect(generateMongo(tree)).toEqual({ name: { $regex: '^Ali', $options: 'i' } })
  })

  it('lessThan -> { "$lt": value }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'lessThan', value: 25 })
    expect(generateMongo(tree)).toEqual({ age: { $lt: 25 } })
  })

  it('regex -> { "$regex": pattern }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'regex', value: '^A.*' })
    expect(generateMongo(tree)).toEqual({ name: { $regex: '^A.*' } })
  })

  it('before -> { "$lt": date }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'createdAt', operator: 'before', value: '2024-01-01' })
    expect(generateMongo(tree)).toEqual({ createdAt: { $lt: '2024-01-01' } })
  })

  it('after -> { "$gt": date }', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'createdAt', operator: 'after', value: '2024-06-01' })
    expect(generateMongo(tree)).toEqual({ createdAt: { $gt: '2024-06-01' } })
  })
})

describe('generateMongo nested groups', () => {
  it('nested group (AND > OR) recurses through children groups', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'greaterThan', value: 18 })

    tree = addGroup(tree, tree.id)
    const nestedGroupId = tree.children[1].id
    tree = addRule(tree, nestedGroupId)
    const group1Rule1Id = tree.children[1].children[0].id
    const group1Rule2Id = tree.children[1].children[1].id
    tree = updateRule(tree, group1Rule1Id, { field: 'status', operator: 'equals', value: 'active' })
    tree = updateRule(tree, group1Rule2Id, { field: 'name', operator: 'equals', value: 'Alice' })

    expect(generateMongo(tree)).toEqual({
      $and: [
        { age: { $gt: 18 } },
        { $and: [
          { status: 'active' },
          { name: 'Alice' },
        ] },
      ],
    })
  })
})

describe('generateJSONFilter', () => {
  it('Non-empty tree produces object with conditions key', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'name', operator: 'equals', value: 'Alice' })
    expect(generateJSONFilter(tree)).toEqual({
      $logic: 'AND',
      conditions: [
        { name: { op: 'equals', value: 'Alice' } }
      ]
    })
  })

  it('Empty tree -> {}', () => {
    const tree = createEmptyTree()
    expect(generateJSONFilter(tree)).toEqual({})
  })

  it('nested group recurses through children groups', () => {
    let tree = createEmptyTree()
    tree = updateRule(tree, tree.children[0].id, { field: 'age', operator: 'greaterThan', value: 18 })

    tree = addGroup(tree, tree.id)
    const nestedGroupId = tree.children[1].id
    tree = addRule(tree, nestedGroupId)
    const group1Rule1Id = tree.children[1].children[0].id
    const group1Rule2Id = tree.children[1].children[1].id
    tree = updateRule(tree, group1Rule1Id, { field: 'status', operator: 'equals', value: 'active' })
    tree = updateRule(tree, group1Rule2Id, { field: 'name', operator: 'equals', value: 'Alice' })

    expect(generateJSONFilter(tree)).toEqual({
      $logic: 'AND',
      conditions: [
        { age: { op: 'greaterThan', value: 18 } },
        {
          $logic: 'AND',
          conditions: [
            { status: { op: 'equals', value: 'active' } },
            { name: { op: 'equals', value: 'Alice' } },
          ],
        },
      ],
    })
  })
})
