import type { SchemaDefinition } from '@/lib/queryEngine/types'

export const usersSchema: SchemaDefinition = {
  id:             { type: 'number',  label: 'ID' },
  name:           { type: 'string',  label: 'Name' },
  email:          { type: 'string',  label: 'Email' },
  age:            { type: 'number',  label: 'Age' },
  status:         { type: 'enum',    label: 'Status',           options: ['active', 'inactive', 'suspended'] },
  country:        { type: 'string',  label: 'Country' },
  createdAt:      { type: 'date',    label: 'Created At' },
  isPremium:      { type: 'boolean', label: 'Is Premium' },
  totalPurchases: { type: 'number',  label: 'Total Purchases' },
}
