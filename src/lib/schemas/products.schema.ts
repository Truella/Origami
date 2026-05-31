import type { SchemaDefinition } from '@/lib/queryEngine/types'

export const productsSchema: SchemaDefinition = {
  productId: { type: 'number',  label: 'Product ID' },
  name:      { type: 'string',  label: 'Name' },
  category:  { type: 'enum',    label: 'Category', options: ['electronics', 'clothing', 'food', 'books', 'home'] },
  price:     { type: 'number',  label: 'Price' },
  stock:     { type: 'number',  label: 'Stock' },
  rating:    { type: 'number',  label: 'Rating' },
  listedAt:  { type: 'date',    label: 'Listed At' },
  isActive:  { type: 'boolean', label: 'Is Active' },
  brand:     { type: 'string',  label: 'Brand' },
}
