/**
 * LeftPane component integration tests
 * These tests are RED — component does not exist yet.
 *
 * Covers:
 *  - Category list renders with Uncategorized always first
 *  - Uncategorized is not deletable/renameable
 *  - Inline rename for user categories
 *  - Toast on duplicate category name
 *  - Filter radio / select controls update the store
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'

// The component under test — does not exist yet (RED)
import LeftPane from '@/components/LeftPane/LeftPane'

// ── Mock useAppStore ──────────────────────────────────────────────────────────

import * as storeModule from '@/hooks/useAppStore'
import type { AppStore } from '@/hooks/useAppStore'
import { Priority, TodoStatus } from '@/domain/types'

const DEFAULT_FILTER = {
  status: 'all' as const,
  priority: null,
  dueDate: null,
  categoryId: null,
  calendarDate: null,
}

function makeStore(overrides: Partial<AppStore> = {}): AppStore {
  return {
    todos: [],
    categories: [
      { id: 'uncategorized', name: 'Uncategorized', isSystem: true },
      { id: 'work', name: 'Work', isSystem: false },
      { id: 'personal', name: 'Personal', isSystem: false },
    ],
    filterState: DEFAULT_FILTER,
    filteredTodos: [],
    addTodo: vi.fn(),
    editTodo: vi.fn(),
    deleteTodo: vi.fn(),
    toggleTodo: vi.fn(),
    addCategory: vi.fn(),
    renameCategory: vi.fn(),
    deleteCategory: vi.fn(),
    updateFilter: vi.fn(),
    clearFilters: vi.fn(),
    ...overrides,
  }
}

let mockStore: AppStore

beforeEach(() => {
  mockStore = makeStore()
  vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
  localStorage.clear()
})

// ─────────────────────────────────────────────────────────────────────────────
// Category list
// ─────────────────────────────────────────────────────────────────────────────

describe('LeftPane — category list', () => {
  it('renders all categories from the store', () => {
    render(<LeftPane />)
    expect(screen.getByText('Uncategorized')).toBeInTheDocument()
    expect(screen.getByText('Work')).toBeInTheDocument()
    expect(screen.getByText('Personal')).toBeInTheDocument()
  })

  it('renders Uncategorized as the first item', () => {
    render(<LeftPane />)
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Uncategorized')
  })

  it('does not show rename button for Uncategorized', () => {
    render(<LeftPane />)
    const uncategorizedItem = screen.getByTestId('category-item-uncategorized')
    expect(within(uncategorizedItem).queryByRole('button', { name: /rename/i })).not.toBeInTheDocument()
  })

  it('does not show delete button for Uncategorized', () => {
    render(<LeftPane />)
    const uncategorizedItem = screen.getByTestId('category-item-uncategorized')
    expect(within(uncategorizedItem).queryByRole('button', { name: /delete/i })).not.toBeInTheDocument()
  })

  it('shows rename and delete buttons for user categories', () => {
    render(<LeftPane />)
    const workItem = screen.getByTestId('category-item-work')
    expect(within(workItem).getByRole('button', { name: /rename/i })).toBeInTheDocument()
    expect(within(workItem).getByRole('button', { name: /delete/i })).toBeInTheDocument()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Inline rename
// ─────────────────────────────────────────────────────────────────────────────

describe('LeftPane — inline rename', () => {
  it('clicking rename replaces category name with an input', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const renameBtn = within(screen.getByTestId('category-item-work')).getByRole('button', { name: /rename/i })
    await user.click(renameBtn)
    const input = within(screen.getByTestId('category-item-work')).getByRole('textbox')
    expect(input).toBeInTheDocument()
    expect((input as HTMLInputElement).value).toBe('Work')
  })

  it('pressing Enter commits the rename and calls renameCategory', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const renameBtn = within(screen.getByTestId('category-item-work')).getByRole('button', { name: /rename/i })
    await user.click(renameBtn)
    const input = within(screen.getByTestId('category-item-work')).getByRole('textbox')
    await user.clear(input)
    await user.type(input, 'Professional')
    await user.keyboard('{Enter}')
    expect(mockStore.renameCategory).toHaveBeenCalledWith('work', 'Professional')
  })

  it('pressing Escape cancels the rename without calling renameCategory', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const renameBtn = within(screen.getByTestId('category-item-work')).getByRole('button', { name: /rename/i })
    await user.click(renameBtn)
    const input = within(screen.getByTestId('category-item-work')).getByRole('textbox')
    await user.keyboard('{Escape}')
    expect(mockStore.renameCategory).not.toHaveBeenCalled()
    // Input is gone, original name visible
    expect(screen.getByTestId('category-item-work')).toHaveTextContent('Work')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Add category + duplicate toast
// ─────────────────────────────────────────────────────────────────────────────

describe('LeftPane — add category', () => {
  it('renders Add Category button', () => {
    render(<LeftPane />)
    expect(screen.getByRole('button', { name: /add category/i })).toBeInTheDocument()
  })

  it('clicking Add Category shows an input', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    await user.click(screen.getByRole('button', { name: /add category/i }))
    expect(screen.getByPlaceholderText(/category name/i)).toBeInTheDocument()
  })

  it('submitting valid name calls addCategory', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    await user.click(screen.getByRole('button', { name: /add category/i }))
    const input = screen.getByPlaceholderText(/category name/i)
    await user.type(input, 'Errands')
    await user.keyboard('{Enter}')
    expect(mockStore.addCategory).toHaveBeenCalledWith('Errands')
  })

  it('shows toast when addCategory throws a duplicate error', async () => {
    const user = userEvent.setup()
    mockStore.addCategory = vi.fn().mockImplementation(() => {
      throw new Error("A category named 'Work' already exists")
    })
    render(<LeftPane />)
    await user.click(screen.getByRole('button', { name: /add category/i }))
    const input = screen.getByPlaceholderText(/category name/i)
    await user.type(input, 'Work')
    await user.keyboard('{Enter}')
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/already exists/i)
    })
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Delete category
// ─────────────────────────────────────────────────────────────────────────────

describe('LeftPane — delete category', () => {
  it('clicking delete opens a confirmation dialog', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const deleteBtn = within(screen.getByTestId('category-item-work')).getByRole('button', { name: /delete/i })
    await user.click(deleteBtn)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('confirming deletion calls deleteCategory', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const deleteBtn = within(screen.getByTestId('category-item-work')).getByRole('button', { name: /delete/i })
    await user.click(deleteBtn)
    const confirmBtn = within(screen.getByRole('dialog')).getByRole('button', { name: /confirm|delete/i })
    await user.click(confirmBtn)
    expect(mockStore.deleteCategory).toHaveBeenCalledWith('work')
  })

  it('cancelling deletion does not call deleteCategory', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const deleteBtn = within(screen.getByTestId('category-item-work')).getByRole('button', { name: /delete/i })
    await user.click(deleteBtn)
    const cancelBtn = within(screen.getByRole('dialog')).getByRole('button', { name: /cancel/i })
    await user.click(cancelBtn)
    expect(mockStore.deleteCategory).not.toHaveBeenCalled()
  })

  it('dialog shows migration copy when category has todos', async () => {
    const user = userEvent.setup()
    mockStore = makeStore({
      todos: [
        {
          id: 't1',
          title: 'Task 1',
          description: '',
          status: TodoStatus.Active,
          priority: Priority.None,
          categoryId: 'work',
          dueDate: null,
          createdAt: new Date().toISOString(),
        },
        {
          id: 't2',
          title: 'Task 2',
          description: '',
          status: TodoStatus.Active,
          priority: Priority.None,
          categoryId: 'work',
          dueDate: null,
          createdAt: new Date().toISOString(),
        },
      ],
    })
    vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
    render(<LeftPane />)
    const deleteBtn = within(screen.getByTestId('category-item-work')).getByRole('button', { name: /delete/i })
    await user.click(deleteBtn)
    expect(screen.getByRole('dialog')).toHaveTextContent(/2 todo/i)
    expect(screen.getByRole('dialog')).toHaveTextContent(/uncategorized/i)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Filter panel
// ─────────────────────────────────────────────────────────────────────────────

describe('LeftPane — filter panel', () => {
  it('renders status filter radio group', () => {
    render(<LeftPane />)
    expect(screen.getByRole('radio', { name: /all/i })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /active/i })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /completed/i })).toBeInTheDocument()
  })

  it('renders priority filter select', () => {
    render(<LeftPane />)
    // Native select or combobox
    const prioritySelect = screen.getByRole('combobox', { name: /priority/i })
    expect(prioritySelect).toBeInTheDocument()
  })

  it('renders due date filter select', () => {
    render(<LeftPane />)
    const dueDateSelect = screen.getByRole('combobox', { name: /due date/i })
    expect(dueDateSelect).toBeInTheDocument()
  })

  it('changing status radio calls updateFilter', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const activeRadio = screen.getByRole('radio', { name: /active/i })
    await user.click(activeRadio)
    expect(mockStore.updateFilter).toHaveBeenCalledWith(expect.objectContaining({ status: 'active' }))
  })

  it('changing priority select calls updateFilter', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    const prioritySelect = screen.getByRole('combobox', { name: /priority/i })
    await user.selectOptions(prioritySelect, 'high')
    expect(mockStore.updateFilter).toHaveBeenCalledWith(expect.objectContaining({ priority: 'high' }))
  })

  it('renders Clear Filters button', () => {
    render(<LeftPane />)
    expect(screen.getByRole('button', { name: /clear filters/i })).toBeInTheDocument()
  })

  it('clicking Clear Filters calls clearFilters', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    await user.click(screen.getByRole('button', { name: /clear filters/i }))
    expect(mockStore.clearFilters).toHaveBeenCalled()
  })

  it('clicking a category item calls updateFilter with that categoryId', async () => {
    const user = userEvent.setup()
    render(<LeftPane />)
    // Click the category text/label (not rename/delete button)
    const workItem = screen.getByTestId('category-item-work')
    const categoryLabel = within(workItem).getByTestId('category-label-work')
    await user.click(categoryLabel)
    expect(mockStore.updateFilter).toHaveBeenCalledWith(expect.objectContaining({ categoryId: 'work' }))
  })
})
