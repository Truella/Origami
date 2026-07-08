import type { Row } from '@/lib/queryEngine/types'

function getColumns(rows: Row[]): string[] {
  const keySet = new Set<string>()
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      keySet.add(key)
    }
  }
  return Array.from(keySet)
}

function escapeCSV(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function toCSV(rows: Row[]): string {
  if (rows.length === 0) return ''
  const columns = getColumns(rows)
  const header = columns.map(escapeCSV).join(',')
  const body = rows.map((row) =>
    columns.map((col) => escapeCSV(row[col])).join(',')
  )
  return [header, ...body].join('\n')
}

export function toJSON(rows: Row[]): string {
  return JSON.stringify(rows, null, 2)
}
