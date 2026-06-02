import { describe, it, expect } from 'vitest'
import { executeQuery } from '@/lib/queryEngine/executor'
import type { QueryTree, Row } from '@/lib/queryEngine/types'

const testUsers: Row[] = [
  { id: 1, name: 'Alice', age: 25, country: 'US', status: 'active', isPremium: true, tags: ['admin'], lastLogin: '2023-01-01' },
  { id: 2, name: 'Bob', age: 17, country: 'Nigeria', status: 'inactive', isPremium: false, tags: ['user'], lastLogin: '2023-02-01' },
  { id: 3, name: 'Charlie', age: 30, country: 'US', status: 'active', isPremium: true, tags: ['editor'], lastLogin: null },
  { id: 4, name: 'David', age: 15, country: 'UK', status: 'active', isPremium: false, tags: ['user'], lastLogin: '2023-03-01' },
  { id: 5, name: 'Eve', age: 22, country: 'Nigeria', status: 'active', isPremium: true, tags: ['admin'], lastLogin: '2023-04-01' },
  { id: 6, name: 'Frank', age: 40, country: 'Canada', status: 'inactive', isPremium: true, tags: ['user'], lastLogin: '2023-05-01' },
  { id: 7, name: 'Grace', age: 12, country: 'US', status: 'active', isPremium: false, tags: ['guest'], lastLogin: undefined },
  { id: 8, name: 'Heidi', age: 28, country: 'Germany', status: 'active', isPremium: true, tags: ['editor'], lastLogin: '2023-06-01' },
  { id: 9, name: 'Ivan', age: 35, country: 'Nigeria', status: 'inactive', isPremium: false, tags: ['admin'], lastLogin: '2023-07-01' },
  { id: 10, name: 'Judy', age: 19, country: 'UK', status: 'active', isPremium: true, tags: ['user'], lastLogin: '2023-08-01' },
]

describe('executeQuery', () => {
  it('equals filter on string -> returns only matching rows', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'name', operator: 'equals', value: 'Alice' }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(1)
    expect(results[0].name).toBe('Alice')
  })

  it('greaterThan on number -> correct subset', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'age', operator: 'greaterThan', value: 30 }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(2) // Frank (40), Ivan (35)
    expect(results.map(r => r.name)).toContain('Frank')
    expect(results.map(r => r.name)).toContain('Ivan')
  })

  it('AND group: age > 18 AND status = \'active\' -> only rows matching both', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [
        { id: 'r1', type: 'rule', field: 'age', operator: 'greaterThan', value: 18 },
        { id: 'r2', type: 'rule', field: 'status', operator: 'equals', value: 'active' }
      ]
    }
    const results = executeQuery(tree, testUsers)
    // Alice, Charlie, Eve, Heidi, Judy
    expect(results).toHaveLength(5)
    expect(results.every(r => Number(r.age) > 18 && r.status === 'active')).toBe(true)
  })

  it('OR group: country = \'US\' OR country = \'Nigeria\' -> union', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'OR',
      children: [
        { id: 'r1', type: 'rule', field: 'country', operator: 'equals', value: 'US' },
        { id: 'r2', type: 'rule', field: 'country', operator: 'equals', value: 'Nigeria' }
      ]
    }
    const results = executeQuery(tree, testUsers)
    // US: Alice, Charlie, Grace. Nigeria: Bob, Eve, Ivan. Total: 6
    expect(results).toHaveLength(6)
    expect(results.every(r => r.country === 'US' || r.country === 'Nigeria')).toBe(true)
  })

  it('Nested: (age > 18 AND country = \'US\') OR (status = \'active\') -> correct complex result', () => {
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
            { id: 'r2', type: 'rule', field: 'country', operator: 'equals', value: 'US' }
          ]
        },
        { id: 'r3', type: 'rule', field: 'status', operator: 'equals', value: 'active' }
      ]
    }
    const results = executeQuery(tree, testUsers)
    // (age > 18 AND US): Alice, Charlie
    // (status = 'active'): Alice, Charlie, David, Eve, Grace, Heidi, Judy
    // Union: Alice, Charlie, David, Eve, Grace, Heidi, Judy (7 rows)
    expect(results).toHaveLength(7)
  })

  it('inArray -> only rows with value in list', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'country', operator: 'inArray', value: ['Canada', 'Germany'] }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(2) // Frank, Heidi
    expect(results.map(r => r.name)).toEqual(expect.arrayContaining(['Frank', 'Heidi']))
  })

  it('between -> inclusive range, both bounds', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'age', operator: 'between', value: 17, valueTo: 19 }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(2) // Bob (17), Judy (19)
    expect(results.map(r => r.name)).toEqual(expect.arrayContaining(['Bob', 'Judy']))
  })

  it('regex -> rows matching pattern (case test)', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'name', operator: 'regex', value: '^A|E' }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(2) // Alice, Eve
    expect(results.map(r => r.name)).toEqual(expect.arrayContaining(['Alice', 'Eve']))
  })

  it('isNull -> rows where field is null or undefined', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'lastLogin', operator: 'isNull', value: '' }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(2) // Charlie (null), Grace (undefined)
    expect(results.map(r => r.name)).toEqual(expect.arrayContaining(['Charlie', 'Grace']))
  })

  it('isNotNull -> rows where field has a value', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'lastLogin', operator: 'isNotNull', value: '' }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(8)
    expect(results.map(r => r.name)).not.toContain('Charlie')
    expect(results.map(r => r.name)).not.toContain('Grace')
  })

  it('No matching rows -> returns []', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'age', operator: 'greaterThan', value: 100 }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toEqual([])
  })

  it('All rows match -> returns full dataset', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'age', operator: 'greaterThan', value: 0 }]
    }
    const results = executeQuery(tree, testUsers)
    expect(results).toHaveLength(testUsers.length)
  })

  it('Invalid regex -> doesn\'t throw; treats rule as non-matching', () => {
    const tree: QueryTree = {
      id: 'root',
      type: 'group',
      logic: 'AND',
      children: [{ id: 'r1', type: 'rule', field: 'name', operator: 'regex', value: '[' }]
    }
    // Should not throw and return empty since '[' is invalid regex and logic is AND
    expect(() => executeQuery(tree, testUsers)).not.toThrow()
    const results = executeQuery(tree, testUsers)
    expect(results).toEqual([])
  })
})
