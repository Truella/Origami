import type { SchemaDefinition, SchemaKey } from '@/lib/queryEngine/types'

import { ordersSchema } from './orders.schema'
import { productsSchema } from './products.schema'
import { usersSchema } from './users.schema'

export { usersSchema, ordersSchema, productsSchema }

export const SCHEMAS: Record<SchemaKey, SchemaDefinition> = {
  users: usersSchema,
  orders: ordersSchema,
  products: productsSchema,
}
