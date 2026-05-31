import type { SchemaDefinition } from '@/lib/queryEngine/types'

export const ordersSchema: SchemaDefinition = {
  orderId:    { type: 'number',  label: 'Order ID' },
  userId:     { type: 'number',  label: 'User ID' },
  amount:     { type: 'number',  label: 'Amount' },
  status:     { type: 'enum',    label: 'Status',  options: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] },
  createdAt:  { type: 'date',    label: 'Created At' },
  region:     { type: 'enum',    label: 'Region',  options: ['north', 'south', 'east', 'west', 'international'] },
  itemCount:  { type: 'number',  label: 'Item Count' },
  isRefunded: { type: 'boolean', label: 'Is Refunded' },
}
