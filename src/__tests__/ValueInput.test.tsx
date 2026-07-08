import React from 'react'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import ValueInput from '@/components/builder/ValueInput'
import type { FieldType } from '@/lib/queryEngine/types'
import '@testing-library/jest-dom'

describe('ValueInput', () => {
  const onChange = vi.fn()

  beforeEach(() => {
    onChange.mockClear()
  })

  afterEach(() => {
    cleanup()
  })

  describe('disabled state', () => {
    it('renders disabled input when fieldType is null', () => {
      render(
        <ValueInput
          fieldType={null}
          operator=""
          value=""
          onChange={onChange}
        />,
      )

      const input = screen.getByTestId('value-input-disabled')
      expect(input).toBeInTheDocument()
      expect(input).toBeDisabled()
      expect(input).toHaveAttribute('readonly')
    })
  })

  describe('no-value operators', () => {
    it.each(['isNull' as const, 'isNotNull' as const])('returns null for %s operator', (operator) => {
      const { container } = render(
        <ValueInput
          fieldType="string"
          operator={operator}
          value=""
          onChange={onChange}
        />,
      )

      expect(container.innerHTML).toBe('')
    })
  })

  describe('between operator', () => {
    it('renders two inputs with data-testid from/to', () => {
      render(
        <ValueInput
          fieldType="number"
          operator="between"
          value={10}
          valueTo={20}
          onChange={onChange}
        />,
      )

      expect(screen.getByTestId('value-input-from')).toBeInTheDocument()
      expect(screen.getByTestId('value-input-to')).toBeInTheDocument()
    })

    it('calls onChange with updated value when From changes', () => {
      render(
        <ValueInput
          fieldType="number"
          operator="between"
          value={10}
          valueTo={20}
          onChange={onChange}
        />,
      )

      fireEvent.change(screen.getByTestId('value-input-from'), {
        target: { value: '15' },
      })
      expect(onChange).toHaveBeenCalledWith('15', 20)
    })

    it('calls onChange with updated valueTo when To changes', () => {
      render(
        <ValueInput
          fieldType="number"
          operator="between"
          value={10}
          valueTo={20}
          onChange={onChange}
        />,
      )

      fireEvent.change(screen.getByTestId('value-input-to'), {
        target: { value: '25' },
      })
      expect(onChange).toHaveBeenCalledWith(10, '25')
    })

    it('shows date validation error when start is after end date on blur', () => {
      render(
        <ValueInput
          fieldType="date"
          operator="between"
          value="2025-06-01"
          valueTo="2024-01-01"
          onChange={onChange}
        />,
      )

      const fromInput = screen.getByTestId('value-input-from')
      fireEvent.blur(fromInput)

      expect(
        screen.getByText('Start date must be before or equal to end date'),
      ).toBeInTheDocument()
    })

    it('clears date validation error when start is before end date on blur', () => {
      render(
        <ValueInput
          fieldType="date"
          operator="between"
          value="2024-01-01"
          valueTo="2025-06-01"
          onChange={onChange}
        />,
      )

      const fromInput = screen.getByTestId('value-input-from')
      fireEvent.blur(fromInput)

      expect(
        screen.queryByText('Start date must be before or equal to end date'),
      ).not.toBeInTheDocument()
    })

    it('renders date type inputs when fieldType is date', () => {
      render(
        <ValueInput
          fieldType="date"
          operator="between"
          value="2024-01-01"
          valueTo="2025-06-01"
          onChange={onChange}
        />,
      )

      expect(screen.getByTestId('value-input-from')).toHaveAttribute('type', 'date')
      expect(screen.getByTestId('value-input-to')).toHaveAttribute('type', 'date')
    })

    it('renders number type inputs when fieldType is number', () => {
      render(
        <ValueInput
          fieldType="number"
          operator="between"
          value={10}
          valueTo={20}
          onChange={onChange}
        />,
      )

      expect(screen.getByTestId('value-input-from')).toHaveAttribute('type', 'number')
      expect(screen.getByTestId('value-input-to')).toHaveAttribute('type', 'number')
    })
  })

  describe('inArray operator', () => {
    it('renders TagInput component', () => {
      render(
        <ValueInput
          fieldType="enum"
          operator="inArray"
          value={['a', 'b']}
          onChange={onChange}
          fieldSchema={{ type: 'enum', options: ['a', 'b', 'c'] }}
        />,
      )

      expect(screen.getByText('a')).toBeInTheDocument()
      expect(screen.getByText('b')).toBeInTheDocument()
    })

    it('adds a tag on Enter key', () => {
      render(
        <ValueInput
          fieldType="enum"
          operator="inArray"
          value={[]}
          onChange={onChange}
          fieldSchema={{ type: 'enum', options: ['a', 'b', 'c'] }}
        />,
      )

      const input = screen.getByPlaceholderText('Type and press Enter...')
      fireEvent.change(input, { target: { value: 'newtag' } })
      fireEvent.keyDown(input, { key: 'Enter' })

      expect(onChange).toHaveBeenCalledWith(['newtag'])
    })

    it('adds a tag on comma key and prevents comma input', () => {
      render(
        <ValueInput
          fieldType="enum"
          operator="inArray"
          value={[]}
          onChange={onChange}
          fieldSchema={{ type: 'enum', options: ['a', 'b', 'c'] }}
        />,
      )

      const input = screen.getByPlaceholderText('Type and press Enter...')
      fireEvent.change(input, { target: { value: 'comma-tag' } })
      fireEvent.keyDown(input, { key: ',' })

      expect(onChange).toHaveBeenCalledWith(['comma-tag'])
    })

    it('removes last tag on Backspace when input is empty', () => {
      render(
        <ValueInput
          fieldType="enum"
          operator="inArray"
          value={['first', 'second']}
          onChange={onChange}
          fieldSchema={{ type: 'enum', options: ['a', 'b', 'c'] }}
        />,
      )

      const input = screen.getByPlaceholderText('Type and press Enter...')
      fireEvent.keyDown(input, { key: 'Backspace' })

      expect(onChange).toHaveBeenCalledWith(['first'])
    })

    it('adds tag on blur when input has text', () => {
      render(
        <ValueInput
          fieldType="enum"
          operator="inArray"
          value={[]}
          onChange={onChange}
          fieldSchema={{ type: 'enum', options: ['a', 'b', 'c'] }}
        />,
      )

      const input = screen.getByPlaceholderText('Type and press Enter...')
      fireEvent.change(input, { target: { value: 'blur-tag' } })
      fireEvent.blur(input)

      expect(onChange).toHaveBeenCalledWith(['blur-tag'])
    })

    it('removes tag when × button is clicked', () => {
      render(
        <ValueInput
          fieldType="enum"
          operator="inArray"
          value={['keep', 'remove']}
          onChange={onChange}
          fieldSchema={{ type: 'enum', options: ['a', 'b', 'c'] }}
        />,
      )

      const removeButtons = screen.getAllByText('×')
      fireEvent.click(removeButtons[1])

      expect(onChange).toHaveBeenCalledWith(['keep'])
    })
  })

  describe('field type rendering', () => {
    it('renders text input for string type', () => {
      render(
        <ValueInput
          fieldType="string"
          operator="equals"
          value="hello"
          onChange={onChange}
        />,
      )

      const input = screen.getByTestId('value-input-string')
      expect(input).toHaveAttribute('type', 'text')
      expect(input).toHaveValue('hello')
    })

    it('renders number input for number type and onChange fires number', () => {
      render(
        <ValueInput
          fieldType="number"
          operator="equals"
          value=""
          onChange={onChange}
        />,
      )

      const input = screen.getByTestId('value-input-number')
      expect(input).toHaveAttribute('type', 'number')

      fireEvent.change(input, { target: { value: '42' } })

      const call = onChange.mock.calls[0][0]
      expect(call).toBe(42)
      expect(typeof call).toBe('number')
    })

    it('renders number input and onChange fires empty string when cleared', () => {
      render(
        <ValueInput
          fieldType="number"
          operator="equals"
          value={42}
          onChange={onChange}
        />,
      )

      fireEvent.change(screen.getByTestId('value-input-number'), {
        target: { value: '' },
      })

      expect(onChange).toHaveBeenCalledWith('')
    })

    it('renders date input for date type', () => {
      render(
        <ValueInput
          fieldType="date"
          operator="equals"
          value="2024-01-01"
          onChange={onChange}
        />,
      )

      const input = screen.getByTestId('value-input-date')
      expect(input).toHaveAttribute('type', 'date')
      expect(input).toHaveValue('2024-01-01')
    })

    it('renders select for enum type with options', () => {
      render(
        <ValueInput
          fieldType="enum"
          operator="equals"
          value="active"
          onChange={onChange}
          fieldSchema={{
            type: 'enum',
            options: ['active', 'inactive', 'suspended'],
          }}
        />,
      )

      const select = screen.getByTestId('value-input-enum')
      expect(select.tagName).toBe('SELECT')
      expect(select).toHaveValue('active')

      expect(screen.getByText('active')).toBeInTheDocument()
      expect(screen.getByText('inactive')).toBeInTheDocument()
      expect(screen.getByText('suspended')).toBeInTheDocument()
    })

    it('renders radio buttons for boolean type', () => {
      render(
        <ValueInput
          fieldType="boolean"
          operator="equals"
          value={true}
          onChange={onChange}
        />,
      )

      const container = screen.getByTestId('value-input-boolean')
      expect(container).toBeInTheDocument()

      expect(screen.getByText('True')).toBeInTheDocument()
      expect(screen.getByText('False')).toBeInTheDocument()

      const radios = container.querySelectorAll('input[type="radio"]')
      expect(radios).toHaveLength(2)
    })

    it('boolean radio onChange fires boolean value', () => {
      render(
        <ValueInput
          fieldType="boolean"
          operator="equals"
          value={true}
          onChange={onChange}
        />,
      )

      fireEvent.click(screen.getByText('False'))

      expect(onChange).toHaveBeenCalledWith(false)
    })
  })

  describe('regex operator', () => {
    it('shows error on blur with invalid regex pattern', () => {
      render(
        <ValueInput
          fieldType="string"
          operator="regex"
          value="[invalid"
          onChange={onChange}
        />,
      )

      const input = screen.getByTestId('value-input-string')
      fireEvent.blur(input)

      expect(screen.getByText('Invalid regex pattern')).toBeInTheDocument()
    })

    it('does not show error on blur with valid regex pattern', () => {
      render(
        <ValueInput
          fieldType="string"
          operator="regex"
          value="^hello.*"
          onChange={onChange}
        />,
      )

      const input = screen.getByTestId('value-input-string')
      fireEvent.blur(input)

      expect(screen.queryByText('Invalid regex pattern')).not.toBeInTheDocument()
    })

    it('does not show error when value is empty', () => {
      render(
        <ValueInput
          fieldType="string"
          operator="regex"
          value=""
          onChange={onChange}
        />,
      )

      const input = screen.getByTestId('value-input-string')
      fireEvent.blur(input)

      expect(screen.queryByText('Invalid regex pattern')).not.toBeInTheDocument()
    })
  })

  describe('default case', () => {
    it('returns null for unknown field type', () => {
      const { container } = render(
        <ValueInput
          fieldType={'unknown' as FieldType}
          operator="equals"
          value=""
          onChange={onChange}
        />)

      expect(container.innerHTML).toBe('')
    })
  })
})
