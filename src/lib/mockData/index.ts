import type { Row, SchemaKey } from '@/lib/queryEngine/types'

import { ordersData } from './orders.data'
import { productsData } from './products.data'
import { usersData } from './users.data'
import { employeesData } from './employees.data'
import { booksData } from './books.data'

export { usersData, ordersData, productsData, employeesData, booksData }

export const DATASETS: Record<SchemaKey, Row[]> = {
  users: usersData,
  orders: ordersData,
  products: productsData,
  employees: employeesData,
  books: booksData,
}
