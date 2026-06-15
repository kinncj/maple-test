// ─── Enums ────────────────────────────────────────────────────────────────────

export enum Priority {
  None   = 'none',
  Low    = 'low',
  Medium = 'medium',
  High   = 'high',
}

export enum TodoStatus {
  Active    = 'active',
  Completed = 'completed',
}

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface Todo {
  id: string
  title: string
  description: string
  status: TodoStatus
  priority: Priority
  categoryId: string | null
  dueDate: string | null   // ISO date string YYYY-MM-DD, null = no due date
  createdAt: string        // ISO datetime string
}

export interface Category {
  id: string
  name: string
  isSystem: boolean        // true = cannot be deleted or renamed (e.g. Uncategorized)
}

// ─── Filter state ─────────────────────────────────────────────────────────────

export type StatusFilter    = 'all' | 'active' | 'completed'
export type DueDateFilter   = 'overdue' | 'today' | null

export interface FilterState {
  status:       StatusFilter
  priority:     Priority | null
  dueDate:      DueDateFilter
  categoryId:   string | null
  calendarDate: string | null  // ISO date string, null = no calendar date selected
}

// ─── Type guards ──────────────────────────────────────────────────────────────

export function isPriority(value: unknown): value is Priority {
  return (
    value === Priority.None   ||
    value === Priority.Low    ||
    value === Priority.Medium ||
    value === Priority.High
  )
}

export function isTodoStatus(value: unknown): value is TodoStatus {
  return value === TodoStatus.Active || value === TodoStatus.Completed
}
