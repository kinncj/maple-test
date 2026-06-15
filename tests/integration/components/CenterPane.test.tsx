/**
 * CenterPane component integration tests
 * These tests are RED — component does not exist yet.
 *
 * Covers:
 *  - Todo list renders from store
 *  - Empty state message
 *  - Create todo modal opens / submits / validates required title
 *  - Edit modal prefills existing todo data
 *  - Delete dialog confirms / cancels
 *  - Filter empty state when filters active but no matching todos
 */

import React from 'react'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'

// The component under test — does not exist yet (RED)
import CenterPane from '@/components/CenterPane/CenterPane'

import * as storeModule from '@/hooks/useAppStore'
import type { AppStore } from '@/hooks/useAppStore'
import { Priority, TodoStatus } from '@/domain/types'
import type { Todo, Category } from '@/domain/types'

const DEFAULT_FILTER = {
  status: 'all' as const,
  priority: null,
  dueDate: null,
  categoryId: null,
  calendarDate: null,
}

const CATEGORIES: Category[] = [
  { id: 'uncategorized', name: 'Uncategorized', isSystem: true },
  { id: 'work', name: 'Work', isSystem: false },
]

const SAMPLE_TODOS: Todo[] = [
  {
    id: 'todo-1',
    title: 'Buy oat milk',
    description: '',
    status: TodoStatus.Active,
    priority: Priority.Low,
    categoryId: 'uncategorized',
    dueDate: null,
    createdAt: '2026-06-01T10:00:00.000Z',
  },
  {
    id: 'todo-2',
    title: 'Prepare Q3 report',
    description: 'Include sales figures',
    status: TodoStatus.Active,
    priority: Priority.High,
    categoryId: 'work',
    dueDate: '2026-07-01',
    createdAt: '2026-06-02T10:00:00.000Z',
  },
]

function makeStore(overrides: Partial<AppStore> = {}): AppStore {
  return {
    todos: SAMPLE_TODOS,
    categories: CATEGORIES,
    filterState: DEFAULT_FILTER,
    filteredTodos: SAMPLE_TODOS,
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
// Todo list rendering
// ─────────────────────────────────────────────────────────────────────────────

describe('CenterPane — todo list', () => {
  it('renders all todos from filteredTodos', () => {
    render(<CenterPane />)
    expect(screen.getByText('Buy oat milk')).toBeInTheDocument()
    expect(screen.getByText('Prepare Q3 report')).toBeInTheDocument()
  })

  it('shows due date on todos that have one', () => {
    render(<CenterPane />)
    // The due date Jul 1, 2026 should appear somewhere near the todo
    expect(screen.getByText(/jul 1, 2026/i)).toBeInTheDocument()
  })

  it('shows priority badge for high priority todos', () => {
    render(<CenterPane />)
    expect(screen.getByText(/high/i)).toBeInTheDocument()
  })

  it('completed todos render with strikethrough style or completed indicator', () => {
    const completedTodo: Todo = {
      ...SAMPLE_TODOS[0],
      id: 'todo-done',
      title: 'Done task',
      status: TodoStatus.Completed,
    }
    mockStore = makeStore({ filteredTodos: [completedTodo], todos: [completedTodo] })
    vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
    render(<CenterPane />)
    const card = screen.getByTestId('todo-card-todo-done')
    expect(card).toBeInTheDocument()
    // Completed indicator — checkbox checked or data attribute
    const checkbox = within(card).getByRole('checkbox')
    expect(checkbox).toBeChecked()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Empty states
// ─────────────────────────────────────────────────────────────────────────────

describe('CenterPane — empty states', () => {
  it('shows "No todos yet" message when filteredTodos is empty and no filters active', () => {
    mockStore = makeStore({ todos: [], filteredTodos: [] })
    vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
    render(<CenterPane />)
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument()
    expect(screen.getByText(/create one to get started/i)).toBeInTheDocument()
  })

  it('shows filter empty state when filters are active but no todos match', () => {
    mockStore = makeStore({
      filteredTodos: [],
      filterState: { ...DEFAULT_FILTER, status: 'completed' },
    })
    vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
    render(<CenterPane />)
    expect(screen.getByText(/no todos match/i)).toBeInTheDocument()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// New Todo modal — create
// ─────────────────────────────────────────────────────────────────────────────

describe('CenterPane — create todo modal', () => {
  it('renders New Todo button', () => {
    render(<CenterPane />)
    expect(screen.getByRole('button', { name: /new todo/i })).toBeInTheDocument()
  })

  it('clicking New Todo opens the modal', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    await user.click(screen.getByRole('button', { name: /new todo/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
  })

  it('submitting with a title calls addTodo and closes modal', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    await user.click(screen.getByRole('button', { name: /new todo/i }))
    await user.type(screen.getByLabelText(/title/i), 'New task')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /save/i }))
    await waitFor(() => {
      expect(mockStore.addTodo).toHaveBeenCalledWith(expect.objectContaining({ title: 'New task' }))
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('submitting with empty title shows inline validation error', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    await user.click(screen.getByRole('button', { name: /new todo/i }))
    // Leave title blank
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /save/i }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/title.*required/i)
    expect(mockStore.addTodo).not.toHaveBeenCalled()
  })

  it('title input has aria-describedby pointing to error element', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    await user.click(screen.getByRole('button', { name: /new todo/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /save/i }))
    const titleInput = screen.getByLabelText(/title/i)
    const describedBy = titleInput.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    const errorEl = document.getElementById(describedBy!)
    expect(errorEl).toHaveTextContent(/title.*required/i)
  })

  it('Cancel button closes modal without calling addTodo', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    await user.click(screen.getByRole('button', { name: /new todo/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /cancel/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(mockStore.addTodo).not.toHaveBeenCalled()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Edit todo modal
// ─────────────────────────────────────────────────────────────────────────────

describe('CenterPane — edit todo modal', () => {
  it('clicking edit on a todo opens modal prefilled with existing data', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    const todoCard = screen.getByTestId('todo-card-todo-2')
    const editBtn = within(todoCard).getByRole('button', { name: /edit/i })
    await user.click(editBtn)
    const modal = screen.getByRole('dialog')
    expect((screen.getByLabelText(/title/i) as HTMLInputElement).value).toBe('Prepare Q3 report')
  })

  it('saving edit calls editTodo with updated fields', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    const todoCard = screen.getByTestId('todo-card-todo-1')
    const editBtn = within(todoCard).getByRole('button', { name: /edit/i })
    await user.click(editBtn)
    const titleInput = screen.getByLabelText(/title/i)
    await user.clear(titleInput)
    await user.type(titleInput, 'Buy almond milk')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /save/i }))
    await waitFor(() => {
      expect(mockStore.editTodo).toHaveBeenCalledWith('todo-1', expect.objectContaining({ title: 'Buy almond milk' }))
    })
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Delete todo dialog
// ─────────────────────────────────────────────────────────────────────────────

describe('CenterPane — delete todo', () => {
  it('clicking delete opens a confirmation dialog', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    const todoCard = screen.getByTestId('todo-card-todo-1')
    const deleteBtn = within(todoCard).getByRole('button', { name: /delete/i })
    await user.click(deleteBtn)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('confirming deletion calls deleteTodo', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    const todoCard = screen.getByTestId('todo-card-todo-1')
    await user.click(within(todoCard).getByRole('button', { name: /delete/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /confirm|delete/i }))
    expect(mockStore.deleteTodo).toHaveBeenCalledWith('todo-1')
  })

  it('cancelling deletion does not call deleteTodo', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    const todoCard = screen.getByTestId('todo-card-todo-1')
    await user.click(within(todoCard).getByRole('button', { name: /delete/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /cancel/i }))
    expect(mockStore.deleteTodo).not.toHaveBeenCalled()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Toggle todo
// ─────────────────────────────────────────────────────────────────────────────

describe('CenterPane — toggle todo', () => {
  it('clicking the checkbox calls toggleTodo', async () => {
    const user = userEvent.setup()
    render(<CenterPane />)
    const todoCard = screen.getByTestId('todo-card-todo-1')
    const checkbox = within(todoCard).getByRole('checkbox')
    await user.click(checkbox)
    expect(mockStore.toggleTodo).toHaveBeenCalledWith('todo-1')
  })
})
