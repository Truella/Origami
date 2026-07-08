import { describe, it, expect } from 'vitest'
import { toCSV, toJSON } from '@/lib/utils/exportResults'
import type { Row } from '@/lib/queryEngine/types'

describe('toCSV', () => {
  it('returns empty string for empty array', () => {
    expect(toCSV([])).toBe('')
  })

  it('produces a header row and data rows', () => {
    const rows: Row[] = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ]
    const result = toCSV(rows)
    const lines = result.split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toBe('name,age')
    expect(lines[1]).toContain('Alice')
  })

  it('quotes fields containing commas', () => {
    const rows: Row[] = [{ name: 'Smith, John', city: 'NYC' }]
    const result = toCSV(rows)
    expect(result).toContain('"Smith, John"')
  })

  it('escapes double quotes by doubling them', () => {
    const rows: Row[] = [{ name: 'He said "hello"', age: 1 }]
    const result = toCSV(rows)
    expect(result).toContain('"He said ""hello"""')
  })

  it('quotes fields containing newlines', () => {
    const rows: Row[] = [{ note: 'line1\nline2' }]
    const result = toCSV(rows)
    expect(result).toContain('"line1\nline2"')
  })
})

describe('toJSON', () => {
  it('returns "[]" for empty array', () => {
    expect(toJSON([])).toBe('[]')
  })

  it('returns valid parseable JSON matching input rows', () => {
    const rows: Row[] = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ]
    const json = toJSON(rows)
    const parsed = JSON.parse(json)
    expect(parsed).toEqual(rows)
  })

  it('handles null and undefined values', () => {
    const rows: Row[] = [{ name: 'Alice', age: null, extra: undefined }]
    const json = toJSON(rows)
    const parsed = JSON.parse(json)
    expect(parsed).toEqual([{ name: 'Alice', age: null }])
  })
})
