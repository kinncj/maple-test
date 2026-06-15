// filterEngine — pure filter/sort functions for todos.
// No React imports. No side effects. All functions are deterministic given their inputs.

import type { Todo, FilterState } from './types'

/**
 * Applies all active filters from FilterState to a list of todos.
 * All non-null/non-default filters are combined with AND logic.
 *
 * @param todos       - Full unfiltered todo list
 * @param filter      - Active filter state
 * @param todayDate   - ISO date string (YYYY-MM-DD) for "overdue" and "today" calculations.
 *                      Defaults to today's real date. Pass explicitly in tests.
 */
export function applyFilters(
  todos: Todo[],
  filter: FilterState,
  todayDate?: string,
): Todo[] {
  const today = todayDate ?? new Date().toISOString().slice(0, 10)

  return todos.filter(todo => {
    // Status filter
    if (filter.status === 'active' && todo.status !== 'active') return false
    if (filter.status === 'completed' && todo.status !== 'completed') return false

    // Priority filter
    if (filter.priority !== null && todo.priority !== filter.priority) return false

    // Category filter
    if (filter.categoryId !== null && todo.categoryId !== filter.categoryId) return false

    // Calendar date filter (exact match on dueDate)
    if (filter.calendarDate !== null) {
      if (todo.dueDate !== filter.calendarDate) return false
    }

    // Due date filter (overdue / today) — only applies when calendarDate is not set
    if (filter.dueDate !== null && filter.calendarDate === null) {
      if (filter.dueDate === 'overdue') {
        if (!todo.dueDate || todo.dueDate >= today) return false
      }
      if (filter.dueDate === 'today') {
        if (!todo.dueDate || todo.dueDate !== today) return false
      }
    }

    return true
  })
}
