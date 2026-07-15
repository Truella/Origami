import type { Row, SchemaDefinition } from './types'

export interface DatasetValidationError {
  rowIndex: number
  field: string
  message: string
}

export function validateDataset(rows: Row[], schema: SchemaDefinition): DatasetValidationError[] {
  const errors: DatasetValidationError[] = []
  const fieldNames = Object.keys(schema)

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]

    for (const field of fieldNames) {
      const fieldSchema = schema[field]

      if (!(field in row) || row[field] === undefined) {
        errors.push({
          rowIndex: i,
          field,
          message: `Row ${i}: missing required field "${field}"`,
        })
        continue
      }

      const value = row[field]

      if (value === null) {
        errors.push({
          rowIndex: i,
          field,
          message: `Row ${i}: field "${field}" is null, expected ${fieldSchema.type}`,
        })
        continue
      }

      switch (fieldSchema.type) {
        case 'string':
          if (typeof value !== 'string') {
            errors.push({
              rowIndex: i,
              field,
              message: `Row ${i}: field "${field}" expected string, got ${typeof value}`,
            })
          }
          break

        case 'number':
          if (typeof value !== 'number') {
            errors.push({
              rowIndex: i,
              field,
              message: `Row ${i}: field "${field}" expected number, got ${typeof value}`,
            })
          }
          break

        case 'date':
          if (typeof value !== 'string') {
            errors.push({
              rowIndex: i,
              field,
              message: `Row ${i}: field "${field}" expected date string, got ${typeof value}`,
            })
          }
          break

        case 'boolean':
          if (typeof value !== 'boolean') {
            errors.push({
              rowIndex: i,
              field,
              message: `Row ${i}: field "${field}" expected boolean, got ${typeof value}`,
            })
          }
          break

        case 'enum': {
          if (typeof value !== 'string') {
            errors.push({
              rowIndex: i,
              field,
              message: `Row ${i}: field "${field}" expected string, got ${typeof value}`,
            })
          } else if (!fieldSchema.options?.includes(value)) {
            errors.push({
              rowIndex: i,
              field,
              message: `Row ${i}: field "${field}" has invalid value "${value}", expected one of: ${fieldSchema.options?.join(', ')}`,
            })
          }
          break
        }
      }
    }
  }

  return errors
}
