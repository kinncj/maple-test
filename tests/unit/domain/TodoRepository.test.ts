// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { TodoRepository } from '../../../app/src/domain/TodoRepository'
import { Priority, TodoStatus } from '../../../app/src/domain/types'

describe('TodoRepository', () => {
  let repo: TodoRepository

  beforeEach(() => {
    localStorage.clear()
    repo = new TodoRepository()
  })

  describe('getAll', () => {
    it('returns empty array when localStorage is empty', () => {
      expect(repo.getAll()).toEqual([])
    })
  })

  describe('add', () => {
    it('adds a todo with required title only', () => {
      const todo = repo.add({ title: 'Buy milk' })
      expect(todo.id).toBeTruthy()
      expect(todo.title).toBe('Buy milk')
      expect(todo.status).toBe(TodoStatus.Active)
      expect(todo.priority).toBe(Priority.None)
      expect(todo.categoryId).toBeNull()
      expect(todo.dueDate).toBeNull()
      expect(todo.description).toBe('')
    })

    it('adds a todo with all fields', () => {
      const todo = repo.add({
        title: 'Prepare Q3 report',
        description: 'Include sales figures',
        categoryId: 'cat-1',
        priority: Priority.High,
        dueDate: '2026-07-01',
      })
      expect(todo.title).toBe('Prepare Q3 report')
      expect(todo.description).toBe('Include sales figures')
      expect(todo.categoryId).toBe('cat-1')
      expect(todo.priority).toBe(Priority.High)
      expect(todo.dueDate).toBe('2026-07-01')
    })

    it('persists added todos', () => {
      repo.add({ title: 'Task A' })
      repo.add({ title: 'Task B' })
      expect(repo.getAll().length).toBe(2)
    })
  })

  describe('getById', () => {
    it('returns a todo by id', () => {
      const todo = repo.add({ title: 'Find me' })
      expect(repo.getById(todo.id)).toMatchObject({ title: 'Find me' })
    })

    it('returns undefined for unknown id', () => {
      expect(repo.getById('does-not-exist')).toBeUndefined()
    })
  })

  describe('update', () => {
    it('updates title and priority', () => {
      const todo = repo.add({ title: 'Buy milk' })
      repo.update(todo.id, { title: 'Buy oat milk', priority: Priority.Low })
      const updated = repo.getById(todo.id)!
      expect(updated.title).toBe('Buy oat milk')
      expect(updated.priority).toBe(Priority.Low)
    })

    it('toggles status to completed', () => {
      const todo = repo.add({ title: 'Task' })
      repo.update(todo.id, { status: TodoStatus.Completed })
      expect(repo.getById(todo.id)!.status).toBe(TodoStatus.Completed)
    })

    it('toggles status back to active', () => {
      const todo = repo.add({ title: 'Task' })
      repo.update(todo.id, { status: TodoStatus.Completed })
      repo.update(todo.id, { status: TodoStatus.Active })
      expect(repo.getById(todo.id)!.status).toBe(TodoStatus.Active)
    })
  })

  describe('delete', () => {
    it('removes a todo by id', () => {
      const todo = repo.add({ title: 'Old task' })
      repo.delete(todo.id)
      expect(repo.getById(todo.id)).toBeUndefined()
      expect(repo.getAll().length).toBe(0)
    })
  })

  describe('reassignCategory', () => {
    it('reassigns all todos from a category to Uncategorized (null)', () => {
      const t1 = repo.add({ title: 'A', categoryId: 'cat-home' })
      const t2 = repo.add({ title: 'B', categoryId: 'cat-home' })
      repo.add({ title: 'C', categoryId: 'cat-work' })
      repo.reassignCategory('cat-home', null)
      expect(repo.getById(t1.id)!.categoryId).toBeNull()
      expect(repo.getById(t2.id)!.categoryId).toBeNull()
      // unaffected todo stays
      expect(repo.getAll().find(t => t.title === 'C')!.categoryId).toBe('cat-work')
    })
  })

  describe('persistence round-trip', () => {
    it('dates survive serialization as ISO strings', () => {
      repo.add({ title: 'Dated', dueDate: '2026-07-01' })
      const repo2 = new TodoRepository()
      expect(repo2.getAll()[0].dueDate).toBe('2026-07-01')
    })

    it('all fields survive a fresh repo instance (simulates page reload)', () => {
      repo.add({
        title: 'Full todo',
        description: 'desc',
        categoryId: 'cat-1',
        priority: Priority.High,
        dueDate: '2026-07-15',
      })
      const repo2 = new TodoRepository()
      const todo = repo2.getAll()[0]
      expect(todo.title).toBe('Full todo')
      expect(todo.description).toBe('desc')
      expect(todo.categoryId).toBe('cat-1')
      expect(todo.priority).toBe(Priority.High)
      expect(todo.dueDate).toBe('2026-07-15')
      expect(todo.status).toBe(TodoStatus.Active)
    })
  })
})
