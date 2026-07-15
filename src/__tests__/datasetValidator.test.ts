import { describe, it, expect } from 'vitest'
import { validateDataset } from '@/lib/queryEngine/datasetValidator'
import { usersSchema, productsSchema } from '@/lib/schemas'
import type { Row } from '@/lib/queryEngine/types'

describe('validateDataset', () => {
  it('valid dataset against its own schema returns zero errors', () => {
    const rows: Row[] = [
      { id: 1, name: 'Alice', age: 30, email: 'alice@test.com', status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
      { id: 2, name: 'Bob', age: 25, email: 'bob@test.com', status: 'inactive', country: 'UK', createdAt: '2024-02-01', isPremium: false, totalPurchases: 2 },
    ]
    expect(validateDataset(rows, usersSchema)).toEqual([])
  })

  it('missing required field produces error', () => {
    const rows: Row[] = [
      { id: 1, name: 'Alice', email: 'alice@test.com', status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('age')
    expect(errors[0].message).toContain('missing required field')
  })

  it('number field with string value produces type error', () => {
    const rows: Row[] = [
      { id: 'not-a-number', name: 'Alice', age: 30, email: 'alice@test.com', status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('id')
    expect(errors[0].message).toContain('expected number')
  })

  it('string field with number value produces type error', () => {
    const rows: Row[] = [
      { id: 1, name: 123, age: 30, email: 'alice@test.com', status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('name')
    expect(errors[0].message).toContain('expected string')
  })

  it('boolean field with string value produces type error', () => {
    const rows: Row[] = [
      { id: 1, name: 'Alice', age: 30, email: 'alice@test.com', status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: 'yes', totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('isPremium')
    expect(errors[0].message).toContain('expected boolean')
  })

  it('date field with number value produces type error', () => {
    const rows: Row[] = [
      { id: 1, name: 'Alice', age: 30, email: 'alice@test.com', status: 'active', country: 'US', createdAt: 12345, isPremium: true, totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('createdAt')
    expect(errors[0].message).toContain('expected date string')
  })

  it('enum field with out-of-range value produces error', () => {
    const rows: Row[] = [
      { id: 1, name: 'Alice', age: 30, email: 'alice@test.com', status: 'unknown', country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('status')
    expect(errors[0].message).toContain('invalid value')
    expect(errors[0].message).toContain('active, inactive, suspended')
  })

  it('enum field with non-string value produces type error', () => {
    const rows: Row[] = [
      { id: 1, name: 'Alice', age: 30, email: 'alice@test.com', status: 99, country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('status')
    expect(errors[0].message).toContain('expected string')
  })

  it('multiple rows with errors report all errors', () => {
    const rows: Row[] = [
      { id: 1, name: 'Alice', age: 30, email: 'alice@test.com', status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
      { id: 'bad', name: 'Bob', age: 25, email: 'bob@test.com', status: 'invalid', country: 'UK', createdAt: '2024-02-01', isPremium: false, totalPurchases: 2 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(2)
    expect(errors[0].field).toBe('id')
    expect(errors[0].rowIndex).toBe(1)
    expect(errors[1].field).toBe('status')
    expect(errors[1].rowIndex).toBe(1)
  })

  it('null value produces type error', () => {
    const rows: Row[] = [
      { id: 1, name: null, age: 30, email: 'alice@test.com', status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: true, totalPurchases: 5 },
    ]
    const errors = validateDataset(rows, usersSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('name')
    expect(errors[0].message).toContain('null')
  })

  it('valid products dataset returns zero errors', () => {
    const rows: Row[] = [
      { productId: 1, name: 'Laptop', category: 'electronics', price: 999, stock: 10, rating: 4.5, listedAt: '2024-01-01', isActive: true, brand: 'TechCo' },
      { productId: 2, name: 'Shirt', category: 'clothing', price: 29, stock: 100, rating: 4.0, listedAt: '2024-02-01', isActive: false, brand: 'FashionInc' },
    ]
    expect(validateDataset(rows, productsSchema)).toEqual([])
  })

  it('out-of-range enum on products schema', () => {
    const rows: Row[] = [
      { productId: 1, name: 'Laptop', category: 'toys', price: 999, stock: 10, rating: 4.5, listedAt: '2024-01-01', isActive: true, brand: 'TechCo' },
    ]
    const errors = validateDataset(rows, productsSchema)
    expect(errors.length).toBe(1)
    expect(errors[0].field).toBe('category')
    expect(errors[0].message).toContain('invalid value')
  })
})
