import { create } from 'zustand'

import { DATASETS } from '@/lib/mockData'
import { SCHEMAS } from '@/lib/schemas'
import type { Row, SchemaDefinition, SchemaKey } from '@/lib/queryEngine/types'

interface SchemaStore {
  activeSchema: SchemaKey
  setActiveSchema: (key: SchemaKey) => void
}

export const useSchemaStore = create<SchemaStore>((set) => ({
  activeSchema: 'users',
  setActiveSchema: (key) => set({ activeSchema: key }),
}))

export function useActiveSchemaDefinition(): SchemaDefinition {
  const activeSchema = useSchemaStore((s) => s.activeSchema)
  return SCHEMAS[activeSchema]
}

export function useActiveDataset(): Row[] {
  const activeSchema = useSchemaStore((s) => s.activeSchema)
  return DATASETS[activeSchema]
}
