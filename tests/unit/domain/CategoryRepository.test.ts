// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { CategoryRepository } from '../../../app/src/domain/CategoryRepository'

// localStorage mock is provided by jsdom

describe('CategoryRepository', () => {
  let repo: CategoryRepository

  beforeEach(() => {
    localStorage.clear()
    repo = new CategoryRepository()
  })

  describe('getAll — first call (seed via seedData.ts)', () => {
    it('returns Uncategorized as a system category on first boot', () => {
      const cats = repo.getAll()
      expect(cats.length).toBeGreaterThanOrEqual(1)
      const uncategorized = cats.find(c => c.name === 'Uncategorized')
      expect(uncategorized).toBeDefined()
      expect(uncategorized!.isSystem).toBe(true)
    })

    it('does not duplicate Uncategorized on subsequent getAll calls', () => {
      repo.getAll()
      const cats = repo.getAll()
      const count = cats.filter(c => c.name === 'Uncategorized').length
      expect(count).toBe(1)
    })
  })

  describe('add', () => {
    it('adds a new category and returns it', () => {
      const cat = repo.add('Work')
      expect(cat.name).toBe('Work')
      expect(cat.id).toBeTruthy()
      expect(cat.isSystem).toBe(false)
    })

    it('persists the new category across getAll calls', () => {
      repo.add('Personal')
      const cats = repo.getAll()
      expect(cats.find(c => c.name === 'Personal')).toBeDefined()
    })

    it('throws when adding a duplicate category name', () => {
      repo.add('Work')
      expect(() => repo.add('Work')).toThrow()
    })

    it('duplicate check is case-sensitive', () => {
      repo.add('Work')
      // 'work' is distinct from 'Work'
      expect(() => repo.add('work')).not.toThrow()
    })
  })

  describe('rename', () => {
    it('renames a category by id', () => {
      const cat = repo.add('Work')
      repo.rename(cat.id, 'Professional')
      const updated = repo.getAll().find(c => c.id === cat.id)
      expect(updated!.name).toBe('Professional')
    })

    it('throws when renaming to a name that already exists', () => {
      const cat1 = repo.add('Work')
      repo.add('Personal')
      expect(() => repo.rename(cat1.id, 'Personal')).toThrow()
    })

    it('throws when trying to rename a system category', () => {
      const cats = repo.getAll()
      const uncategorized = cats.find(c => c.name === 'Uncategorized')!
      expect(() => repo.rename(uncategorized.id, 'Other')).toThrow()
    })
  })

  describe('delete', () => {
    it('removes a category by id', () => {
      const cat = repo.add('Errands')
      repo.delete(cat.id)
      expect(repo.getAll().find(c => c.id === cat.id)).toBeUndefined()
    })

    it('throws when trying to delete a system category', () => {
      const cats = repo.getAll()
      const uncategorized = cats.find(c => c.name === 'Uncategorized')!
      expect(() => repo.delete(uncategorized.id)).toThrow()
    })
  })

  describe('getById', () => {
    it('returns a category by id', () => {
      const cat = repo.add('Shopping')
      expect(repo.getById(cat.id)).toMatchObject({ name: 'Shopping' })
    })

    it('returns undefined for unknown id', () => {
      expect(repo.getById('nonexistent')).toBeUndefined()
    })
  })

  describe('persistence round-trip', () => {
    it('survives a fresh repo instance (simulates page reload)', () => {
      repo.add('Archived')
      // New instance reads same localStorage key
      const repo2 = new CategoryRepository()
      expect(repo2.getAll().find(c => c.name === 'Archived')).toBeDefined()
    })
  })
})
