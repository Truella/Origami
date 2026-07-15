import type { Row } from './types'

export interface ParseError {
  type: 'ParseError'
  message: string
}

function parseCSVRow(text: string, start: number): { fields: string[]; nextIndex: number } | null {
  if (start >= text.length) return null

  const fields: string[] = []
  let i = start
  let current = ''
  let inQuotes = false

  while (i < text.length) {
    const ch = text[i]

    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < text.length && text[i + 1] === '"') {
          current += '"'
          i += 2
        } else {
          inQuotes = false
          i++
        }
      } else {
        current += ch
        i++
      }
    } else {
      if (ch === '"') {
        inQuotes = true
        i++
      } else if (ch === ',') {
        fields.push(current)
        current = ''
        i++
      } else if (ch === '\r' || ch === '\n') {
        fields.push(current)
        // consume trailing \n after \r
        if (ch === '\r' && i + 1 < text.length && text[i + 1] === '\n') i++
        i++
        return { fields, nextIndex: i }
      } else {
        current += ch
        i++
      }
    }
  }

  fields.push(current)
  return { fields, nextIndex: i }
}

export function parseCSV(text: string): Row[] | ParseError {
  if (!text.trim()) {
    return { type: 'ParseError', message: 'CSV input is empty' }
  }

  const first = parseCSVRow(text, 0)
  if (!first || first.fields.length === 0) {
    return { type: 'ParseError', message: 'CSV has no header row' }
  }

  const headers = first.fields
  const rows: Row[] = []
  let pos = first.nextIndex

  while (pos < text.length) {
    // skip empty lines
    while (pos < text.length && (text[pos] === '\r' || text[pos] === '\n')) {
      if (text[pos] === '\r' && pos + 1 < text.length && text[pos + 1] === '\n') pos++
      pos++
    }
    if (pos >= text.length) break

    const result = parseCSVRow(text, pos)
    if (!result) break

    if (result.fields.length > 0) {
      const row: Row = {}
      for (let i = 0; i < headers.length; i++) {
        row[headers[i]] = i < result.fields.length ? result.fields[i] : ''
      }
      rows.push(row)
    }
    pos = result.nextIndex
  }

  return rows
}

export function parseJSON(text: string): Row[] | ParseError {
  if (!text.trim()) {
    return { type: 'ParseError', message: 'JSON input is empty' }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { type: 'ParseError', message: 'Invalid JSON' }
  }

  if (!Array.isArray(parsed)) {
    return { type: 'ParseError', message: 'Expected a JSON array at the top level' }
  }

  return parsed as Row[]
}
