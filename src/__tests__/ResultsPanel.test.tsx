import React from 'react'
import { render, screen, fireEvent, cleanup, waitFor, act } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import ResultsPanel from '@/components/results/ResultsPanel'
import { useQueryStore } from '@/store/queryStore'
import { useSchemaStore } from '@/store/schemaStore'
import { useUIStore } from '@/store/uiStore'
import '@testing-library/jest-dom'

function makeRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    age: 25,
    status: 'active',
    country: 'US',
    createdAt: '2024-01-01',
    isPremium: false,
    totalPurchases: 100,
    ...overrides,
  }
}

function makeRows(count: number): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, i) =>
    makeRow({
      id: i + 1,
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      age: 20 + i,
      totalPurchases: i * 10,
    }),
  )
}

describe('ResultsPanel Integration', () => {
  beforeEach(() => {
    useQueryStore.getState().resetTree()
    useSchemaStore.setState({ activeSchema: 'users' })
    useUIStore.setState({
      executionResult: null,
      isExecuting: false,
      history: [],
      presets: [],
      executeTrigger: 0,
      copyTrigger: 0,
      savePresetTrigger: 0,
      lastExecutedAt: 0,
      isPanelOpen: true,
      isSaveModalOpen: false,
      isQueryPreviewCollapsed: false,
    })
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders EmptyState with variant="idle" before any execution', () => {
    render(<ResultsPanel />)
    expect(
      screen.getByText('Build your query and execute to see results'),
    ).toBeInTheDocument()
  })

  it('clicking Execute Query shows loading state then populates the table', async () => {
    const ruleId = useQueryStore.getState().tree.children[0].id
    useQueryStore.getState().updateRule(ruleId, {
      field: 'name',
      operator: 'isNotNull',
    })

    render(<ResultsPanel />)

    fireEvent.click(screen.getByRole('button', { name: /execute query/i }))

    expect(screen.getByText('Executing...')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.queryByText('Executing...')).not.toBeInTheDocument()
    })

    expect(screen.getByTestId('results-table-standard')).toBeInTheDocument()
    expect(screen.getByText(/50 results/)).toBeInTheDocument()
  })

  it('Clear button only appears once executionResult is set, and clicking it returns to EmptyState', () => {
    const { rerender } = render(<ResultsPanel />)

    expect(
      screen.queryByRole('button', { name: /clear/i }),
    ).not.toBeInTheDocument()

    act(() => {
      useUIStore.setState({
        executionResult: {
          rows: [makeRow()],
          resultCount: 1,
          schemaKey: 'users',
          executedAt: new Date().toISOString(),
        },
      })
    })

    rerender(<ResultsPanel />)

    const clearBtn = screen.getByRole('button', { name: /clear/i })
    expect(clearBtn).toBeInTheDocument()

    fireEvent.click(clearBtn)

    expect(
      screen.getByText('Build your query and execute to see results'),
    ).toBeInTheDocument()
  })

  it('pagination controls appear above 10 rows and Prev/Next disable correctly', () => {
    useUIStore.setState({
      executionResult: {
        rows: makeRows(25),
        resultCount: 25,
        schemaKey: 'users',
        executedAt: new Date().toISOString(),
      },
    })

    render(<ResultsPanel />)

    expect(screen.getByText(/Page 1 of 3/)).toBeInTheDocument()

    const prevBtn = screen.getByRole('button', { name: /prev/i })
    const nextBtn = screen.getByRole('button', { name: /next/i })

    expect(prevBtn).toBeDisabled()
    expect(nextBtn).not.toBeDisabled()

    fireEvent.click(nextBtn)
    expect(screen.getByText(/Page 2 of 3/)).toBeInTheDocument()
    expect(prevBtn).not.toBeDisabled()

    fireEvent.click(nextBtn)
    expect(screen.getByText(/Page 3 of 3/)).toBeInTheDocument()
    expect(nextBtn).toBeDisabled()
  })

  it('clicking a column header cycles sort asc → desc → none', () => {
    const rows = [
      { id: 1, name: 'Charlie', email: 'c@test.com', age: 30, status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: false, totalPurchases: 100 },
      { id: 2, name: 'Alice', email: 'a@test.com', age: 25, status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: false, totalPurchases: 50 },
      { id: 3, name: 'Bob', email: 'b@test.com', age: 35, status: 'active', country: 'US', createdAt: '2024-01-01', isPremium: false, totalPurchases: 75 },
    ]

    useUIStore.setState({
      executionResult: {
        rows,
        resultCount: 3,
        schemaKey: 'users',
        executedAt: new Date().toISOString(),
      },
    })

    const { container } = render(<ResultsPanel />)

    const getNameCells = () => {
      const tds = container.querySelectorAll('tbody tr td:nth-child(2)')
      return Array.from(tds).map((td) => td.textContent?.trim())
    }

    expect(getNameCells()).toEqual(['Charlie', 'Alice', 'Bob'])

    fireEvent.click(screen.getByText('Name'))
    expect(getNameCells()).toEqual(['Alice', 'Bob', 'Charlie'])

    fireEvent.click(screen.getByText('Name'))
    expect(getNameCells()).toEqual(['Charlie', 'Bob', 'Alice'])

    fireEvent.click(screen.getByText('Name'))
    expect(getNameCells()).toEqual(['Charlie', 'Alice', 'Bob'])
  })

  it('virtualization engages when row count exceeds 100', () => {
    useUIStore.setState({
      executionResult: {
        rows: makeRows(120),
        resultCount: 120,
        schemaKey: 'users',
        executedAt: new Date().toISOString(),
      },
    })

    render(<ResultsPanel />)

    expect(screen.getByTestId('results-table-virtual')).toBeInTheDocument()
    expect(
      screen.queryByTestId('results-table-standard'),
    ).not.toBeInTheDocument()
  })
})
