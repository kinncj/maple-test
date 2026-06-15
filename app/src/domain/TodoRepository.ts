// TodoRepository — localStorage CRUD for todos.
// No React imports. Pure domain logic.

import type { Todo } from './types'
import { Priority, TodoStatus } from './types'

const STORAGE_KEY = 'todo-app:todos'

function generateId(): string {
  return 'todo-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
}

type AddTodoInput = {
  title: string
  description?: string
  categoryId?: string | null
  priority?: Priority
  dueDate?: string | null
}

type UpdateTodoInput = Partial<Omit<Todo, 'id' | 'createdAt'>>

export class TodoRepository {
  private read(): Todo[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return []
      return JSON.parse(raw) as Todo[]
    } catch {
      return []
    }
  }

  private write(todos: Todo[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }

  getAll(): Todo[] {
    return this.read()
  }

  getById(id: string): Todo | undefined {
    return this.read().find(t => t.id === id)
  }

  add(input: AddTodoInput): Todo {
    const todos = this.read()
    const todo: Todo = {
      id: generateId(),
      title: input.title,
      description: input.description ?? '',
      status: TodoStatus.Active,
      priority: input.priority ?? Priority.None,
      categoryId: input.categoryId ?? null,
      dueDate: input.dueDate ?? null,
      createdAt: new Date().toISOString(),
    }
    this.write([...todos, todo])
    return todo
  }

  update(id: string, changes: UpdateTodoInput): void {
    const todos = this.read()
    this.write(todos.map(t => t.id === id ? { ...t, ...changes } : t))
  }

  delete(id: string): void {
    this.write(this.read().filter(t => t.id !== id))
  }

  /**
   * Reassigns all todos from a given categoryId to a new categoryId (or null).
   * Used when a category is deleted — moves its todos to Uncategorized (null).
   */
  reassignCategory(fromCategoryId: string, toCategoryId: string | null): void {
    const todos = this.read()
    this.write(todos.map(t =>
      t.categoryId === fromCategoryId ? { ...t, categoryId: toCategoryId } : t
    ))
  }
}
