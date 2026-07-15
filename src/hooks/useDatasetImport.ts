import { useCallback, useRef, useState } from 'react'

import { useSchemaStore } from '@/store/schemaStore'
import { parseCSV, parseJSON } from '@/lib/queryEngine/datasetImporter'
import { validateDataset } from '@/lib/queryEngine/datasetValidator'
import { SCHEMAS } from '@/lib/schemas'
import type { DatasetValidationError } from '@/lib/queryEngine/datasetValidator'
import type { SchemaKey } from '@/lib/queryEngine/types'

export function useDatasetImport(activeSchema: SchemaKey) {
  const setActiveDataset = useSchemaStore((s) => s.setActiveDataset)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<DatasetValidationError[] | null>(null)

  const clearErrors = useCallback(() => setErrors(null), [])

  const handleFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (event) => {
        const text = event.target?.result as string
        const parsed = file.name.endsWith('.csv') ? parseCSV(text) : parseJSON(text)

        if (!Array.isArray(parsed)) {
          setErrors([{ rowIndex: -1, field: '', message: parsed.message }])
          return
        }

        const validationErrors = validateDataset(parsed, SCHEMAS[activeSchema])
        if (validationErrors.length > 0) {
          setErrors(validationErrors)
          return
        }

        setActiveDataset(activeSchema, parsed)
        setErrors(null)
      }
      reader.readAsText(file)
      e.target.value = ''
    },
    [activeSchema, setActiveDataset],
  )

  return { handleFile, fileInputRef, errors, clearErrors }
}
