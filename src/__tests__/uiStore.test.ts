import { describe, it, expect, beforeEach } from 'vitest'
import { useUIStore } from '@/store/uiStore'
import { useQueryStore } from '@/store/queryStore'
import { useSchemaStore } from '@/store/schemaStore'
import { createEmptyTree, addRule } from '@/lib/utils/nodeHelpers'
import type { SchemaKey } from '@/lib/queryEngine/types'

describe('uiStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useUIStore.setState({
      history: [],
      presets: [],
      executeTrigger: 0,
      copyTrigger: 0,
      savePresetTrigger: 0,
      lastExecutedAt: 0,
      executionResult: null,
      isExecuting: false,
      isPanelOpen: true,
      isSaveModalOpen: false,
      isQueryPreviewCollapsed: false,
    })
    useQueryStore.getState().resetTree()
    useSchemaStore.getState().setActiveSchema('users')
  })

  describe('addToHistory', () => {
    it('adds history entries, caps at 20, and keeps the newest first', () => {
      const tree = createEmptyTree()
      for (let i = 1; i <= 25; i++) {
        useUIStore.getState().addToHistory({
          tree,
          resultCount: i,
          schemaKey: 'users',
        })
      }

      const history = useUIStore.getState().history
      expect(history).toHaveLength(20)
      
      // Newest first (highest resultCount)
      expect(history[0].resultCount).toBe(25)
      expect(history[19].resultCount).toBe(6)

      // Verify localStorage persistence
      const stored = localStorage.getItem('forge-history')
      expect(stored).not.toBeNull()
      const parsed = JSON.parse(stored!)
      expect(parsed).toHaveLength(20)
      expect(parsed[0].resultCount).toBe(25)
    })
  })

  describe('loadFromHistory', () => {
    it('writes its result onto useQueryStore and useSchemaStore', () => {
      const initialTree = useQueryStore.getState().tree
      const customTree = addRule(initialTree, initialTree.id)

      useUIStore.getState().addToHistory({
        tree: customTree,
        resultCount: 10,
        schemaKey: 'orders',
      })

      const entry = useUIStore.getState().history[0]
      expect(entry).toBeDefined()

      // Reset stores to verify they change on load
      useQueryStore.getState().resetTree()
      useSchemaStore.getState().setActiveSchema('users')

      // Load
      useUIStore.getState().loadFromHistory(entry.id)

      expect(useQueryStore.getState().tree).toEqual(customTree)
      expect(useSchemaStore.getState().activeSchema).toBe('orders')
    })

    it('does nothing when given a non-existent entry ID', () => {
      const treeBefore = useQueryStore.getState().tree
      const schemaBefore = useSchemaStore.getState().activeSchema

      useUIStore.getState().loadFromHistory('non-existent-id')

      expect(useQueryStore.getState().tree).toEqual(treeBefore)
      expect(useSchemaStore.getState().activeSchema).toBe(schemaBefore)
    })
  })

  describe('clearHistory', () => {
    it('clears all history from store and localStorage', () => {
      useUIStore.getState().addToHistory({
        tree: createEmptyTree(),
        resultCount: 5,
        schemaKey: 'users',
      })

      expect(useUIStore.getState().history).toHaveLength(1)
      expect(localStorage.getItem('forge-history')).not.toBeNull()

      useUIStore.getState().clearHistory()

      expect(useUIStore.getState().history).toHaveLength(0)
      expect(localStorage.getItem('forge-history')).toBeNull()
    })
  })

  describe('savePreset, loadPreset, and deletePreset', () => {
    it('round-trips correctly and validates schema', () => {
      const initialTree = useQueryStore.getState().tree
      const customTree = addRule(initialTree, initialTree.id)
      useQueryStore.getState().setTree(customTree)
      useSchemaStore.getState().setActiveSchema('products')

      useUIStore.setState({ isSaveModalOpen: true })

      useUIStore.getState().savePreset('Products Custom')

      const presets = useUIStore.getState().presets
      expect(presets).toHaveLength(1)
      expect(presets[0].name).toBe('Products Custom')
      expect(presets[0].tree).toEqual(customTree)
      expect(presets[0].schemaKey).toBe('products')
      expect(useUIStore.getState().isSaveModalOpen).toBe(false)

      // Verify localStorage
      const stored = localStorage.getItem('forge-presets')
      expect(stored).not.toBeNull()
      expect(JSON.parse(stored!)).toHaveLength(1)

      // Load preset
      useQueryStore.getState().resetTree()
      useSchemaStore.getState().setActiveSchema('users')

      useUIStore.getState().loadPreset(presets[0].id)

      expect(useQueryStore.getState().tree).toEqual(customTree)
      expect(useSchemaStore.getState().activeSchema).toBe('products')

      // Delete preset
      useUIStore.getState().deletePreset(presets[0].id)
      expect(useUIStore.getState().presets).toHaveLength(0)
      expect(localStorage.getItem('forge-presets')).not.toBeNull()
      expect(JSON.parse(localStorage.getItem('forge-presets')!)).toHaveLength(0)
    })

    it('loadPreset does nothing when given a non-existent preset ID', () => {
      const treeBefore = useQueryStore.getState().tree
      const schemaBefore = useSchemaStore.getState().activeSchema

      useUIStore.getState().loadPreset('non-existent-preset')

      expect(useQueryStore.getState().tree).toEqual(treeBefore)
      expect(useSchemaStore.getState().activeSchema).toBe(schemaBefore)
    })
  })

  describe('setExecutionResult and clearResults', () => {
    it('sets and clears execution results correctly', () => {
      const result = {
        rows: [{ id: 1, name: 'Alice' }],
        resultCount: 1,
        schemaKey: 'users' as SchemaKey,
        executedAt: new Date().toISOString(),
      }

      useUIStore.getState().setExecutionResult(result)
      expect(useUIStore.getState().executionResult).toEqual(result)

      useUIStore.getState().clearResults()
      expect(useUIStore.getState().executionResult).toBeNull()
    })
  })

  describe('panel and UI toggle actions', () => {
    it('togglePanel and setPanelOpen flip isPanelOpen correctly', () => {
      expect(useUIStore.getState().isPanelOpen).toBe(true)

      useUIStore.getState().setPanelOpen(false)
      expect(useUIStore.getState().isPanelOpen).toBe(false)

      useUIStore.getState().togglePanel()
      expect(useUIStore.getState().isPanelOpen).toBe(true)
    })

    it('toggleQueryPreview flips isQueryPreviewCollapsed correctly', () => {
      expect(useUIStore.getState().isQueryPreviewCollapsed).toBe(false)

      useUIStore.getState().toggleQueryPreview()
      expect(useUIStore.getState().isQueryPreviewCollapsed).toBe(true)

      useUIStore.getState().toggleQueryPreview()
      expect(useUIStore.getState().isQueryPreviewCollapsed).toBe(false)
    })

    it('setSaveModalOpen sets isSaveModalOpen correctly', () => {
      expect(useUIStore.getState().isSaveModalOpen).toBe(false)

      useUIStore.getState().setSaveModalOpen(true)
      expect(useUIStore.getState().isSaveModalOpen).toBe(true)
    })

    it('setIsExecuting sets isExecuting correctly', () => {
      expect(useUIStore.getState().isExecuting).toBe(false)

      useUIStore.getState().setIsExecuting(true)
      expect(useUIStore.getState().isExecuting).toBe(true)
    })
  })

  describe('trigger actions', () => {
    it('triggerExecute increments executeTrigger and updates lastExecutedAt', () => {
      const initial = useUIStore.getState().executeTrigger
      useUIStore.getState().triggerExecute()
      expect(useUIStore.getState().executeTrigger).toBe(initial + 1)
      expect(useUIStore.getState().lastExecutedAt).toBeGreaterThan(0)
    })

    it('triggerCopy increments copyTrigger', () => {
      const initial = useUIStore.getState().copyTrigger
      useUIStore.getState().triggerCopy()
      expect(useUIStore.getState().copyTrigger).toBe(initial + 1)
    })

    it('triggerSavePreset increments savePresetTrigger and opens save modal', () => {
      const initial = useUIStore.getState().savePresetTrigger
      useUIStore.getState().triggerSavePreset()
      expect(useUIStore.getState().savePresetTrigger).toBe(initial + 1)
      expect(useUIStore.getState().isSaveModalOpen).toBe(true)
    })

    it('markExecuted updates lastExecutedAt', () => {
      const start = Date.now()
      useUIStore.getState().markExecuted()
      expect(useUIStore.getState().lastExecutedAt).toBeGreaterThanOrEqual(start)
    })
  })
})
