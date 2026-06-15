// CategoryRepository — localStorage CRUD for categories.
// No React imports. Pure domain logic.
// getAll() calls ensureSystemCategories() from seedData.ts on every invocation.

import type { Category } from './types'
import { ensureSystemCategories } from './seedData'

const STORAGE_KEY = 'todo-app:categories'

function generateId(): string {
  return 'cat-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
}

export class CategoryRepository {
  private read(): Category[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return []
      return JSON.parse(raw) as Category[]
    } catch {
      return []
    }
  }

  private write(categories: Category[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories))
  }

  /**
   * Returns all categories, guaranteeing Uncategorized is always present.
   * Seeds on first call via ensureSystemCategories (WARN-1 fix).
   */
  getAll(): Category[] {
    const raw = this.read()
    const seeded = ensureSystemCategories(raw)
    // Persist if seed added anything
    if (seeded.length !== raw.length) {
      this.write(seeded)
    }
    return seeded
  }

  getById(id: string): Category | undefined {
    return this.getAll().find(c => c.id === id)
  }

  add(name: string): Category {
    const all = this.getAll()
    const duplicate = all.find(c => c.name === name)
    if (duplicate) {
      throw new Error(`A category named '${name}' already exists`)
    }
    const category: Category = {
      id: generateId(),
      name,
      isSystem: false,
    }
    this.write([...all, category])
    return category
  }

  rename(id: string, newName: string): void {
    const all = this.getAll()
    const target = all.find(c => c.id === id)
    if (!target) throw new Error(`Category not found: ${id}`)
    if (target.isSystem) throw new Error(`Cannot rename system category '${target.name}'`)
    const duplicate = all.find(c => c.name === newName && c.id !== id)
    if (duplicate) throw new Error(`A category named '${newName}' already exists`)
    this.write(all.map(c => c.id === id ? { ...c, name: newName } : c))
  }

  delete(id: string): void {
    const all = this.getAll()
    const target = all.find(c => c.id === id)
    if (!target) throw new Error(`Category not found: ${id}`)
    if (target.isSystem) throw new Error(`Cannot delete system category '${target.name}'`)
    this.write(all.filter(c => c.id !== id))
  }
}
