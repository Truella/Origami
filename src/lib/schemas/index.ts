import type { SchemaDefinition, SchemaKey } from '@/lib/queryEngine/types'

import { ordersSchema } from './orders.schema'
import { productsSchema } from './products.schema'
import { usersSchema } from './users.schema'
import { employeesSchema } from './employees.schema'
import { booksSchema } from './books.schema'

export { usersSchema, ordersSchema, productsSchema, employeesSchema, booksSchema }

export const SCHEMAS: Record<SchemaKey, SchemaDefinition> = {
  users: usersSchema,
  orders: ordersSchema,
  products: productsSchema,
  employees: employeesSchema,
  books: booksSchema,
}
