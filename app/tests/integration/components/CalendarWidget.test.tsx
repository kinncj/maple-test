/**
 * CalendarWidget component integration tests
 * These tests are RED — component does not exist yet.
 *
 * Covers:
 *  - Renders current month grid (7 columns Su–Sa, day cells)
 *  - Dot markers on dates that have todos with a dueDate
 *  - Clicking a date sets calendarDate filter
 *  - Clicking the already-selected date deselects (clears calendarDate)
 *  - Prev / next month navigation
 *  - Navigating away from current month clears calendarDate filter
 */

import React from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'

// The component under test — does not exist yet (RED)
import CalendarWidget from '@/components/RightPane/CalendarWidget'

import * as storeModule from '@/hooks/useAppStore'
import type { AppStore } from '@/hooks/useAppStore'
import { Priority, TodoStatus } from '@/domain/types'
import type { Todo } from '@/domain/types'

// Tests run with currentDate = 2026-06-15 (per env)
// We pin the calendar to render June 2026 initially.

const DEFAULT_FILTER = {
  status: 'all' as const,
  priority: null,
  dueDate: null,
  categoryId: null,
  calendarDate: null,
}

const TODO_WITH_DUE: Todo = {
  id: 'todo-due',
  title: 'Due task',
  description: '',
  status: TodoStatus.Active,
  priority: Priority.High,
  categoryId: 'work',
  dueDate: '2026-06-20',
  createdAt: '2026-06-01T10:00:00.000Z',
}

function makeStore(overrides: Partial<AppStore> = {}): AppStore {
  return {
    todos: [TODO_WITH_DUE],
    categories: [{ id: 'uncategorized', name: 'Uncategorized', isSystem: true }],
    filterState: DEFAULT_FILTER,
    filteredTodos: [TODO_WITH_DUE],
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
// Grid rendering
// ─────────────────────────────────────────────────────────────────────────────

describe('CalendarWidget — grid', () => {
  it('renders a month label', () => {
    render(<CalendarWidget />)
    // June 2026
    expect(screen.getByText(/june 2026/i)).toBeInTheDocument()
  })

  it('renders 7 weekday header cells', () => {
    render(<CalendarWidget />)
    const headers = screen.getAllByRole('columnheader')
    expect(headers).toHaveLength(7)
  })

  it('renders day cells for all days in June (30 days)', () => {
    render(<CalendarWidget />)
    // Day cells are rendered as gridcell or button
    const cells = screen.getAllByRole('gridcell')
    // At least 30 cells for the month days (may include empty offset cells)
    const dayCells = cells.filter(c => {
      const n = Number(c.textContent?.trim().split('\n')[0])
      return n >= 1 && n <= 30
    })
    expect(dayCells.length).toBeGreaterThanOrEqual(30)
  })

  it('highlights today (June 15)', () => {
    render(<CalendarWidget />)
    const todayCell = screen.getByTestId('calendar-day-2026-06-15')
    expect(todayCell).toHaveAttribute('data-today', 'true')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Dot markers
// ─────────────────────────────────────────────────────────────────────────────

describe('CalendarWidget — dot markers', () => {
  it('renders a dot marker on June 20 (has a todo due)', () => {
    render(<CalendarWidget />)
    const cell = screen.getByTestId('calendar-day-2026-06-20')
    expect(within(cell).getByTestId('dot-marker')).toBeInTheDocument()
  })

  it('does not render a dot marker on June 15 (no todo due)', () => {
    render(<CalendarWidget />)
    const cell = screen.getByTestId('calendar-day-2026-06-15')
    expect(within(cell).queryByTestId('dot-marker')).not.toBeInTheDocument()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Date selection
// ─────────────────────────────────────────────────────────────────────────────

describe('CalendarWidget — date selection', () => {
  it('clicking a date calls updateFilter with calendarDate', async () => {
    const user = userEvent.setup()
    render(<CalendarWidget />)
    await user.click(screen.getByTestId('calendar-day-2026-06-20'))
    expect(mockStore.updateFilter).toHaveBeenCalledWith(
      expect.objectContaining({ calendarDate: '2026-06-20' })
    )
  })

  it('clicking the already-selected date clears calendarDate', async () => {
    const user = userEvent.setup()
    mockStore = makeStore({
      filterState: { ...DEFAULT_FILTER, calendarDate: '2026-06-20' },
    })
    vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
    render(<CalendarWidget />)
    await user.click(screen.getByTestId('calendar-day-2026-06-20'))
    expect(mockStore.updateFilter).toHaveBeenCalledWith(
      expect.objectContaining({ calendarDate: null })
    )
  })

  it('selected date cell has data-selected attribute', () => {
    mockStore = makeStore({
      filterState: { ...DEFAULT_FILTER, calendarDate: '2026-06-20' },
    })
    vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
    render(<CalendarWidget />)
    const cell = screen.getByTestId('calendar-day-2026-06-20')
    expect(cell).toHaveAttribute('data-selected', 'true')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Month navigation
// ─────────────────────────────────────────────────────────────────────────────

describe('CalendarWidget — navigation', () => {
  it('renders previous and next month buttons', () => {
    render(<CalendarWidget />)
    expect(screen.getByRole('button', { name: /previous month/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next month/i })).toBeInTheDocument()
  })

  it('clicking next month shows July 2026', async () => {
    const user = userEvent.setup()
    render(<CalendarWidget />)
    await user.click(screen.getByRole('button', { name: /next month/i }))
    expect(screen.getByText(/july 2026/i)).toBeInTheDocument()
  })

  it('clicking previous month shows May 2026', async () => {
    const user = userEvent.setup()
    render(<CalendarWidget />)
    await user.click(screen.getByRole('button', { name: /previous month/i }))
    expect(screen.getByText(/may 2026/i)).toBeInTheDocument()
  })

  it('navigating away from the month with a selected date clears calendarDate filter', async () => {
    const user = userEvent.setup()
    mockStore = makeStore({
      filterState: { ...DEFAULT_FILTER, calendarDate: '2026-06-20' },
    })
    vi.spyOn(storeModule, 'useAppStore').mockReturnValue(mockStore)
    render(<CalendarWidget />)
    await user.click(screen.getByRole('button', { name: /next month/i }))
    expect(mockStore.updateFilter).toHaveBeenCalledWith(
      expect.objectContaining({ calendarDate: null })
    )
  })
})
