export type FieldType = 'string' | 'number' | 'date' | 'enum' | 'boolean'

export type Operator =
  | 'equals'
  | 'notEquals'
  | 'contains'
  | 'startsWith'
  | 'greaterThan'
  | 'lessThan'
  | 'between'
  | 'inArray'
  | 'regex'
  | 'isNull'
  | 'isNotNull'
  | 'before'
  | 'after'

export type LogicOperator = 'AND' | 'OR'

export interface FieldSchema {
  type: FieldType
  options?: string[]   
  label?: string    
}

export type SchemaDefinition = Record<string, FieldSchema>

export type SchemaKey = 'users' | 'orders' | 'products' | 'employees' | 'books'

export interface RuleNode {
  id: string
  type: 'rule'
  field: string
  operator: Operator
  value: unknown
  valueTo?: unknown    
}

export interface GroupNode {
  id: string
  type: 'group'
  logic: LogicOperator
  children: QueryNode[]
}

export type QueryNode = RuleNode | GroupNode

export type QueryTree = GroupNode

export interface ValidationError {
  nodeId: string
  message: string
}

export interface ImportError {
  type: 'ImportError'
  message: string
}

export type Row = Record<string, unknown>
