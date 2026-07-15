import type { SchemaDefinition } from '@/lib/queryEngine/types'

export const booksSchema: SchemaDefinition = {
  bookId:      { type: 'number',  label: 'Book ID' },
  title:       { type: 'string',  label: 'Title' },
  author:      { type: 'string',  label: 'Author' },
  genre:       { type: 'enum',    label: 'Genre', options: ['Fiction', 'Nonfiction', 'SciFi', 'Biography', 'Mystery', 'SelfHelp'] },
  price:       { type: 'number',  label: 'Price' },
  pages:       { type: 'number',  label: 'Pages' },
  publishedAt: { type: 'date',    label: 'Published At' },
  inStock:     { type: 'boolean', label: 'In Stock' },
  rating:      { type: 'number',  label: 'Rating' },
}
