import { describe, it, expect } from 'vitest'
import {
  Priority,
  TodoStatus,
  isPriority,
  isTodoStatus,
} from '../../../app/src/domain/types'

describe('Priority enum', () => {
  it('has expected values', () => {
    expect(Priority.None).toBe('none')
    expect(Priority.Low).toBe('low')
    expect(Priority.Medium).toBe('medium')
    expect(Priority.High).toBe('high')
  })
})

describe('TodoStatus enum', () => {
  it('has expected values', () => {
    expect(TodoStatus.Active).toBe('active')
    expect(TodoStatus.Completed).toBe('completed')
  })
})

describe('isPriority type guard', () => {
  it('returns true for valid priorities', () => {
    expect(isPriority('none')).toBe(true)
    expect(isPriority('low')).toBe(true)
    expect(isPriority('medium')).toBe(true)
    expect(isPriority('high')).toBe(true)
  })

  it('returns false for invalid values', () => {
    expect(isPriority('urgent')).toBe(false)
    expect(isPriority('')).toBe(false)
    expect(isPriority(null)).toBe(false)
    expect(isPriority(undefined)).toBe(false)
    expect(isPriority(42)).toBe(false)
  })
})

describe('isTodoStatus type guard', () => {
  it('returns true for valid statuses', () => {
    expect(isTodoStatus('active')).toBe(true)
    expect(isTodoStatus('completed')).toBe(true)
  })

  it('returns false for invalid values', () => {
    expect(isTodoStatus('pending')).toBe(false)
    expect(isTodoStatus('')).toBe(false)
    expect(isTodoStatus(null)).toBe(false)
    expect(isTodoStatus(undefined)).toBe(false)
  })
})
