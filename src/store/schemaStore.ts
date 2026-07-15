import { create } from 'zustand'

import { DATASETS } from '@/lib/mockData'
import { SCHEMAS } from '@/lib/schemas'
import type { Row, SchemaDefinition, SchemaKey } from '@/lib/queryEngine/types'

interface SchemaStore {
  activeSchema: SchemaKey
  setActiveSchema: (key: SchemaKey) => void
  datasetOverrides: Partial<Record<SchemaKey, Row[]>>
  setActiveDataset: (key: SchemaKey, rows: Row[]) => void
  resetDataset: (key: SchemaKey) => void
}

export const useSchemaStore = create<SchemaStore>((set) => ({
  activeSchema: 'users',
  setActiveSchema: (key) => set({ activeSchema: key }),
  datasetOverrides: {},
  setActiveDataset: (key, rows) =>
    set((state) => ({
      datasetOverrides: { ...state.datasetOverrides, [key]: rows },
    })),
  resetDataset: (key) =>
    set((state) => {
      const { [key]: _, ...rest } = state.datasetOverrides
      return { datasetOverrides: rest }
    }),
}))

export function useActiveSchemaDefinition(): SchemaDefinition {
  const activeSchema = useSchemaStore((s) => s.activeSchema)
  return SCHEMAS[activeSchema]
}

export function useActiveDataset(): Row[] {
  const activeSchema = useSchemaStore((s) => s.activeSchema)
  const overrides = useSchemaStore((s) => s.datasetOverrides)
  return overrides[activeSchema] ?? DATASETS[activeSchema]
}
