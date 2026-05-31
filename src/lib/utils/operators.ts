import type { FieldType, Operator } from '@/lib/queryEngine/types'

export const OPERATOR_MAP: Record<FieldType, Operator[]> = {
  string:  ['equals', 'notEquals', 'contains', 'startsWith', 'regex', 'isNull', 'isNotNull'],
  number:  ['equals', 'notEquals', 'greaterThan', 'lessThan', 'between', 'isNull', 'isNotNull'],
  date:    ['equals', 'before', 'after', 'between', 'isNull', 'isNotNull'],
  enum:    ['equals', 'notEquals', 'inArray'],
  boolean: ['equals'],
}

export const OPERATOR_LABELS: Record<Operator, string> = {
  equals:      'Equals',
  notEquals:   'Not Equals',
  contains:    'Contains',
  startsWith:  'Starts With',
  greaterThan: 'Greater Than',
  lessThan:    'Less Than',
  between:     'Between',
  inArray:     'In Array',
  regex:       'Matches Regex',
  isNull:      'Is Null',
  isNotNull:   'Is Not Null',
  before:      'Before',
  after:       'After',
}

export const NO_VALUE_OPERATORS: Operator[] = ['isNull', 'isNotNull']

export function getOperatorsForType(fieldType: FieldType): Operator[] {
  return OPERATOR_MAP[fieldType] ?? []
}
