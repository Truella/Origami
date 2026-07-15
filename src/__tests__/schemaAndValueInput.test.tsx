import React from 'react'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import QueryBuilder from '@/components/builder/QueryBuilder'
import { useQueryStore } from '@/store/queryStore'
import { useSchemaStore } from '@/store/schemaStore'
import '@testing-library/jest-dom'

describe('Schema Switching and ValueInput', () => {
  beforeEach(() => {
    useQueryStore.getState().resetTree()
    useSchemaStore.setState({ activeSchema: 'users' })
  })

  afterEach(() => {
    cleanup()
  })

  it('Switching schema selector to "orders" -> field selector shows order fields (not user fields)', () => {
    render(<QueryBuilder />)
    
    // Open the schema dropdown by clicking the trigger button inside
    const dropdownTrigger = screen.getByTestId('schema-selector').querySelector('button')!
    fireEvent.click(dropdownTrigger)
    
    const ordersTab = screen.getByTestId('schema-tab-orders')
    fireEvent.click(ordersTab)
    
    // Users has "Email", Orders has "Order ID"
    expect(screen.getByText('Order ID')).toBeInTheDocument()
    expect(screen.queryByText('Email')).not.toBeInTheDocument() // Email is in users, not orders
  })

  it('Switching schema resets the tree (builder shows empty group)', () => {
    render(<QueryBuilder />)
    
    // Add a second rule to root
    fireEvent.click(screen.getByTestId('add-rule'))
    expect(screen.getAllByTestId('rule-row')).toHaveLength(2)
    
    // Open the schema dropdown by clicking the trigger button inside
    const dropdownTrigger = screen.getByTestId('schema-selector').querySelector('button')!
    fireEvent.click(dropdownTrigger)
    
    const productsTab = screen.getByTestId('schema-tab-products')
    fireEvent.click(productsTab)
    
    // Should reset to 1 rule
    expect(screen.getAllByTestId('rule-row')).toHaveLength(1)
  })

  it('ValueInput with fieldType="date" -> renders <input type="date">', () => {
    render(<QueryBuilder />)
    
    const fieldSelector = screen.getByTestId('field-selector')
    fireEvent.change(fieldSelector, { target: { value: 'createdAt' } }) // createdAt is date in users schema
    
    const dateInput = screen.getByTestId('value-input-date')
    expect(dateInput).toHaveAttribute('type', 'date')
  })

  it('ValueInput with fieldType="enum" and options -> renders <select> with correct options', () => {
    render(<QueryBuilder />)
    
    const fieldSelector = screen.getByTestId('field-selector')
    fireEvent.change(fieldSelector, { target: { value: 'status' } }) // status is enum in users schema
    
    const enumSelect = screen.getByTestId('value-input-enum')
    expect(enumSelect.tagName).toBe('SELECT')
    expect(screen.getByText('active')).toBeInTheDocument()
    expect(screen.getByText('inactive')).toBeInTheDocument()
  })

  it('ValueInput with fieldType="number" -> renders <input type="number">', () => {
    render(<QueryBuilder />)
    
    const fieldSelector = screen.getByTestId('field-selector')
    fireEvent.change(fieldSelector, { target: { value: 'age' } }) // age is number
    
    const numberInput = screen.getByTestId('value-input-number')
    expect(numberInput).toHaveAttribute('type', 'number')
  })

  it('ValueInput with operator="isNull" -> renders nothing (null)', () => {
    render(<QueryBuilder />)
    
    const fieldSelector = screen.getByTestId('field-selector')
    fireEvent.change(fieldSelector, { target: { value: 'name' } })
    
    const operatorSelector = screen.getByTestId('operator-selector')
    fireEvent.change(operatorSelector, { target: { value: 'isNull' } })
    
    expect(screen.queryByTestId('value-input-string')).not.toBeInTheDocument()
  })

  it('ValueInput with operator="between" -> renders two inputs', () => {
    render(<QueryBuilder />)
    
    const fieldSelector = screen.getByTestId('field-selector')
    fireEvent.change(fieldSelector, { target: { value: 'age' } })
    
    const operatorSelector = screen.getByTestId('operator-selector')
    fireEvent.change(operatorSelector, { target: { value: 'between' } })
    
    expect(screen.getByTestId('value-input-from')).toBeInTheDocument()
    expect(screen.getByTestId('value-input-to')).toBeInTheDocument()
  })

  it('OperatorSelector with fieldType="number" -> does not render "Contains" option', () => {
    render(<QueryBuilder />)
    
    const fieldSelector = screen.getByTestId('field-selector')
    fireEvent.change(fieldSelector, { target: { value: 'age' } })
    
    // "Contains" label for 'contains' operator
    expect(screen.queryByText('Contains')).not.toBeInTheDocument()
  })

  it('OperatorSelector with fieldType="string" -> renders "Contains" option', () => {
    render(<QueryBuilder />)
    
    const fieldSelector = screen.getByTestId('field-selector')
    fireEvent.change(fieldSelector, { target: { value: 'name' } })
    
    expect(screen.getByText('Contains')).toBeInTheDocument()
  })
})
