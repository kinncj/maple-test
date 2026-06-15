// useAppStore — single state hook for the TODO application.
// Hydrates from localStorage on mount via repository classes.
// Persists todos, categories, and filterState to localStorage on every change.
// No cross-domain imports — only domain/ and domain types.

import { useState, useEffect, useCallback } from 'react'
import { CategoryRepository } from '../domain/CategoryRepository'
import { TodoRepository } from '../domain/TodoRepository'
import { applyFilters } from '../domain/filterEngine'
import { TodoStatus, Priority } from '../domain/types'
import type { Todo, Category, FilterState } from '../domain/types'

// ─── Repositories (module-level singletons) ───────────────────────────────────
// Repositories are stateless readers/writers to localStorage.
// They do not hold state — the hook holds state.
const categoryRepo = new CategoryRepository()
const todoRepo = new TodoRepository()

// ─── FilterState persistence ─────────────────────────────────────────────────
const FILTER_STATE_KEY = 'todo-app:filterState'

const DEFAULT_FILTER_STATE: FilterState = {
  status: 'all',
  priority: null,
  dueDate: null,
  categoryId: null,
  calendarDate: null,
}

function loadFilterState(): FilterState {
  try {
    const raw = localStorage.getItem(FILTER_STATE_KEY)
    if (!raw) return DEFAULT_FILTER_STATE
    return { ...DEFAULT_FILTER_STATE, ...JSON.parse(raw) } as FilterState
  } catch {
    return DEFAULT_FILTER_STATE
  }
}

function saveFilterState(state: FilterState): void {
  localStorage.setItem(FILTER_STATE_KEY, JSON.stringify(state))
}

// ─── Exported add-todo input type ────────────────────────────────────────────

export type AddTodoInput = {
  title: string
  description?: string
  categoryId?: string | null
  priority?: Priority
  dueDate?: string | null
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export interface AppStore {
  todos: Todo[]
  categories: Category[]
  filterState: FilterState
  filteredTodos: Todo[]

  // Todo actions
  addTodo: (input: AddTodoInput) => void
  editTodo: (id: string, changes: Partial<Omit<Todo, 'id' | 'createdAt'>>) => void
  deleteTodo: (id: string) => void
  toggleTodo: (id: string) => void

  // Category actions
  addCategory: (name: string) => void
  renameCategory: (id: string, newName: string) => void
  deleteCategory: (id: string) => void

  // Filter actions
  updateFilter: (partial: Partial<FilterState>) => void
  clearFilters: () => void
}

export function useAppStore(): AppStore {
  const [todos, setTodos] = useState<Todo[]>(() => todoRepo.getAll())
  const [categories, setCategories] = useState<Category[]>(() => categoryRepo.getAll())
  const [filterState, setFilterState] = useState<FilterState>(() => loadFilterState())

  // Persist filterState to localStorage on every change (WARN-2 fix)
  useEffect(() => {
    saveFilterState(filterState)
  }, [filterState])

  // ── Derived state ───────────────────────────────────────────────────────────
  const filteredTodos = applyFilters(todos, filterState)

  // ── Todo actions ────────────────────────────────────────────────────────────

  const addTodo = useCallback((input: AddTodoInput): void => {
    const todo = todoRepo.add(input)
    setTodos(prev => [...prev, todo])
  }, [])

  const editTodo = useCallback((id: string, changes: Partial<Omit<Todo, 'id' | 'createdAt'>>): void => {
    todoRepo.update(id, changes)
    setTodos(todoRepo.getAll())
  }, [])

  const deleteTodo = useCallback((id: string): void => {
    todoRepo.delete(id)
    setTodos(prev => prev.filter(t => t.id !== id))
  }, [])

  const toggleTodo = useCallback((id: string): void => {
    const todo = todoRepo.getById(id)
    if (!todo) return
    const nextStatus = todo.status === TodoStatus.Active ? TodoStatus.Completed : TodoStatus.Active
    todoRepo.update(id, { status: nextStatus })
    setTodos(todoRepo.getAll())
  }, [])

  // ── Category actions ────────────────────────────────────────────────────────

  const addCategory = useCallback((name: string): void => {
    categoryRepo.add(name) // throws on duplicate — caller handles toast
    setCategories(categoryRepo.getAll())
  }, [])

  const renameCategory = useCallback((id: string, newName: string): void => {
    categoryRepo.rename(id, newName)
    setCategories(categoryRepo.getAll())
  }, [])

  const deleteCategory = useCallback((id: string): void => {
    // Reassign todos to null (Uncategorized) before removing the category
    todoRepo.reassignCategory(id, null)
    categoryRepo.delete(id)
    setTodos(todoRepo.getAll())
    setCategories(categoryRepo.getAll())
  }, [])

  // ── Filter actions ──────────────────────────────────────────────────────────

  const updateFilter = useCallback((partial: Partial<FilterState>): void => {
    setFilterState(prev => ({ ...prev, ...partial }))
  }, [])

  const clearFilters = useCallback((): void => {
    setFilterState(DEFAULT_FILTER_STATE)
  }, [])

  return {
    todos,
    categories,
    filterState,
    filteredTodos,
    addTodo,
    editTodo,
    deleteTodo,
    toggleTodo,
    addCategory,
    renameCategory,
    deleteCategory,
    updateFilter,
    clearFilters,
  }
}
