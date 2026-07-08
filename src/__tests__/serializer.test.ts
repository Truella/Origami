import { describe, it, expect } from 'vitest'
import { exportQuery, importQuery, exportPresets, importPresets, isImportError } from '@/lib/queryEngine/serializer'
import type { PresetData } from '@/lib/queryEngine/serializer'
import { createEmptyTree } from '@/lib/utils/nodeHelpers'
import type { ImportError } from '@/lib/queryEngine/types'

describe('serializer', () => {
  const tree = createEmptyTree()

  describe('exportQuery', () => {
    it('produces valid JSON string', () => {
      const json = exportQuery(tree, 'users')
      expect(typeof json).toBe('string')
      expect(() => JSON.parse(json)).not.toThrow()
    })

    it('Exported JSON has keys: version, schemaKey, exportedAt, tree', () => {
      const json = exportQuery(tree, 'users')
      const parsed = JSON.parse(json)
      expect(parsed).toHaveProperty('version')
      expect(parsed).toHaveProperty('schemaKey', 'users')
      expect(parsed).toHaveProperty('exportedAt')
      expect(parsed).toHaveProperty('tree')
    })
  })

  describe('importQuery', () => {
    it('returns identical tree (deep equality with toEqual)', () => {
      const json = exportQuery(tree, 'users')
      const imported = importQuery(json)
      expect(imported).toEqual(tree)
    })

    it('importQuery(\'\') -> returns ImportError with isImportError returning true', () => {
      const result = importQuery('')
      expect(isImportError(result)).toBe(true)
      expect((result as ImportError).message).toBe('Invalid JSON')
    })

    it('importQuery(\'not json\') -> returns ImportError', () => {
      const result = importQuery('not json')
      expect(isImportError(result)).toBe(true)
      expect((result as ImportError).message).toBe('Invalid JSON')
    })

    it('importQuery(\'{}\') -> returns ImportError (missing tree and version)', () => {
      const result = importQuery('{}')
      expect(isImportError(result)).toBe(true)
      expect((result as ImportError).message).toContain('Missing required fields')
    })

    it('importQuery with tree missing node type -> returns ImportError', () => {
      const malformed = {
        version: '1.0',
        tree: {
          id: '1',
          // missing type
          children: []
        }
      }
      const result = importQuery(JSON.stringify(malformed))
      expect(isImportError(result)).toBe(true)
      expect((result as ImportError).message).toBe('Invalid node type')
    })

    it('importQuery with nesting depth > 10 -> returns ImportError', () => {
      // Create a deeply nested tree
      let deepTree: Record<string, unknown> = { id: 'leaf', type: 'rule', field: 'f', operator: 'eq', value: 'v' }
      for (let i = 0; i < 11; i++) {
        deepTree = { id: `g${i}`, type: 'group', logic: 'AND', children: [deepTree] }
      }
      
      const payload = { version: '1.0', tree: deepTree }
      const result = importQuery(JSON.stringify(payload))
      expect(isImportError(result)).toBe(true)
      expect((result as ImportError).message).toBe('Maximum nesting depth (10) exceeded')
    })
  })

  describe('exportPresets', () => {
    it('produces "[]" for empty array', () => {
      expect(exportPresets([])).toBe('[]')
    })

    it('produces valid JSON string with expected preset fields', () => {
      const presets: PresetData[] = [
        { id: 'p1', name: 'Test', tree: createEmptyTree(), schemaKey: 'users', createdAt: '2025-01-01' },
      ]
      const json = exportPresets(presets)
      const parsed = JSON.parse(json)
      expect(Array.isArray(parsed)).toBe(true)
      expect(parsed).toHaveLength(1)
      expect(parsed[0]).toHaveProperty('id', 'p1')
      expect(parsed[0]).toHaveProperty('name', 'Test')
      expect(parsed[0]).toHaveProperty('tree')
      expect(parsed[0]).toHaveProperty('schemaKey', 'users')
      expect(parsed[0]).toHaveProperty('createdAt')
    })

    it('round-trips through importPresets', () => {
      const presets: PresetData[] = [
        { id: 'p1', name: 'A', tree: createEmptyTree(), schemaKey: 'users', createdAt: '2025-01-01' },
        { id: 'p2', name: 'B', tree: createEmptyTree(), schemaKey: 'orders', createdAt: '2025-01-02' },
      ]
      const json = exportPresets(presets)
      const result = importPresets(json)
      expect(Array.isArray(result)).toBe(true)
      expect(result).toEqual(presets)
    })
  })

  describe('importPresets', () => {
    it('returns ImportError for empty string', () => {
      const result = importPresets('')
      expect((result as ImportError).type).toBe('ImportError')
      expect((result as ImportError).message).toBe('Invalid JSON')
    })

    it('returns ImportError for non-JSON string', () => {
      const result = importPresets('not json')
      expect((result as ImportError).type).toBe('ImportError')
    })

    it('returns ImportError when top-level value is not an array', () => {
      const result = importPresets('{"not":"an array"}')
      expect((result as ImportError).type).toBe('ImportError')
      expect((result as ImportError).message).toBe('Expected an array of presets')
    })

    it('returns ImportError when a preset is missing id', () => {
      const malformed = [{ name: 'NoId', tree: createEmptyTree(), schemaKey: 'users', createdAt: '' }]
      const result = importPresets(JSON.stringify(malformed))
      expect((result as ImportError).type).toBe('ImportError')
      expect((result as ImportError).message).toContain('missing required field: id')
    })

    it('returns ImportError when a preset is missing tree', () => {
      const malformed = [{ id: 'p1', name: 'NoTree', schemaKey: 'users', createdAt: '' }]
      const result = importPresets(JSON.stringify(malformed))
      expect((result as ImportError).type).toBe('ImportError')
      expect((result as ImportError).message).toContain('missing required field: tree')
    })

    it('returns ImportError when a preset has an invalid tree', () => {
      const malformed = [{ id: 'p1', name: 'Bad', tree: { id: 'x', type: 'group' }, schemaKey: 'users', createdAt: '' }]
      const result = importPresets(JSON.stringify(malformed))
      expect((result as ImportError).type).toBe('ImportError')
      expect((result as ImportError).message).toContain('Group missing children array')
    })

    it('parses a valid preset array (includes mix of ids)', () => {
      const presets: PresetData[] = [
        { id: 'p1', name: 'A', tree: createEmptyTree(), schemaKey: 'users', createdAt: '2025-01-01' },
        { id: 'p2', name: 'B', tree: createEmptyTree(), schemaKey: 'orders', createdAt: '2025-01-02' },
      ]
      const result = importPresets(JSON.stringify(presets))
      expect(Array.isArray(result)).toBe(true)
      expect(result).toHaveLength(2)
    })
  })

  describe('isImportError', () => {
    it('isImportError(validTree) -> false', () => {
      expect(isImportError(tree)).toBe(false)
    })

    it('isImportError(importError) -> true', () => {
      const err: ImportError = { type: 'ImportError', message: 'test' }
      expect(isImportError(err)).toBe(true)
    })
  })
})
