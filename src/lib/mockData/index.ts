import type { Row, SchemaKey } from '@/lib/queryEngine/types'

import { ordersData } from './orders.data'
import { productsData } from './products.data'
import { usersData } from './users.data'
import { employeesData } from './employees.data'

export { usersData, ordersData, productsData, employeesData }

export const DATASETS: Record<SchemaKey, Row[]> = {
  users: usersData,
  orders: ordersData,
  products: productsData,
  employees: employeesData,
}
