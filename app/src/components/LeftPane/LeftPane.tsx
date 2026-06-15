// LeftPane — category list + filter panel
// Rubber duck W-1 addressed: category list uses role="list" with accessible name "Categories"
// Rubber duck W-2: delete dialog uses role="dialog" (via Modal component pattern from CenterPane)

import React, { useState } from 'react'
import { useStore } from '@/hooks/AppStoreContext'
import type { Category } from '@/domain/types'
import { Priority } from '@/domain/types'

// ─── Inline confirmation dialog ───────────────────────────────────────────────

interface ConfirmDialogProps {
  title: string
  body: React.ReactNode
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmDialog({ title, body, confirmLabel = 'Delete', onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        style={{
          background: 'var(--color-surface-glass-primary-bg, #fff)',
          border: '1px solid var(--color-surface-glass-primary-border, #ccc)',
          borderRadius: 'var(--radius-xl, 16px)',
          padding: '24px',
          minWidth: '360px',
          maxWidth: '480px',
          width: '100%',
          boxShadow: 'var(--shadow-glass-lg, 0 8px 32px rgba(0,0,0,0.2))',
        }}
      >
        <h2 style={{ margin: '0 0 12px', fontSize: '1.25rem' }}>{title}</h2>
        <div style={{ marginBottom: 20 }}>{body}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '8px 16px', borderRadius: '8px',
              border: '1px solid var(--color-neutral-300, #ccc)',
              background: 'transparent', cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: 'none',
              background: 'var(--color-semantic-error, #C0392B)',
              color: '#fff', cursor: 'pointer', fontWeight: 600,
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── CategoryItem ─────────────────────────────────────────────────────────────

interface CategoryItemProps {
  category: Category
  isSelected: boolean
  todosCount: number
  onSelect: (id: string) => void
  onRename: (id: string, newName: string) => void
  onDelete: (id: string) => void
}

function CategoryItem({ category, isSelected, todosCount, onSelect, onRename, onDelete }: CategoryItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(category.name)

  function commitRename() {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== category.name) {
      onRename(category.id, trimmed)
    }
    setIsEditing(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') commitRename()
    if (e.key === 'Escape') {
      setEditValue(category.name)
      setIsEditing(false)
    }
  }

  return (
    <li
      data-testid={`category-item-${category.id}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 8px',
        borderRadius: '8px',
        background: isSelected ? 'var(--color-brand-primary-light, #0062CC)' : 'transparent',
        color: isSelected ? '#fff' : 'var(--color-surface-text-primary, #1C1C1E)',
        cursor: 'pointer',
        marginBottom: 2,
      }}
    >
      {isEditing ? (
        <input
          type="text"
          value={editValue}
          onChange={e => setEditValue(e.target.value)}
          onBlur={commitRename}
          onKeyDown={handleKeyDown}
          autoFocus
          style={{
            flex: 1, padding: '2px 6px', borderRadius: '4px',
            border: '1px solid var(--color-neutral-300, #ccc)',
            fontSize: '0.9rem',
          }}
        />
      ) : (
        <span
          data-testid={`category-label-${category.id}`}
          onClick={() => onSelect(category.id)}
          style={{ flex: 1, fontSize: '0.9rem', fontWeight: 500 }}
        >
          {category.name}
        </span>
      )}

      {!category.isSystem && !isEditing && (
        <>
          <button
            aria-label="Rename"
            onClick={() => { setEditValue(category.name); setIsEditing(true) }}
            style={{
              padding: '2px 6px', borderRadius: '4px', border: 'none',
              background: 'rgba(0,0,0,0.08)', cursor: 'pointer', fontSize: '0.75rem',
            }}
          >
            Rename
          </button>
          <button
            aria-label="Delete"
            onClick={() => onDelete(category.id)}
            style={{
              padding: '2px 6px', borderRadius: '4px', border: 'none',
              background: 'var(--color-semantic-error, #C0392B)',
              color: '#fff', cursor: 'pointer', fontSize: '0.75rem',
            }}
          >
            Delete
          </button>
        </>
      )}
    </li>
  )
}

// ─── LeftPane ─────────────────────────────────────────────────────────────────

export default function LeftPane() {
  const {
    categories, todos, filterState,
    addCategory, renameCategory, deleteCategory,
    updateFilter, clearFilters,
  } = useStore()

  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [addError, setAddError] = useState<string | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  function handleAddCategory() {
    const trimmed = newCategoryName.trim()
    if (!trimmed) return
    try {
      addCategory(trimmed)
      setNewCategoryName('')
      setIsAddingCategory(false)
      setAddError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An error occurred'
      setAddError(msg)
    }
  }

  function handleAddKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleAddCategory()
    if (e.key === 'Escape') {
      setIsAddingCategory(false)
      setNewCategoryName('')
      setAddError(null)
    }
  }

  function handleDeleteCategory(id: string) {
    setPendingDeleteId(id)
  }

  function confirmDelete() {
    if (!pendingDeleteId) return
    deleteCategory(pendingDeleteId)
    setPendingDeleteId(null)
  }

  const pendingDeleteCategory = pendingDeleteId ? categories.find(c => c.id === pendingDeleteId) : null
  const todosInCategory = pendingDeleteId ? todos.filter(t => t.categoryId === pendingDeleteId) : []

  const sectionLabel: React.CSSProperties = {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--color-surface-text-muted, #636366)',
    marginBottom: 6,
    marginTop: 16,
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '6px 10px', borderRadius: '6px',
    border: '1px solid var(--color-neutral-300, #ccc)',
    fontSize: '0.9rem', marginBottom: 4, boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.8)',
  }

  return (
    <div style={{ padding: '16px', height: '100%', overflowY: 'auto' }}>
      {/* Categories section */}
      <div style={sectionLabel}>Categories</div>
      <ul role="list" aria-label="Categories" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {categories.map(cat => (
          <CategoryItem
            key={cat.id}
            category={cat}
            isSelected={filterState.categoryId === cat.id}
            todosCount={todos.filter(t => t.categoryId === cat.id).length}
            onSelect={id => updateFilter({ categoryId: id === filterState.categoryId ? null : id })}
            onRename={renameCategory}
            onDelete={handleDeleteCategory}
          />
        ))}
      </ul>

      {/* Add category */}
      {isAddingCategory ? (
        <div style={{ marginTop: 8 }}>
          <input
            type="text"
            placeholder="Category name"
            value={newCategoryName}
            onChange={e => { setNewCategoryName(e.target.value); setAddError(null) }}
            onKeyDown={handleAddKeyDown}
            autoFocus
            style={inputStyle}
          />
          {addError && (
            <div role="alert" style={{ color: 'var(--color-semantic-error, red)', fontSize: '0.8rem', marginBottom: 4 }}>
              {addError}
            </div>
          )}
          <button
            onClick={handleAddCategory}
            style={{
              width: '100%', padding: '6px', borderRadius: '6px', border: 'none',
              background: 'var(--color-brand-primary-light, #0062CC)',
              color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
              marginBottom: 4,
            }}
          >
            Add
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingCategory(true)}
          style={{
            width: '100%', marginTop: 8, padding: '6px 10px', borderRadius: '6px',
            border: '1px dashed var(--color-neutral-400, #C7C7CC)',
            background: 'transparent', cursor: 'pointer',
            fontSize: '0.85rem', color: 'var(--color-surface-text-muted, #636366)',
          }}
        >
          + Add Category
        </button>
      )}

      {/* Filters section */}
      <div style={{ ...sectionLabel, marginTop: 24 }}>Filters</div>

      {/* Status filter */}
      <fieldset style={{ border: 'none', margin: 0, padding: 0, marginBottom: 12 }}>
        <legend style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Status</legend>
        {(['all', 'active', 'completed'] as const).map(s => (
          <label key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, cursor: 'pointer' }}>
            <input
              type="radio"
              name="status-filter"
              value={s}
              checked={filterState.status === s}
              onChange={() => updateFilter({ status: s })}
            />
            <span style={{ fontSize: '0.875rem', textTransform: 'capitalize' }}>{s}</span>
          </label>
        ))}
      </fieldset>

      {/* Priority filter */}
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="priority-filter" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>
          Priority
        </label>
        <select
          id="priority-filter"
          value={filterState.priority ?? ''}
          onChange={e => updateFilter({ priority: e.target.value ? e.target.value as Priority : null })}
          style={{ ...inputStyle, marginBottom: 0 }}
        >
          <option value="">All priorities</option>
          <option value={Priority.High}>high</option>
          <option value={Priority.Medium}>medium</option>
          <option value={Priority.Low}>low</option>
          <option value={Priority.None}>none</option>
        </select>
      </div>

      {/* Due date filter */}
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="due-date-filter" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>
          Due Date
        </label>
        <select
          id="due-date-filter"
          value={filterState.dueDate ?? ''}
          onChange={e => updateFilter({ dueDate: e.target.value as 'overdue' | 'today' | null || null })}
          style={{ ...inputStyle, marginBottom: 0 }}
        >
          <option value="">Any</option>
          <option value="today">Today</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      {/* Clear filters */}
      <button
        onClick={clearFilters}
        style={{
          width: '100%', padding: '8px', borderRadius: '6px',
          border: '1px solid var(--color-neutral-300, #ccc)',
          background: 'transparent', cursor: 'pointer',
          fontSize: '0.875rem', marginTop: 4,
        }}
      >
        Clear Filters
      </button>

      {/* Delete category confirmation */}
      {pendingDeleteCategory && (
        <ConfirmDialog
          title={`Delete "${pendingDeleteCategory.name}"?`}
          body={
            todosInCategory.length > 0 ? (
              <p style={{ margin: 0 }}>
                This category has <strong>{todosInCategory.length} todo{todosInCategory.length !== 1 ? 's' : ''}</strong>.
                They will be moved to <strong>Uncategorized</strong>.
              </p>
            ) : (
              <p style={{ margin: 0 }}>This category has no todos. It will be removed.</p>
            )
          }
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </div>
  )
}
