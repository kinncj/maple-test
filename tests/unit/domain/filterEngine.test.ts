import { describe, it, expect } from 'vitest'
import { applyFilters } from '../../../app/src/domain/filterEngine'
import { Priority, TodoStatus } from '../../../app/src/domain/types'
import type { Todo, FilterState } from '../../../app/src/domain/types'

const EMPTY_FILTER: FilterState = {
  status: 'all',
  priority: null,
  dueDate: null,
  categoryId: null,
  calendarDate: null,
}

function makeTodo(overrides: Partial<Todo>): Todo {
  return {
    id: 'todo-' + Math.random().toString(36).slice(2),
    title: 'Test todo',
    description: '',
    status: TodoStatus.Active,
    priority: Priority.None,
    categoryId: null,
    dueDate: null,
    createdAt: '2026-06-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('applyFilters', () => {
  describe('no filters', () => {
    it('returns all todos when filter is empty', () => {
      const todos = [makeTodo({ title: 'A' }), makeTodo({ title: 'B' })]
      expect(applyFilters(todos, EMPTY_FILTER)).toHaveLength(2)
    })

    it('returns empty array when no todos', () => {
      expect(applyFilters([], EMPTY_FILTER)).toHaveLength(0)
    })
  })

  describe('status filter', () => {
    const active = makeTodo({ title: 'A', status: TodoStatus.Active })
    const completed = makeTodo({ title: 'B', status: TodoStatus.Completed })
    const todos = [active, completed]

    it('returns only active todos when status=active', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, status: 'active' })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('A')
    })

    it('returns only completed todos when status=completed', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, status: 'completed' })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('B')
    })

    it('returns all todos when status=all', () => {
      expect(applyFilters(todos, { ...EMPTY_FILTER, status: 'all' })).toHaveLength(2)
    })
  })

  describe('priority filter', () => {
    const high = makeTodo({ title: 'High', priority: Priority.High })
    const medium = makeTodo({ title: 'Medium', priority: Priority.Medium })
    const low = makeTodo({ title: 'Low', priority: Priority.Low })
    const todos = [high, medium, low]

    it('returns only high priority todos', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, priority: Priority.High })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('High')
    })

    it('returns only medium priority todos', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, priority: Priority.Medium })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Medium')
    })

    it('returns all todos when priority is null (no filter)', () => {
      expect(applyFilters(todos, { ...EMPTY_FILTER, priority: null })).toHaveLength(3)
    })
  })

  describe('dueDate filter', () => {
    const past = makeTodo({ title: 'Past', dueDate: '2026-06-01' })
    const today = makeTodo({ title: 'Today', dueDate: '2026-06-15' })
    const future = makeTodo({ title: 'Future', dueDate: '2026-07-01' })
    const noDue = makeTodo({ title: 'NoDue', dueDate: null })
    const todos = [past, today, future, noDue]

    it('returns overdue todos (before today)', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, dueDate: 'overdue' }, '2026-06-15')
      expect(result.map(t => t.title)).toEqual(['Past'])
    })

    it('returns todos due today', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, dueDate: 'today' }, '2026-06-15')
      expect(result.map(t => t.title)).toEqual(['Today'])
    })

    it('returns all todos when dueDate is null', () => {
      expect(applyFilters(todos, { ...EMPTY_FILTER, dueDate: null }, '2026-06-15')).toHaveLength(4)
    })
  })

  describe('categoryId filter', () => {
    const work = makeTodo({ title: 'Work task', categoryId: 'cat-work' })
    const personal = makeTodo({ title: 'Personal task', categoryId: 'cat-personal' })
    const uncat = makeTodo({ title: 'Uncat', categoryId: null })
    const todos = [work, personal, uncat]

    it('returns only todos in the specified category', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, categoryId: 'cat-work' })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Work task')
    })

    it('returns all todos when categoryId is null', () => {
      expect(applyFilters(todos, { ...EMPTY_FILTER, categoryId: null })).toHaveLength(3)
    })
  })

  describe('calendarDate filter', () => {
    const june20 = makeTodo({ title: 'June 20', dueDate: '2026-06-20' })
    const june15 = makeTodo({ title: 'June 15', dueDate: '2026-06-15' })
    const noDate = makeTodo({ title: 'No date', dueDate: null })
    const todos = [june20, june15, noDate]

    it('returns only todos due on the selected calendar date', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, calendarDate: '2026-06-20' })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('June 20')
    })

    it('returns empty when no todos match the calendar date', () => {
      const result = applyFilters(todos, { ...EMPTY_FILTER, calendarDate: '2026-06-22' })
      expect(result).toHaveLength(0)
    })

    it('returns all todos when calendarDate is null', () => {
      expect(applyFilters(todos, { ...EMPTY_FILTER, calendarDate: null })).toHaveLength(3)
    })
  })

  describe('combined filters (AND logic)', () => {
    const workActive = makeTodo({ title: 'Work Active', categoryId: 'cat-work', status: TodoStatus.Active })
    const workCompleted = makeTodo({ title: 'Work Done', categoryId: 'cat-work', status: TodoStatus.Completed })
    const personalActive = makeTodo({ title: 'Personal Active', categoryId: 'cat-personal', status: TodoStatus.Active })
    const todos = [workActive, workCompleted, personalActive]

    it('category + status filter uses AND logic', () => {
      const result = applyFilters(todos, {
        ...EMPTY_FILTER,
        categoryId: 'cat-work',
        status: 'active',
      })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Work Active')
    })

    it('calendarDate + category uses AND logic', () => {
      const june20Work = makeTodo({ title: 'June 20 Work', categoryId: 'cat-work', dueDate: '2026-06-20' })
      const june20Personal = makeTodo({ title: 'June 20 Personal', categoryId: 'cat-personal', dueDate: '2026-06-20' })
      const combined = [...todos, june20Work, june20Personal]
      const result = applyFilters(combined, {
        ...EMPTY_FILTER,
        categoryId: 'cat-work',
        calendarDate: '2026-06-20',
      })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('June 20 Work')
    })
  })

  describe('empty results', () => {
    it('returns empty array when no todos match combined filters', () => {
      const active = makeTodo({ status: TodoStatus.Active })
      const result = applyFilters([active], { ...EMPTY_FILTER, status: 'completed' })
      expect(result).toHaveLength(0)
    })
  })

  describe('clearFilters semantics', () => {
    it('empty filter returns all todos', () => {
      const todos = [
        makeTodo({ status: TodoStatus.Active, priority: Priority.High }),
        makeTodo({ status: TodoStatus.Completed, priority: Priority.Low }),
      ]
      expect(applyFilters(todos, EMPTY_FILTER)).toHaveLength(2)
    })
  })
})
