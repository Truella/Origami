import { describe, it, expect } from 'vitest'
import { parseCSV, parseJSON } from '@/lib/queryEngine/datasetImporter'
import type { ParseError } from '@/lib/queryEngine/datasetImporter'

function isParseError(result: unknown): result is ParseError {
  return (result as ParseError).type === 'ParseError'
}

describe('parseCSV', () => {
  it('parses well-formed CSV into rows', () => {
    const csv = 'name,age,status\nAlice,30,active\nBob,25,inactive'
    const result = parseCSV(csv)
    expect(isParseError(result)).toBe(false)
    const rows = result as Record<string, string>[]
    expect(rows).toHaveLength(2)
    expect(rows[0]).toEqual({ name: 'Alice', age: '30', status: 'active' })
    expect(rows[1]).toEqual({ name: 'Bob', age: '25', status: 'inactive' })
  })

  it('parses CSV with quoted fields containing commas', () => {
    const csv = 'name,description\nAlice,"A, B, C"\nBob,"Hello, World"'
    const result = parseCSV(csv)
    expect(isParseError(result)).toBe(false)
    const rows = result as Record<string, string>[]
    expect(rows[0].description).toBe('A, B, C')
    expect(rows[1].description).toBe('Hello, World')
  })

  it('parses CSV with quoted fields containing double quotes', () => {
    const csv = 'name,note\nAlice,"She said ""hello"""\nBob,"""OK"""'
    const result = parseCSV(csv)
    expect(isParseError(result)).toBe(false)
    const rows = result as Record<string, string>[]
    expect(rows[0].note).toBe('She said "hello"')
    expect(rows[1].note).toBe('"OK"')
  })

  it('empty CSV returns ParseError', () => {
    const result = parseCSV('')
    expect(isParseError(result)).toBe(true)
    expect((result as ParseError).message).toBe('CSV input is empty')
  })

  it('CSV with only whitespace returns ParseError', () => {
    const result = parseCSV('   \n  ')
    expect(isParseError(result)).toBe(true)
    expect((result as ParseError).message).toBe('CSV input is empty')
  })
})

describe('parseJSON', () => {
  it('parses well-formed JSON array into rows', () => {
    const json = '[{"name":"Alice","age":30},{"name":"Bob","age":25}]'
    const result = parseJSON(json)
    expect(isParseError(result)).toBe(false)
    const rows = result as Record<string, unknown>[]
    expect(rows).toHaveLength(2)
    expect(rows[0]).toEqual({ name: 'Alice', age: 30 })
    expect(rows[1]).toEqual({ name: 'Bob', age: 25 })
  })

  it('empty JSON string returns ParseError', () => {
    const result = parseJSON('')
    expect(isParseError(result)).toBe(true)
    expect((result as ParseError).message).toBe('JSON input is empty')
  })

  it('invalid JSON returns ParseError', () => {
    const result = parseJSON('not json')
    expect(isParseError(result)).toBe(true)
    expect((result as ParseError).message).toBe('Invalid JSON')
  })

  it('valid JSON that is not an array returns ParseError', () => {
    const result = parseJSON('{"name":"Alice"}')
    expect(isParseError(result)).toBe(true)
    expect((result as ParseError).message).toBe('Expected a JSON array at the top level')
  })

  it('valid JSON that is a primitive returns ParseError', () => {
    const result = parseJSON('"hello"')
    expect(isParseError(result)).toBe(true)
    expect((result as ParseError).message).toBe('Expected a JSON array at the top level')
  })
})
