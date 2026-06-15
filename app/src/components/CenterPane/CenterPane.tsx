// CenterPane — main todo list with create/edit/delete modals
// All aria attributes required by integration tests are explicit here.

import React, { useState, useId } from 'react'
import { useStore } from '@/hooks/AppStoreContext'
import type { AddTodoInput } from '@/hooks/useAppStore'
import { Priority, TodoStatus } from '@/domain/types'
import type { Todo } from '@/domain/types'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function priorityLabel(p: Priority): string {
  if (p === Priority.High) return 'High'
  if (p === Priority.Medium) return 'Medium'
  if (p === Priority.Low) return 'Low'
  return ''
}

function priorityColor(p: Priority): string {
  if (p === Priority.High) return 'var(--color-priority-high-label)'
  if (p === Priority.Medium) return 'var(--color-priority-medium-label)'
  if (p === Priority.Low) return 'var(--color-priority-low-label)'
  return 'var(--color-surface-text-muted)'
}

// ─── Modal overlay ────────────────────────────────────────────────────────────

interface ModalProps {
  onClose: () => void
  children: React.ReactNode
}

function Modal({ onClose, children }: ModalProps) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        style={{
          background: 'var(--color-surface-glass-primary-bg, #fff)',
          border: '1px solid var(--color-surface-glass-primary-border, #ccc)',
          borderRadius: 'var(--radius-xl, 16px)',
          padding: '24px',
          minWidth: '420px',
          maxWidth: '560px',
          width: '100%',
          boxShadow: 'var(--shadow-glass-lg, 0 8px 32px rgba(0,0,0,0.2))',
        }}
      >
        {children}
      </div>
    </div>
  )
}

// ─── TodoForm (create / edit) ─────────────────────────────────────────────────

interface TodoFormProps {
  initial?: Partial<Todo>
  categories: Array<{ id: string; name: string }>
  onSubmit: (data: AddTodoInput) => void
  onCancel: () => void
}

function TodoForm({ initial, categories, onSubmit, onCancel }: TodoFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? Priority.None)
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? 'uncategorized')
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '')
  const [titleError, setTitleError] = useState<string | null>(null)

  const errorId = useId()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError('Title is required')
      return
    }
    onSubmit({
      title: title.trim(),
      description,
      priority,
      categoryId: categoryId || null,
      dueDate: dueDate || null,
    })
  }

  const labelStyle: React.CSSProperties = {
    display: 'block', marginBottom: 4, fontSize: '0.875rem', fontWeight: 600,
  }
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '8px 12px', borderRadius: '8px',
    border: '1px solid var(--color-neutral-300, #ccc)',
    fontSize: '1rem', marginBottom: 12, boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.8)',
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div style={{ marginBottom: 4 }}>
        <label htmlFor="todo-title" style={labelStyle}>Title</label>
        <input
          id="todo-title"
          type="text"
          value={title}
          onChange={e => { setTitle(e.target.value); setTitleError(null) }}
          style={{ ...inputStyle, borderColor: titleError ? 'var(--color-semantic-error, red)' : undefined }}
          aria-describedby={titleError ? errorId : undefined}
          autoFocus
        />
        {titleError && (
          <div
            id={errorId}
            role="alert"
            style={{ color: 'var(--color-semantic-error, red)', fontSize: '0.875rem', marginBottom: 8 }}
          >
            {titleError}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="todo-description" style={labelStyle}>Description</label>
        <textarea
          id="todo-description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={{ ...inputStyle, resize: 'vertical', minHeight: 64 }}
          rows={3}
        />
      </div>

      <div>
        <label htmlFor="todo-priority" style={labelStyle}>Priority</label>
        <select
          id="todo-priority"
          value={priority}
          onChange={e => setPriority(e.target.value as Priority)}
          style={inputStyle}
        >
          <option value={Priority.None}>None</option>
          <option value={Priority.Low}>Low</option>
          <option value={Priority.Medium}>Medium</option>
          <option value={Priority.High}>High</option>
        </select>
      </div>

      <div>
        <label htmlFor="todo-category" style={labelStyle}>Category</label>
        <select
          id="todo-category"
          value={categoryId ?? 'uncategorized'}
          onChange={e => setCategoryId(e.target.value)}
          style={inputStyle}
        >
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="todo-due-date" style={labelStyle}>Due Date</label>
        <input
          id="todo-due-date"
          type="date"
          value={dueDate ?? ''}
          onChange={e => setDueDate(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
        <button
          type="button"
          onClick={onCancel}
          style={{
            padding: '8px 16px', borderRadius: '8px',
            border: '1px solid var(--color-neutral-300, #ccc)',
            background: 'transparent', cursor: 'pointer', fontSize: '0.9rem',
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          style={{
            padding: '8px 16px', borderRadius: '8px', border: 'none',
            background: 'var(--color-brand-primary-light, #0062CC)',
            color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
          }}
        >
          Save
        </button>
      </div>
    </form>
  )
}

// ─── DeleteDialog ─────────────────────────────────────────────────────────────

interface DeleteDialogProps {
  todoTitle: string
  onConfirm: () => void
  onCancel: () => void
}

function DeleteDialog({ todoTitle, onConfirm, onCancel }: DeleteDialogProps) {
  return (
    <Modal onClose={onCancel}>
      <h2 style={{ margin: '0 0 12px', fontSize: '1.25rem' }}>Delete todo</h2>
      <p style={{ margin: '0 0 20px' }}>
        Delete <strong>{todoTitle}</strong>? This cannot be undone.
      </p>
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
          Delete
        </button>
      </div>
    </Modal>
  )
}

// ─── TodoCard ─────────────────────────────────────────────────────────────────

interface TodoCardProps {
  todo: Todo
  onEdit: (todo: Todo) => void
  onDelete: (todo: Todo) => void
  onToggle: (id: string) => void
}

function TodoCard({ todo, onEdit, onDelete, onToggle }: TodoCardProps) {
  const completed = todo.status === TodoStatus.Completed

  return (
    <div
      data-testid={`todo-card-${todo.id}`}
      style={{
        background: 'var(--color-surface-glass-subtle-bg, rgba(255,255,255,0.55))',
        border: '1px solid var(--color-surface-glass-subtle-border, rgba(255,255,255,0.25))',
        borderRadius: 'var(--radius-lg, 12px)',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        marginBottom: 8,
      }}
    >
      <input
        type="checkbox"
        checked={completed}
        onChange={() => onToggle(todo.id)}
        style={{ marginTop: 3, flexShrink: 0, width: 18, height: 18, cursor: 'pointer' }}
        aria-label={`Mark ${todo.title} as ${completed ? 'active' : 'completed'}`}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '1rem',
            fontWeight: 600,
            textDecoration: completed ? 'line-through' : 'none',
            color: completed ? 'var(--color-surface-text-completed, #aaa)' : 'var(--color-surface-text-primary, #1C1C1E)',
            marginBottom: 4,
            wordBreak: 'break-word',
          }}
        >
          {todo.title}
        </div>
        {todo.description && (
          <div style={{ fontSize: '0.875rem', color: 'var(--color-surface-text-muted, #636366)', marginBottom: 4 }}>
            {todo.description}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {todo.priority !== Priority.None && (
            <span
              style={{
                fontSize: '0.75rem', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.08em',
                color: priorityColor(todo.priority),
                background: `var(--color-priority-${todo.priority}-badge-bg, rgba(0,0,0,0.08))`,
                border: `1px solid var(--color-priority-${todo.priority}-badge-border, rgba(0,0,0,0.15))`,
                borderRadius: '4px', padding: '2px 6px',
              }}
            >
              {priorityLabel(todo.priority)}
            </span>
          )}
          {todo.dueDate && (
            <span style={{ fontSize: '0.8rem', color: 'var(--color-surface-text-muted, #636366)' }}>
              {formatDate(todo.dueDate)}
            </span>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
        <button
          aria-label="Edit"
          onClick={() => onEdit(todo)}
          style={{
            padding: '4px 10px', borderRadius: '6px', border: 'none',
            background: 'var(--color-neutral-100, #F2F2F7)',
            cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
          }}
        >
          Edit
        </button>
        <button
          aria-label="Delete"
          onClick={() => onDelete(todo)}
          style={{
            padding: '4px 10px', borderRadius: '6px', border: 'none',
            background: 'var(--color-semantic-error, #C0392B)',
            color: '#fff', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
          }}
        >
          Delete
        </button>
      </div>
    </div>
  )
}

// ─── CenterPane ───────────────────────────────────────────────────────────────

type ModalState =
  | { type: 'none' }
  | { type: 'create' }
  | { type: 'edit'; todo: Todo }
  | { type: 'delete'; todo: Todo }

export default function CenterPane() {
  const { filteredTodos, todos, categories, filterState, addTodo, editTodo, deleteTodo, toggleTodo } = useStore()
  const [modal, setModal] = useState<ModalState>({ type: 'none' })

  const hasActiveFilters =
    filterState.status !== 'all' ||
    filterState.priority !== null ||
    filterState.dueDate !== null ||
    filterState.categoryId !== null ||
    filterState.calendarDate !== null

  function handleCreate(data: AddTodoInput) {
    addTodo(data)
    setModal({ type: 'none' })
  }

  function handleEdit(data: AddTodoInput) {
    if (modal.type !== 'edit') return
    editTodo(modal.todo.id, data)
    setModal({ type: 'none' })
  }

  function handleDeleteConfirm() {
    if (modal.type !== 'delete') return
    deleteTodo(modal.todo.id)
    setModal({ type: 'none' })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Todos</h2>
        <button
          onClick={() => setModal({ type: 'create' })}
          style={{
            padding: '8px 16px', borderRadius: '8px', border: 'none',
            background: 'var(--color-brand-primary-light, #0062CC)',
            color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
          }}
        >
          New Todo
        </button>
      </div>

      {/* List / empty states */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filteredTodos.length === 0 ? (
          hasActiveFilters ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-surface-text-muted, #636366)' }}>
              <div style={{ fontSize: '1.1rem', marginBottom: 8 }}>No todos match your filters</div>
              <div style={{ fontSize: '0.9rem' }}>Try adjusting your filters</div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-surface-text-muted, #636366)' }}>
              <div style={{ fontSize: '1.1rem', marginBottom: 8 }}>No todos yet</div>
              <div style={{ fontSize: '0.9rem' }}>Create one to get started</div>
            </div>
          )
        ) : (
          filteredTodos.map(todo => (
            <TodoCard
              key={todo.id}
              todo={todo}
              onEdit={t => setModal({ type: 'edit', todo: t })}
              onDelete={t => setModal({ type: 'delete', todo: t })}
              onToggle={toggleTodo}
            />
          ))
        )}
      </div>

      {/* Create modal */}
      {modal.type === 'create' && (
        <Modal onClose={() => setModal({ type: 'none' })}>
          <h2 style={{ margin: '0 0 16px', fontSize: '1.25rem' }}>New Todo</h2>
          <TodoForm
            categories={categories}
            onSubmit={handleCreate}
            onCancel={() => setModal({ type: 'none' })}
          />
        </Modal>
      )}

      {/* Edit modal */}
      {modal.type === 'edit' && (
        <Modal onClose={() => setModal({ type: 'none' })}>
          <h2 style={{ margin: '0 0 16px', fontSize: '1.25rem' }}>Edit Todo</h2>
          <TodoForm
            initial={modal.todo}
            categories={categories}
            onSubmit={handleEdit}
            onCancel={() => setModal({ type: 'none' })}
          />
        </Modal>
      )}

      {/* Delete dialog */}
      {modal.type === 'delete' && (
        <DeleteDialog
          todoTitle={modal.todo.title}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setModal({ type: 'none' })}
        />
      )}
    </div>
  )
}
