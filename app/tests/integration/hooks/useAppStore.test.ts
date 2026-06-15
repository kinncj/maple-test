import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAppStore } from '../../../src/hooks/useAppStore'
import { Priority, TodoStatus } from '../../../src/domain/types'

// Note: localStorage is mocked globally in vitest.setup.ts

describe('useAppStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('initial hydration', () => {
    it('starts with no todos', () => {
      const { result } = renderHook(() => useAppStore())
      expect(result.current.todos).toHaveLength(0)
    })

    it('starts with Uncategorized category seeded', () => {
      const { result } = renderHook(() => useAppStore())
      const uncategorized = result.current.categories.find(c => c.name === 'Uncategorized')
      expect(uncategorized).toBeDefined()
      expect(uncategorized!.isSystem).toBe(true)
    })

    it('starts with empty/default filter state', () => {
      const { result } = renderHook(() => useAppStore())
      expect(result.current.filterState.status).toBe('all')
      expect(result.current.filterState.priority).toBeNull()
      expect(result.current.filterState.categoryId).toBeNull()
      expect(result.current.filterState.calendarDate).toBeNull()
    })
  })

  describe('addTodo', () => {
    it('adds a todo and it appears in todos', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addTodo({ title: 'Buy milk' })
      })
      expect(result.current.todos).toHaveLength(1)
      expect(result.current.todos[0].title).toBe('Buy milk')
    })

    it('added todo appears in filteredTodos when no filter is active', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addTodo({ title: 'Buy milk' })
      })
      expect(result.current.filteredTodos).toHaveLength(1)
    })
  })

  describe('editTodo', () => {
    it('updates a todo title', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addTodo({ title: 'Buy milk' })
      })
      const id = result.current.todos[0].id
      act(() => {
        result.current.editTodo(id, { title: 'Buy oat milk' })
      })
      expect(result.current.todos[0].title).toBe('Buy oat milk')
    })
  })

  describe('deleteTodo', () => {
    it('removes a todo', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addTodo({ title: 'Delete me' })
      })
      const id = result.current.todos[0].id
      act(() => {
        result.current.deleteTodo(id)
      })
      expect(result.current.todos).toHaveLength(0)
    })
  })

  describe('toggleTodo', () => {
    it('marks active todo as completed', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addTodo({ title: 'Toggle me' })
      })
      const id = result.current.todos[0].id
      act(() => {
        result.current.toggleTodo(id)
      })
      expect(result.current.todos[0].status).toBe(TodoStatus.Completed)
    })

    it('marks completed todo back to active', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addTodo({ title: 'Toggle me' })
      })
      const id = result.current.todos[0].id
      act(() => { result.current.toggleTodo(id) })
      act(() => { result.current.toggleTodo(id) })
      expect(result.current.todos[0].status).toBe(TodoStatus.Active)
    })
  })

  describe('addCategory', () => {
    it('adds a new category', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addCategory('Work')
      })
      expect(result.current.categories.find(c => c.name === 'Work')).toBeDefined()
    })

    it('throws on duplicate category name', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addCategory('Work')
      })
      expect(() => {
        act(() => {
          result.current.addCategory('Work')
        })
      }).toThrow()
    })
  })

  describe('renameCategory', () => {
    it('renames a category', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => { result.current.addCategory('Work') })
      const cat = result.current.categories.find(c => c.name === 'Work')!
      act(() => { result.current.renameCategory(cat.id, 'Professional') })
      expect(result.current.categories.find(c => c.name === 'Professional')).toBeDefined()
      expect(result.current.categories.find(c => c.name === 'Work')).toBeUndefined()
    })
  })

  describe('deleteCategory', () => {
    it('removes a category with no todos', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => { result.current.addCategory('Errands') })
      const cat = result.current.categories.find(c => c.name === 'Errands')!
      act(() => { result.current.deleteCategory(cat.id) })
      expect(result.current.categories.find(c => c.name === 'Errands')).toBeUndefined()
    })

    it('moves todos to Uncategorized (null categoryId) when category is deleted', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => { result.current.addCategory('Home') })
      const cat = result.current.categories.find(c => c.name === 'Home')!
      act(() => { result.current.addTodo({ title: 'Task A', categoryId: cat.id }) })
      act(() => { result.current.deleteCategory(cat.id) })
      expect(result.current.todos[0].categoryId).toBeNull()
    })
  })

  describe('updateFilter', () => {
    it('updates status filter', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => { result.current.updateFilter({ status: 'active' }) })
      expect(result.current.filterState.status).toBe('active')
    })

    it('filteredTodos respects active status filter', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.addTodo({ title: 'Active' })
        result.current.addTodo({ title: 'Done' })
      })
      const doneId = result.current.todos[1].id
      act(() => { result.current.toggleTodo(doneId) })
      act(() => { result.current.updateFilter({ status: 'active' }) })
      expect(result.current.filteredTodos).toHaveLength(1)
      expect(result.current.filteredTodos[0].title).toBe('Active')
    })
  })

  describe('clearFilters', () => {
    it('resets all filters to defaults', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => {
        result.current.updateFilter({ status: 'active', priority: Priority.High, calendarDate: '2026-06-20' })
      })
      act(() => { result.current.clearFilters() })
      expect(result.current.filterState.status).toBe('all')
      expect(result.current.filterState.priority).toBeNull()
      expect(result.current.filterState.calendarDate).toBeNull()
      expect(result.current.filterState.categoryId).toBeNull()
    })
  })

  describe('calendarDate filter', () => {
    it('sets calendarDate filter', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => { result.current.updateFilter({ calendarDate: '2026-06-20' }) })
      expect(result.current.filterState.calendarDate).toBe('2026-06-20')
    })

    it('clearFilters clears calendarDate too', () => {
      const { result } = renderHook(() => useAppStore())
      act(() => { result.current.updateFilter({ calendarDate: '2026-06-20' }) })
      act(() => { result.current.clearFilters() })
      expect(result.current.filterState.calendarDate).toBeNull()
    })
  })

  // ─── WARN-2 fix: reload-simulation assertion ─────────────────────────────────
  // Simulates a page reload by clearing the hook state (unmount + remount)
  // and verifying FilterState is restored from localStorage.
  describe('FilterState persistence across reload (WARN-2)', () => {
    it('persists category + priority filter across remount', () => {
      const { result, unmount } = renderHook(() => useAppStore())

      // Add a category to filter by
      act(() => { result.current.addCategory('Work') })
      const cat = result.current.categories.find(c => c.name === 'Work')!

      // Set filters
      act(() => {
        result.current.updateFilter({
          categoryId: cat.id,
          priority: Priority.High,
        })
      })

      expect(result.current.filterState.categoryId).toBe(cat.id)
      expect(result.current.filterState.priority).toBe(Priority.High)

      // Simulate page reload: unmount (cleanup) then remount fresh hook
      unmount()

      const { result: result2 } = renderHook(() => useAppStore())

      // FilterState must be restored from localStorage
      expect(result2.current.filterState.categoryId).toBe(cat.id)
      expect(result2.current.filterState.priority).toBe(Priority.High)
    })

    it('persists status filter across remount', () => {
      const { result, unmount } = renderHook(() => useAppStore())
      act(() => { result.current.updateFilter({ status: 'completed' }) })
      unmount()
      const { result: result2 } = renderHook(() => useAppStore())
      expect(result2.current.filterState.status).toBe('completed')
    })

    it('clearFilters removes persisted filter on next mount', () => {
      const { result, unmount } = renderHook(() => useAppStore())
      act(() => { result.current.updateFilter({ status: 'active' }) })
      act(() => { result.current.clearFilters() })
      unmount()
      const { result: result2 } = renderHook(() => useAppStore())
      expect(result2.current.filterState.status).toBe('all')
    })
  })
})
