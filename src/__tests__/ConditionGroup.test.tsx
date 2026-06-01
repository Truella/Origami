import React from 'react'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import ConditionGroup from '@/components/builder/ConditionGroup'
import { useQueryStore } from '@/store/queryStore'
import '@testing-library/jest-dom'

describe('ConditionGroup Integration', () => {
  beforeEach(() => {
    useQueryStore.getState().resetTree()
  })

  afterEach(() => {
    cleanup()
  })

  it('Renders a single group with one rule row', () => {
    const rootId = useQueryStore.getState().tree.id
    render(<ConditionGroup groupId={rootId} depth={0} />)
    
    expect(screen.getByTestId('condition-group')).toBeInTheDocument()
    expect(screen.getAllByTestId('rule-row')).toHaveLength(1)
  })

  it('"Add Rule" button click -> new rule row appears in DOM', () => {
    const rootId = useQueryStore.getState().tree.id
    render(<ConditionGroup groupId={rootId} depth={0} />)
    
    const addRuleBtn = screen.getByTestId('add-rule')
    fireEvent.click(addRuleBtn)
    
    expect(screen.getAllByTestId('rule-row')).toHaveLength(2)
  })

  it('"Add Group" button click -> nested group appears', () => {
    const rootId = useQueryStore.getState().tree.id
    render(<ConditionGroup groupId={rootId} depth={0} />)
    
    const addGroupBtn = screen.getByTestId('add-group')
    fireEvent.click(addGroupBtn)
    
    // Total groups should be 2 (root + nested)
    expect(screen.getAllByTestId('condition-group')).toHaveLength(2)
  })

  it('"Remove Group" button (on a nested group) -> group disappears', () => {
    const rootId = useQueryStore.getState().tree.id
    render(<ConditionGroup groupId={rootId} depth={0} />)
    
    // Add a group
    fireEvent.click(screen.getByTestId('add-group'))
    expect(screen.getAllByTestId('condition-group')).toHaveLength(2)
    
    // Find remove button for the nested group
    const removeBtns = screen.getAllByTestId('remove-group')
    fireEvent.click(removeBtns[0]) // First remove button belongs to the first (and only) nested group
    
    expect(screen.getAllByTestId('condition-group')).toHaveLength(1)
  })

  it('Collapse toggle -> children hidden', () => {
    const rootId = useQueryStore.getState().tree.id
    render(<ConditionGroup groupId={rootId} depth={0} />)
    
    const toggle = screen.getByTestId('collapse-toggle')
    expect(screen.getByTestId('group-children')).toBeInTheDocument()
    
    fireEvent.click(toggle)
    expect(screen.queryByTestId('group-children')).not.toBeInTheDocument()
  })

  it('Nested group at depth 2 -> renders with correct indentation class', () => {
    const rootId = useQueryStore.getState().tree.id
    render(<ConditionGroup groupId={rootId} depth={0} />)
    
    // Add group at depth 1
    fireEvent.click(screen.getByTestId('add-group'))
    
    // Find the nested group and add another group inside it
    const nestedGroups = screen.getAllByTestId('condition-group')
    // The second one is the nested group
    const nestedAddGroupBtn = screen.getAllByTestId('add-group')[1]
    fireEvent.click(nestedAddGroupBtn)
    
    // Check indentation of the depth 2 group
    const groups = screen.getAllByTestId('condition-group')
    expect(groups).toHaveLength(3) // Root, Depth 1, Depth 2
    
    // Depth 2 group should have marginLeft: 32px (depth * 16)
    // We check style property
    expect(groups[2]).toHaveStyle('margin-left: 32px')
  })

  it('AND/OR toggle -> clicking OR changes the group\'s logic in the store; button visually active', () => {
    const rootId = useQueryStore.getState().tree.id
    render(<ConditionGroup groupId={rootId} depth={0} />)
    
    const orBtn = screen.getByTestId('logic-or')
    const andBtn = screen.getByTestId('logic-and')
    
    // Default is AND
    expect(useQueryStore.getState().tree.logic).toBe('AND')
    expect(andBtn).toHaveClass('bg-forge-ember')
    
    fireEvent.click(orBtn)
    
    expect(useQueryStore.getState().tree.logic).toBe('OR')
    expect(orBtn).toHaveClass('bg-forge-ember')
    expect(andBtn).not.toHaveClass('bg-forge-ember')
  })
})
