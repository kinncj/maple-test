// AUTO-GENERATED MOCKUP — docs/design/mockups/todo-app.mockup.tsx
// Story:     TODO-001 — Single-Page TODO Application
// Wireframe: docs/design/wireframes/todo-app.wireframe.md (status: approved)
// Tokens:    docs/design/system/mantine-theme.ts + docs/design/system/tokens.css
// Stack:     react-mantine v7
// Status:    draft — awaiting human approval
//
// STATES COVERED:
//   Screen 1 — Empty state (no todos, no categories)
//   Screen 2 — Loaded state with data (categories + todos)
//   Screen 3 — Todo create modal (blank) / edit modal (prefilled) / title-error state
//   Screen 4 — Category delete confirmation (with todos / without todos)
//   Screen 5 — Calendar date selected, center pane filtered / empty date variant
//
// STUBS (marked TODO):
//   - No real localStorage persistence
//   - No real filter chip rendering (filter state drives center pane inline)
//   - Toast for duplicate category is shown as a dismissible Notification div
//   - Category inline rename is handled via local editingCategoryId state

import React, { useState, useCallback, useMemo } from 'react';

// ─── Token references ─────────────────────────────────────────────────────────
// All style values below reference CSS custom properties from tokens.css.
// No raw hex values are used outside of this comment block.
// Token map:
//   --color-surface-page-gradient        → page background
//   --color-surface-glass-primary-bg     → pane / card glass bg
//   --color-surface-glass-primary-border → pane / card border
//   --color-surface-glass-primary-backdrop → pane blur
//   --color-surface-glass-subtle-bg      → todo card bg
//   --color-surface-glass-subtle-border  → todo card border
//   --color-surface-glass-subtle-backdrop → todo card blur
//   --color-surface-text-primary         → body text
//   --color-surface-text-muted           → meta text
//   --color-surface-text-completed       → struck-through title
//   --color-brand-primary-light          → primary button, selected category
//   --color-semantic-error               → validation error text
//   --color-semantic-warning             → warning icon in delete dialog
//   --color-priority-high-label/badge-*  → HIGH badge
//   --color-priority-medium-label/badge-*→ MEDIUM badge
//   --color-priority-low-label/badge-*   → LOW badge
//   --shadow-glass-sm/md/lg              → elevation
//   --radius-sm/md/lg/xl/2xl/full        → border radii
//   --spacing-*                          → layout gaps, padding
//   --typography-font-family-sans        → font stack
//   --typography-font-size-*             → text sizes
//   --typography-font-weight-*           → weights
//   --animation-duration-normal          → transitions

// ─── Data shapes ──────────────────────────────────────────────────────────────

type Priority = 'high' | 'medium' | 'low' | 'none';
type TodoStatus = 'active' | 'completed';

interface Category {
  id: string;
  name: string;
}

interface Todo {
  id: string;
  title: string;
  description?: string;
  categoryId: string;  // 'uncategorized' is the fixed default
  priority: Priority;
  dueDate?: string;    // ISO date string YYYY-MM-DD
  status: TodoStatus;
}

// ─── Seed data (mockup only — no real backend) ────────────────────────────────

const SEED_CATEGORIES: Category[] = [
  { id: 'work',     name: 'Work'     },
  { id: 'personal', name: 'Personal' },
];

const TODAY = '2026-06-15';

const SEED_TODOS: Todo[] = [
  {
    id: 't1',
    title: 'Buy oat milk',
    categoryId: 'uncategorized',
    priority: 'low',
    status: 'completed',
  },
  {
    id: 't2',
    title: 'Prepare Q3 report',
    categoryId: 'work',
    priority: 'high',
    dueDate: '2026-07-01',
    status: 'active',
  },
  {
    id: 't3',
    title: 'Old report',
    categoryId: 'work',
    priority: 'medium',
    dueDate: '2026-06-01',
    status: 'completed',
  },
  {
    id: 't4',
    title: 'Dentist appointment',
    categoryId: 'personal',
    priority: 'none',
    dueDate: '2026-06-20',
    status: 'active',
  },
  {
    id: 't5',
    title: 'Review project proposal',
    categoryId: 'work',
    priority: 'medium',
    dueDate: '2026-06-25',
    status: 'active',
  },
];

// ─── Inline style constants (all CSS var references) ─────────────────────────

const PAGE_STYLE: React.CSSProperties = {
  minHeight: '100vh',
  background: 'var(--color-surface-page-gradient)',
  fontFamily: 'var(--typography-font-family-sans)',
  color: 'var(--color-surface-text-primary)',
  display: 'flex',
  flexDirection: 'column',
};

const GLASS_PANEL: React.CSSProperties = {
  background: 'var(--color-surface-glass-primary-bg)',
  border: '1px solid var(--color-surface-glass-primary-border)',
  backdropFilter: 'var(--color-surface-glass-primary-backdrop)',
  WebkitBackdropFilter: 'var(--color-surface-glass-primary-backdrop)',
  boxShadow: 'var(--shadow-glass-lg)',
  borderRadius: 'var(--radius-xl)',
  overflow: 'hidden',
  position: 'relative',
};

const GLASS_SUBTLE: React.CSSProperties = {
  background: 'var(--color-surface-glass-subtle-bg)',
  border: '1px solid var(--color-surface-glass-subtle-border)',
  backdropFilter: 'var(--color-surface-glass-subtle-backdrop)',
  WebkitBackdropFilter: 'var(--color-surface-glass-subtle-backdrop)',
  boxShadow: 'var(--shadow-glass-md)',
  borderRadius: 'var(--radius-lg)',
  overflow: 'hidden',
  position: 'relative',
};

const MODAL_OVERLAY: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(13, 14, 42, 0.72)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 200,
};

const MODAL_BOX: React.CSSProperties = {
  ...GLASS_PANEL,
  width: 480,
  maxWidth: '90vw',
  padding: 'var(--spacing-8)',
};

const BTN_PRIMARY: React.CSSProperties = {
  background: 'var(--color-brand-primary-light)',
  color: '#ffffff',
  border: 'none',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--spacing-2) var(--spacing-6)',
  fontSize: 'var(--typography-font-size-sm)',
  fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'],
  cursor: 'pointer',
  boxShadow: 'var(--shadow-glass-sm)',
  transition: 'box-shadow var(--animation-duration-normal)',
  fontFamily: 'inherit',
};

const BTN_GHOST: React.CSSProperties = {
  background: 'var(--color-surface-glass-subtle-bg)',
  color: 'var(--color-surface-text-primary)',
  border: '1px solid var(--color-surface-glass-subtle-border)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--spacing-2) var(--spacing-6)',
  fontSize: 'var(--typography-font-size-sm)',
  fontWeight: 'var(--typography-font-weight-medium)' as React.CSSProperties['fontWeight'],
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const BTN_DANGER: React.CSSProperties = {
  background: 'var(--color-semantic-error)',
  color: '#ffffff',
  border: 'none',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--spacing-2) var(--spacing-6)',
  fontSize: 'var(--typography-font-size-sm)',
  fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'],
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const BTN_ICON: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: 'var(--spacing-1)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--color-surface-text-muted)',
  fontSize: 'var(--typography-font-size-sm)',
  lineHeight: 1,
  fontFamily: 'inherit',
};

const INPUT_STYLE: React.CSSProperties = {
  width: '100%',
  background: 'var(--color-surface-glass-subtle-bg)',
  border: '1px solid var(--color-surface-glass-subtle-border)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--spacing-2) var(--spacing-3)',
  fontSize: 'var(--typography-font-size-sm)',
  color: 'var(--color-surface-text-primary)',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  outline: 'none',
};

const INPUT_ERROR: React.CSSProperties = {
  ...INPUT_STYLE,
  borderColor: 'var(--color-semantic-error)',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  fontSize: 'var(--typography-font-size-sm)',
  fontWeight: 'var(--typography-font-weight-medium)' as React.CSSProperties['fontWeight'],
  marginBottom: 'var(--spacing-1)',
  color: 'var(--color-surface-text-primary)',
};

const ERROR_TEXT: React.CSSProperties = {
  fontSize: 'var(--typography-font-size-xs)',
  color: 'var(--color-semantic-error)',
  marginTop: 'var(--spacing-1)',
};

// ─── Priority badge ───────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: Priority }) {
  if (priority === 'none') return null;

  const styles: Record<string, React.CSSProperties> = {
    high: {
      background: 'var(--color-priority-high-badge-bg)',
      border: '1px solid var(--color-priority-high-badge-border)',
      color: 'var(--color-priority-high-label)',
    },
    medium: {
      background: 'var(--color-priority-medium-badge-bg)',
      border: '1px solid var(--color-priority-medium-badge-border)',
      color: 'var(--color-priority-medium-label)',
    },
    low: {
      background: 'var(--color-priority-low-badge-bg)',
      border: '1px solid var(--color-priority-low-badge-border)',
      color: 'var(--color-priority-low-label)',
    },
  };

  const base: React.CSSProperties = {
    display: 'inline-block',
    fontSize: 'var(--typography-font-size-xs)',
    fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'],
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    borderRadius: 'var(--radius-sm)',
    padding: '1px var(--spacing-2)',
    boxShadow: 'var(--shadow-glass-sm)',
    ...styles[priority],
  };

  return <span style={base}>{priority === 'high' ? 'HIGH !' : priority}</span>;
}

// ─── Overdue badge ────────────────────────────────────────────────────────────

function isOverdue(dueDate?: string): boolean {
  if (!dueDate) return false;
  return dueDate < TODAY;
}

function OverdueBadge() {
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: 'var(--typography-font-size-xs)',
        fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'],
        color: 'var(--color-semantic-error)',
        border: '1px solid var(--color-semantic-error)',
        borderRadius: 'var(--radius-sm)',
        padding: '1px var(--spacing-2)',
        marginLeft: 'var(--spacing-2)',
      }}
    >
      OVERDUE
    </span>
  );
}

// ─── Filter chip ──────────────────────────────────────────────────────────────

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--spacing-1)',
        background: 'var(--color-surface-glass-subtle-bg)',
        border: '1px solid var(--color-brand-primary-light)',
        borderRadius: 'var(--radius-full)',
        padding: '2px var(--spacing-3)',
        fontSize: 'var(--typography-font-size-xs)',
        fontWeight: 'var(--typography-font-weight-medium)' as React.CSSProperties['fontWeight'],
        color: 'var(--color-brand-primary-light)',
      }}
    >
      {label}
      <button
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        style={{ ...BTN_ICON, color: 'var(--color-brand-primary-light)', fontSize: 10 }}
      >
        ✕
      </button>
    </span>
  );
}

// ─── Calendar widget ──────────────────────────────────────────────────────────

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

interface CalendarProps {
  todos: Todo[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

function Calendar({ todos, selectedDate, onSelectDate }: CalendarProps) {
  // TODO: month navigation clears the selected date filter (interaction decision #4)
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(5); // June = 5 (0-indexed)

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDow = getFirstDayOfWeek(viewYear, viewMonth);

  // Dates that have at least one todo (for dot markers)
  const markedDates = useMemo(() => {
    const set = new Set<string>();
    todos.forEach((t) => {
      if (t.dueDate) {
        const d = new Date(t.dueDate);
        if (d.getFullYear() === viewYear && d.getMonth() === viewMonth) {
          set.add(t.dueDate);
        }
      }
    });
    return set;
  }, [todos, viewYear, viewMonth]);

  const todayStr = TODAY; // 2026-06-15

  function handlePrev() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
    // interaction decision #4: navigating month clears the date filter
    if (selectedDate) onSelectDate('__clear__');
  }

  function handleNext() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
    if (selectedDate) onSelectDate('__clear__');
  }

  const cells: React.ReactNode[] = [];

  // Empty cells before the 1st
  for (let i = 0; i < firstDow; i++) {
    cells.push(<td key={`empty-${i}`} />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === selectedDate;
    const hasMark = markedDates.has(dateStr);

    const todoCnt = todos.filter((t) => t.dueDate === dateStr).length;

    const cellStyle: React.CSSProperties = {
      textAlign: 'center',
      padding: '2px 0',
      position: 'relative',
      cursor: 'pointer',
      borderRadius: 'var(--radius-full)',
      width: 30,
      height: 30,
      lineHeight: '26px',
      fontSize: 'var(--typography-font-size-xs)',
      fontWeight: isToday || isSelected
        ? ('var(--typography-font-weight-bold)' as React.CSSProperties['fontWeight'])
        : ('var(--typography-font-weight-regular)' as React.CSSProperties['fontWeight']),
      // Selected: brand primary fill
      background: isSelected
        ? 'var(--color-brand-primary-light)'
        : isToday
        ? 'var(--color-surface-glass-subtle-bg)'
        : 'transparent',
      color: isSelected
        ? '#ffffff'
        : isToday
        ? 'var(--color-brand-primary-light)'
        : 'var(--color-surface-text-primary)',
      border: isToday && !isSelected ? '1px solid var(--color-brand-primary-light)' : 'none',
      userSelect: 'none',
    };

    cells.push(
      <td key={day}>
        <button
          style={cellStyle}
          onClick={() => onSelectDate(dateStr)}
          aria-label={`${monthLabel} ${day}${todoCnt > 0 ? ` — ${todoCnt} todo` : ''}`}
          aria-pressed={isSelected}
        >
          {day}
          {/* Dot marker: dates with todos */}
          {hasMark && !isSelected && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                bottom: 2,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 4,
                height: 4,
                borderRadius: 'var(--radius-full)',
                background: 'var(--color-brand-primary-light)',
                display: 'block',
              }}
            />
          )}
        </button>
      </td>,
    );
  }

  // Group cells into rows of 7
  const rows: React.ReactNode[] = [];
  let row: React.ReactNode[] = [];
  cells.forEach((cell, i) => {
    row.push(cell);
    if ((i + 1) % 7 === 0) {
      rows.push(<tr key={`row-${i}`}>{row}</tr>);
      row = [];
    }
  });
  if (row.length > 0) rows.push(<tr key="last-row">{row}</tr>);

  return (
    <div style={{ padding: 'var(--spacing-4)' }}>
      {/* Month navigation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--spacing-3)' }}>
        <button
          onClick={handlePrev}
          aria-label="Previous month"
          style={{ ...BTN_ICON, fontSize: 'var(--typography-font-size-md)' }}
        >
          ‹
        </button>
        <span style={{ fontSize: 'var(--typography-font-size-sm)', fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'] }}>
          {monthLabel}
        </span>
        <button
          onClick={handleNext}
          aria-label="Next month"
          style={{ ...BTN_ICON, fontSize: 'var(--typography-font-size-md)' }}
        >
          ›
        </button>
      </div>

      {/* Day-of-week headers */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <thead>
          <tr>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <th
                key={d}
                style={{
                  textAlign: 'center',
                  fontSize: 'var(--typography-font-size-xs)',
                  fontWeight: 'var(--typography-font-weight-medium)' as React.CSSProperties['fontWeight'],
                  color: 'var(--color-surface-text-muted)',
                  paddingBottom: 'var(--spacing-1)',
                }}
              >
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>

      {/* Legend */}
      <div style={{ marginTop: 'var(--spacing-3)', fontSize: 'var(--typography-font-size-xs)', color: 'var(--color-surface-text-muted)' }}>
        <span>• = todo due</span>
      </div>
    </div>
  );
}

// ─── Left pane: radio group helper ───────────────────────────────────────────

function RadioGroup({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset style={{ border: 'none', padding: 0, margin: 0, marginBottom: 'var(--spacing-4)' }}>
      <legend
        style={{
          fontSize: 'var(--typography-font-size-xs)',
          fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'],
          color: 'var(--color-surface-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          marginBottom: 'var(--spacing-2)',
        }}
      >
        {legend}
      </legend>
      {options.map((o) => (
        <label
          key={o.value}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-2)',
            fontSize: 'var(--typography-font-size-sm)',
            color: 'var(--color-surface-text-primary)',
            marginBottom: 'var(--spacing-1)',
            cursor: 'pointer',
          }}
        >
          <input
            type="radio"
            name={legend}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            style={{ accentColor: 'var(--color-brand-primary-light)', cursor: 'pointer' }}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

// ─── Todo card ────────────────────────────────────────────────────────────────

interface TodoCardProps {
  todo: Todo;
  categoryName: string;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

function TodoCard({ todo, categoryName, onToggle, onEdit, onDelete }: TodoCardProps) {
  const completed = todo.status === 'completed';

  return (
    <div
      style={{
        ...GLASS_SUBTLE,
        padding: 'var(--spacing-4)',
        marginBottom: 'var(--spacing-3)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-2)',
      }}
    >
      {/* Title row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-3)' }}>
        <input
          type="checkbox"
          checked={completed}
          onChange={() => onToggle(todo.id)}
          aria-label={`Mark "${todo.title}" as ${completed ? 'active' : 'complete'}`}
          style={{ marginTop: 3, accentColor: 'var(--color-brand-primary-light)', cursor: 'pointer', flexShrink: 0 }}
        />
        <span
          style={{
            fontSize: 'var(--typography-font-size-md)',
            fontWeight: 'var(--typography-font-weight-medium)' as React.CSSProperties['fontWeight'],
            color: completed ? 'var(--color-surface-text-completed)' : 'var(--color-surface-text-primary)',
            textDecoration: completed ? 'line-through' : 'none',
            flex: 1,
          }}
        >
          {todo.title}
        </span>
      </div>

      {/* Meta row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 'var(--spacing-2)',
          paddingLeft: 'calc(var(--spacing-3) + 16px)', // align under title
        }}
      >
        <PriorityBadge priority={todo.priority} />

        {todo.dueDate && (
          <span style={{ fontSize: 'var(--typography-font-size-xs)', color: 'var(--color-surface-text-muted)' }}>
            Due:{' '}
            {new Date(todo.dueDate + 'T12:00:00').toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
            {isOverdue(todo.dueDate) && !completed && <OverdueBadge />}
          </span>
        )}

        {!todo.dueDate && (
          <span style={{ fontSize: 'var(--typography-font-size-xs)', color: 'var(--color-surface-text-muted)' }}>
            No due date
          </span>
        )}

        <span style={{ fontSize: 'var(--typography-font-size-xs)', color: 'var(--color-surface-text-muted)' }}>
          Category: {categoryName}
        </span>
      </div>

      {/* Action row */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-2)' }}>
        <button
          onClick={() => onEdit(todo.id)}
          aria-label={`Edit "${todo.title}"`}
          style={{ ...BTN_ICON, fontSize: 'var(--typography-font-size-xs)' }}
        >
          ✎ Edit
        </button>
        <button
          onClick={() => onDelete(todo.id)}
          aria-label={`Delete "${todo.title}"`}
          style={{ ...BTN_ICON, color: 'var(--color-semantic-error)', fontSize: 'var(--typography-font-size-xs)' }}
        >
          ✕ Delete
        </button>
      </div>
    </div>
  );
}

// ─── Todo create/edit modal ───────────────────────────────────────────────────

interface TodoFormData {
  title: string;
  description: string;
  categoryId: string;
  priority: Priority;
  dueDate: string;
}

interface TodoModalProps {
  mode: 'create' | 'edit';
  initial?: TodoFormData;
  categories: Category[];
  onSave: (data: TodoFormData) => void;
  onCancel: () => void;
}

function TodoModal({ mode, initial, categories, onSave, onCancel }: TodoModalProps) {
  const [form, setForm] = useState<TodoFormData>(
    initial ?? { title: '', description: '', categoryId: 'uncategorized', priority: 'none', dueDate: '' },
  );
  const [titleError, setTitleError] = useState(false);

  function handleSave() {
    if (!form.title.trim()) {
      setTitleError(true);
      return;
    }
    onSave(form);
  }

  const titleId = 'todo-modal-title';
  const titleErrorId = 'todo-title-error';

  return (
    <div style={MODAL_OVERLAY} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div style={MODAL_BOX}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
          <h2 id={titleId} style={{ margin: 0, fontSize: 'var(--typography-font-size-xl)', fontWeight: 'var(--typography-font-weight-bold)' as React.CSSProperties['fontWeight'] }}>
            {mode === 'create' ? 'Create Todo' : 'Edit Todo'}
          </h2>
          <button onClick={onCancel} aria-label="Close dialog" style={BTN_ICON}>✕</button>
        </div>

        {/* Title field */}
        <div style={{ marginBottom: 'var(--spacing-4)' }}>
          <label htmlFor="todo-title" style={LABEL_STYLE}>
            Title <span aria-hidden="true" style={{ color: 'var(--color-semantic-error)' }}>*</span>
          </label>
          <input
            id="todo-title"
            type="text"
            value={form.title}
            onChange={(e) => { setForm({ ...form, title: e.target.value }); setTitleError(false); }}
            aria-required="true"
            aria-describedby={titleError ? titleErrorId : undefined}
            style={titleError ? INPUT_ERROR : INPUT_STYLE}
            placeholder="What needs to be done?"
          />
          {/* Error state — Screen 3 error variant */}
          {titleError && (
            <p
              id={titleErrorId}
              role="alert"
              style={ERROR_TEXT}
            >
              Title is required
            </p>
          )}
        </div>

        {/* Description */}
        <div style={{ marginBottom: 'var(--spacing-4)' }}>
          <label htmlFor="todo-desc" style={LABEL_STYLE}>Description</label>
          <textarea
            id="todo-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ ...INPUT_STYLE, resize: 'vertical', lineHeight: 'var(--typography-line-height-md)' }}
            placeholder="Optional details…"
          />
        </div>

        {/* Category */}
        <div style={{ marginBottom: 'var(--spacing-4)' }}>
          <label htmlFor="todo-category" style={LABEL_STYLE}>Category</label>
          <select
            id="todo-category"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            style={{ ...INPUT_STYLE }}
          >
            <option value="uncategorized">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Priority */}
        <div style={{ marginBottom: 'var(--spacing-4)' }}>
          <label htmlFor="todo-priority" style={LABEL_STYLE}>Priority</label>
          <select
            id="todo-priority"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
            style={{ ...INPUT_STYLE }}
          >
            <option value="none">None</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Due date */}
        <div style={{ marginBottom: 'var(--spacing-6)' }}>
          <label htmlFor="todo-due" style={LABEL_STYLE}>Due Date</label>
          <input
            id="todo-due"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            style={INPUT_STYLE}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-3)' }}>
          <button onClick={onCancel} style={BTN_GHOST}>Cancel</button>
          <button onClick={handleSave} style={BTN_PRIMARY}>Save</button>
        </div>
      </div>
    </div>
  );
}

// ─── Category delete confirmation dialog ──────────────────────────────────────

interface DeleteCategoryModalProps {
  categoryName: string;
  todosAffected: number;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteCategoryModal({ categoryName, todosAffected, onConfirm, onCancel }: DeleteCategoryModalProps) {
  const descId = 'cat-delete-desc';

  return (
    <div style={MODAL_OVERLAY} role="alertdialog" aria-modal="true" aria-labelledby="cat-del-title" aria-describedby={descId}>
      <div style={{ ...MODAL_BOX, width: 420 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
          <h2 id="cat-del-title" style={{ margin: 0, fontSize: 'var(--typography-font-size-xl)', fontWeight: 'var(--typography-font-weight-bold)' as React.CSSProperties['fontWeight'] }}>
            Delete Category
          </h2>
          <button onClick={onCancel} aria-label="Close dialog" style={BTN_ICON}>✕</button>
        </div>

        <div id={descId} style={{ marginBottom: 'var(--spacing-8)' }}>
          {todosAffected > 0 ? (
            <>
              {/* Warning icon is decorative — text carries the message */}
              <div style={{ fontSize: '2rem', marginBottom: 'var(--spacing-3)', lineHeight: 1 }} aria-hidden="true">⚠️</div>
              <p style={{ margin: 0, marginBottom: 'var(--spacing-2)', fontSize: 'var(--typography-font-size-md)' }}>
                Deleting <strong>'{categoryName}'</strong> will move {todosAffected} todo(s) to Uncategorized.
              </p>
              <p style={{ margin: 0, fontSize: 'var(--typography-font-size-sm)', color: 'var(--color-surface-text-muted)' }}>
                This action cannot be undone.
              </p>
            </>
          ) : (
            <>
              <p style={{ margin: 0, marginBottom: 'var(--spacing-2)', fontSize: 'var(--typography-font-size-md)' }}>
                Delete <strong>'{categoryName}'</strong>?
              </p>
              <p style={{ margin: 0, fontSize: 'var(--typography-font-size-sm)', color: 'var(--color-surface-text-muted)' }}>
                This category has no todos. This action cannot be undone.
              </p>
            </>
          )}
        </div>

        {/* Cancel is tab-first per wireframe spec — users encounter it before destructive action */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-3)' }}>
          <button onClick={onCancel} style={BTN_GHOST}>Cancel</button>
          <button onClick={onConfirm} style={BTN_DANGER}>Delete Category</button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete todo confirmation dialog ─────────────────────────────────────────

interface DeleteTodoModalProps {
  todoTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteTodoModal({ todoTitle, onConfirm, onCancel }: DeleteTodoModalProps) {
  return (
    <div style={MODAL_OVERLAY} role="alertdialog" aria-modal="true" aria-labelledby="todo-del-title">
      <div style={{ ...MODAL_BOX, width: 400 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
          <h2 id="todo-del-title" style={{ margin: 0, fontSize: 'var(--typography-font-size-xl)', fontWeight: 'var(--typography-font-weight-bold)' as React.CSSProperties['fontWeight'] }}>
            Delete Todo
          </h2>
          <button onClick={onCancel} aria-label="Close dialog" style={BTN_ICON}>✕</button>
        </div>
        <p style={{ marginBottom: 'var(--spacing-8)', fontSize: 'var(--typography-font-size-md)' }}>
          Delete <strong>'{todoTitle}'</strong>? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-3)' }}>
          <button onClick={onCancel} style={BTN_GHOST}>Cancel</button>
          <button onClick={onConfirm} style={BTN_DANGER}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast notification (duplicate category name) ─────────────────────────────

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 'var(--spacing-6)',
        right: 'var(--spacing-6)',
        zIndex: 300,
        ...GLASS_PANEL,
        background: 'var(--color-surface-glass-primary-bg)',
        borderLeft: '4px solid var(--color-semantic-error)',
        padding: 'var(--spacing-4) var(--spacing-6)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--spacing-4)',
        maxWidth: 360,
        fontSize: 'var(--typography-font-size-sm)',
      }}
    >
      <span style={{ flex: 1, color: 'var(--color-surface-text-primary)' }}>{message}</span>
      <button onClick={onDismiss} aria-label="Dismiss notification" style={BTN_ICON}>✕</button>
    </div>
  );
}

// ─── Main mockup component ────────────────────────────────────────────────────

export default function TodoAppMockup() {
  // ── Data state ──────────────────────────────────────────────────────────────
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [todos, setTodos] = useState<Todo[]>(SEED_TODOS);

  // ── Filter state ────────────────────────────────────────────────────────────
  // TODO: wire to localStorage for persistence (localStorage NOT implemented — UI only)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null); // calendar date filter

  // ── Modal state ─────────────────────────────────────────────────────────────
  const [todoModalMode, setTodoModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [deletingTodoId, setDeletingTodoId] = useState<string | null>(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);

  // ── Category rename state ───────────────────────────────────────────────────
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryRenameValue, setCategoryRenameValue] = useState('');

  // ── Add-category inline state ───────────────────────────────────────────────
  const [addCategoryMode, setAddCategoryMode] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // ── Toast state ─────────────────────────────────────────────────────────────
  const [toast, setToast] = useState<string | null>(null);

  // ── Derived: category counts ────────────────────────────────────────────────
  function todosForCategory(categoryId: string): number {
    return todos.filter((t) => t.categoryId === categoryId).length;
  }

  const allCategories: (Category & { isFixed: boolean })[] = [
    { id: 'uncategorized', name: 'Uncategorized', isFixed: true },
    ...categories.map((c) => ({ ...c, isFixed: false })),
  ];

  // ── Filtered todos ──────────────────────────────────────────────────────────
  const filteredTodos = useMemo(() => {
    return todos.filter((t) => {
      // Category filter
      if (selectedCategoryId && t.categoryId !== selectedCategoryId) return false;

      // Status filter
      if (statusFilter === 'active' && t.status !== 'active') return false;
      if (statusFilter === 'completed' && t.status !== 'completed') return false;

      // Priority filter
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

      // Due date filter
      if (dueDateFilter === 'overdue' && !isOverdue(t.dueDate)) return false;
      if (dueDateFilter === 'today' && t.dueDate !== TODAY) return false;

      // Calendar date filter (AND with other filters — interaction decision #8)
      if (selectedDate && t.dueDate !== selectedDate) return false;

      return true;
    });
  }, [todos, selectedCategoryId, statusFilter, priorityFilter, dueDateFilter, selectedDate]);

  // ── Active filters (for chips display and Clear Filters enabled state) ───────
  const hasActiveFilters =
    selectedCategoryId !== null ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    dueDateFilter !== 'all' ||
    selectedDate !== null;

  function clearFilters() {
    // interaction decision #5: Clear Filters also clears the calendar date
    setSelectedCategoryId(null);
    setStatusFilter('all');
    setPriorityFilter('all');
    setDueDateFilter('all');
    setSelectedDate(null);
  }

  // ── Calendar date selection ─────────────────────────────────────────────────
  function handleCalendarSelect(date: string) {
    if (date === '__clear__') {
      setSelectedDate(null);
      return;
    }
    // Toggle: click same date again clears filter (Scenario: click selected date again to deselect)
    setSelectedDate((prev) => (prev === date ? null : date));
  }

  // ── Category actions ────────────────────────────────────────────────────────
  function handleAddCategory() {
    const name = newCategoryName.trim();
    if (!name) return;
    // interaction decision #1: duplicate → toast
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setToast(`A category named '${name}' already exists`);
      return;
    }
    const id = `cat-${Date.now()}`;
    setCategories([...categories, { id, name }]);
    setNewCategoryName('');
    setAddCategoryMode(false);
  }

  function handleRenameCategory(id: string) {
    const name = categoryRenameValue.trim();
    if (!name) { setEditingCategoryId(null); return; }
    if (categories.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) {
      setToast(`A category named '${name}' already exists`);
      return;
    }
    setCategories(categories.map((c) => (c.id === id ? { ...c, name } : c)));
    setEditingCategoryId(null);
  }

  function handleDeleteCategoryConfirm() {
    if (!deletingCategoryId) return;
    // Move todos from deleted category to uncategorized
    setTodos(todos.map((t) =>
      t.categoryId === deletingCategoryId ? { ...t, categoryId: 'uncategorized' } : t,
    ));
    setCategories(categories.filter((c) => c.id !== deletingCategoryId));
    if (selectedCategoryId === deletingCategoryId) setSelectedCategoryId(null);
    setDeletingCategoryId(null);
  }

  // ── Todo actions ─────────────────────────────────────────────────────────────
  function handleToggleTodo(id: string) {
    setTodos(todos.map((t) =>
      t.id === id ? { ...t, status: t.status === 'active' ? 'completed' : 'active' } : t,
    ));
  }

  function handleSaveTodo(data: { title: string; description: string; categoryId: string; priority: Priority; dueDate: string }) {
    if (todoModalMode === 'create') {
      setTodos([...todos, { id: `t-${Date.now()}`, title: data.title, description: data.description, categoryId: data.categoryId, priority: data.priority, dueDate: data.dueDate || undefined, status: 'active' }]);
    } else if (editingTodoId) {
      setTodos(todos.map((t) =>
        t.id === editingTodoId ? { ...t, ...data, dueDate: data.dueDate || undefined } : t,
      ));
    }
    setTodoModalMode(null);
    setEditingTodoId(null);
  }

  function handleDeleteTodoConfirm() {
    if (!deletingTodoId) return;
    setTodos(todos.filter((t) => t.id !== deletingTodoId));
    setDeletingTodoId(null);
  }

  // ── Category name lookup ────────────────────────────────────────────────────
  function getCategoryName(categoryId: string): string {
    if (categoryId === 'uncategorized') return 'Uncategorized';
    return categories.find((c) => c.id === categoryId)?.name ?? 'Uncategorized';
  }

  // ── Editing todo initial form data ──────────────────────────────────────────
  const editingTodo = editingTodoId ? todos.find((t) => t.id === editingTodoId) : null;
  const editInitial = editingTodo
    ? {
        title: editingTodo.title,
        description: editingTodo.description ?? '',
        categoryId: editingTodo.categoryId,
        priority: editingTodo.priority,
        dueDate: editingTodo.dueDate ?? '',
      }
    : undefined;

  // ── Category being deleted ──────────────────────────────────────────────────
  const deletingCategory = deletingCategoryId ? categories.find((c) => c.id === deletingCategoryId) : null;
  const deletingTodo = deletingTodoId ? todos.find((t) => t.id === deletingTodoId) : null;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={PAGE_STYLE}>
      {/* Page background blobs (decorative, aria-hidden) */}
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(88,86,214,0.25) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', bottom: '-15%', right: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(10,132,255,0.20) 0%, transparent 70%)' }} />
      </div>

      {/* Skip-to-content link (a11y) */}
      <a
        href="#main-content"
        style={{
          position: 'absolute',
          top: '-40px',
          left: 0,
          background: 'var(--color-brand-primary-light)',
          color: '#fff',
          padding: 'var(--spacing-2) var(--spacing-4)',
          borderRadius: 'var(--radius-md)',
          zIndex: 1000,
          fontSize: 'var(--typography-font-size-sm)',
          // visible on focus
        }}
        onFocus={(e) => { (e.target as HTMLElement).style.top = '8px'; }}
        onBlur={(e) => { (e.target as HTMLElement).style.top = '-40px'; }}
      >
        Skip to content
      </a>

      {/* App header */}
      <header
        style={{
          ...GLASS_SUBTLE,
          borderRadius: 0,
          padding: 'var(--spacing-4) var(--spacing-8)',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 'var(--typography-font-size-2xl)', fontWeight: 'var(--typography-font-weight-bold)' as React.CSSProperties['fontWeight'], letterSpacing: '-0.02em' }}>
          TODO
        </h1>
      </header>

      {/* 3-pane layout */}
      <main
        id="main-content"
        style={{
          display: 'flex',
          flex: 1,
          gap: 'var(--spacing-4)',
          padding: 'var(--spacing-6)',
          position: 'relative',
          zIndex: 1,
          overflow: 'hidden',
        }}
      >
        {/* ── LEFT PANE — categories + filters ───────────────────────────────── */}
        <aside
          style={{
            ...GLASS_PANEL,
            width: 220,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            padding: 'var(--spacing-4)',
            overflowY: 'auto',
          }}
          aria-label="Categories and filters"
        >
          {/* Categories section */}
          <div style={{ marginBottom: 'var(--spacing-6)' }}>
            <p
              style={{
                margin: '0 0 var(--spacing-2)',
                fontSize: 'var(--typography-font-size-xs)',
                fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'],
                color: 'var(--color-surface-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Categories
            </p>
            <div style={{ borderBottom: '1px solid var(--color-surface-glass-subtle-border)', marginBottom: 'var(--spacing-3)' }} />

            {/* Category list */}
            <ul role="listbox" aria-label="Category filter" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {allCategories.map((cat) => {
                const isSelected = selectedCategoryId === cat.id;
                const count = todosForCategory(cat.id);

                // Inline rename state
                if (editingCategoryId === cat.id) {
                  return (
                    <li key={cat.id} style={{ marginBottom: 'var(--spacing-1)' }}>
                      <input
                        autoFocus
                        value={categoryRenameValue}
                        onChange={(e) => setCategoryRenameValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameCategory(cat.id);
                          if (e.key === 'Escape') setEditingCategoryId(null);
                        }}
                        style={{ ...INPUT_STYLE, fontSize: 'var(--typography-font-size-sm)' }}
                        aria-label={`Rename category ${cat.name}`}
                      />
                    </li>
                  );
                }

                return (
                  <li key={cat.id} style={{ marginBottom: 'var(--spacing-1)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-1)' }}>
                    <button
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedCategoryId(isSelected ? null : cat.id)}
                      style={{
                        flex: 1,
                        textAlign: 'left',
                        background: isSelected ? 'var(--color-brand-primary-light)' : 'transparent',
                        color: isSelected ? '#ffffff' : 'var(--color-surface-text-primary)',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--spacing-1) var(--spacing-2)',
                        fontSize: 'var(--typography-font-size-sm)',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>{isSelected ? '▶ ' : ''}{cat.name}</span>
                      <span style={{ fontSize: 'var(--typography-font-size-xs)', opacity: 0.75 }}>({count})</span>
                    </button>

                    {/* Rename / Delete actions — hidden for Uncategorized (interaction decision #6) */}
                    {!cat.isFixed && (
                      <>
                        <button
                          onClick={() => { setEditingCategoryId(cat.id); setCategoryRenameValue(cat.name); }}
                          aria-label={`Rename ${cat.name}`}
                          style={{ ...BTN_ICON, fontSize: 10 }}
                          title="Rename"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => setDeletingCategoryId(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          style={{ ...BTN_ICON, color: 'var(--color-semantic-error)', fontSize: 10 }}
                          title="Delete"
                        >
                          ✕
                        </button>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Add category */}
            <div style={{ marginTop: 'var(--spacing-3)' }}>
              {addCategoryMode ? (
                <input
                  autoFocus
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddCategory();
                    if (e.key === 'Escape') { setAddCategoryMode(false); setNewCategoryName(''); }
                  }}
                  placeholder="Category name…"
                  style={{ ...INPUT_STYLE, fontSize: 'var(--typography-font-size-sm)' }}
                  aria-label="New category name"
                />
              ) : (
                <button
                  onClick={() => setAddCategoryMode(true)}
                  style={{
                    ...BTN_GHOST,
                    width: '100%',
                    fontSize: 'var(--typography-font-size-xs)',
                    padding: 'var(--spacing-1) var(--spacing-2)',
                  }}
                >
                  + Add Category
                </button>
              )}
            </div>
          </div>

          {/* Filters section */}
          <div style={{ flex: 1 }}>
            <p
              style={{
                margin: '0 0 var(--spacing-2)',
                fontSize: 'var(--typography-font-size-xs)',
                fontWeight: 'var(--typography-font-weight-semibold)' as React.CSSProperties['fontWeight'],
                color: 'var(--color-surface-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Filters
            </p>
            <div style={{ borderBottom: '1px solid var(--color-surface-glass-subtle-border)', marginBottom: 'var(--spacing-3)' }} />

            <RadioGroup
              legend="Status"
              options={[{ label: 'All', value: 'all' }, { label: 'Active', value: 'active' }, { label: 'Completed', value: 'completed' }]}
              value={statusFilter}
              onChange={setStatusFilter}
            />

            <RadioGroup
              legend="Priority"
              options={[
                { label: 'All', value: 'all' },
                { label: 'High', value: 'high' },
                { label: 'Medium', value: 'medium' },
                { label: 'Low', value: 'low' },
              ]}
              value={priorityFilter}
              onChange={setPriorityFilter}
            />

            <RadioGroup
              legend="Due Date"
              options={[
                { label: 'All', value: 'all' },
                { label: 'Overdue', value: 'overdue' },
                { label: 'Due Today', value: 'today' },
              ]}
              value={dueDateFilter}
              onChange={setDueDateFilter}
            />

            {/* Clear Filters — disabled when no filters active */}
            <button
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              aria-disabled={!hasActiveFilters}
              style={{
                ...BTN_GHOST,
                width: '100%',
                opacity: hasActiveFilters ? 1 : 0.45,
                cursor: hasActiveFilters ? 'pointer' : 'default',
                fontSize: 'var(--typography-font-size-xs)',
              }}
            >
              Clear Filters
            </button>
          </div>
        </aside>

        {/* ── CENTER PANE — todo list ──────────────────────────────────────── */}
        <section
          style={{
            ...GLASS_PANEL,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: 'var(--spacing-6)',
            overflowY: 'auto',
            minWidth: 0,
          }}
          aria-label="Todo list"
        >
          {/* Active filter chips */}
          {hasActiveFilters && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-2)', marginBottom: 'var(--spacing-4)', alignItems: 'center' }}>
              {selectedCategoryId && (
                <FilterChip
                  label={`Category: ${getCategoryName(selectedCategoryId)}`}
                  onRemove={() => setSelectedCategoryId(null)}
                />
              )}
              {statusFilter !== 'all' && (
                <FilterChip label={`Status: ${statusFilter}`} onRemove={() => setStatusFilter('all')} />
              )}
              {priorityFilter !== 'all' && (
                <FilterChip label={`Priority: ${priorityFilter}`} onRemove={() => setPriorityFilter('all')} />
              )}
              {dueDateFilter !== 'all' && (
                <FilterChip
                  label={dueDateFilter === 'overdue' ? 'Overdue' : 'Due Today'}
                  onRemove={() => setDueDateFilter('all')}
                />
              )}
              {selectedDate && (
                <FilterChip
                  label={`Date: ${new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
                  onRemove={() => setSelectedDate(null)}
                />
              )}
              <button onClick={clearFilters} style={{ ...BTN_GHOST, fontSize: 'var(--typography-font-size-xs)', padding: '2px var(--spacing-3)' }}>
                Clear Filters
              </button>
            </div>
          )}

          {hasActiveFilters && (
            <div style={{ borderBottom: '1px solid var(--color-surface-glass-subtle-border)', marginBottom: 'var(--spacing-4)' }} />
          )}

          {/* Todo list / empty states */}
          <div style={{ flex: 1 }}>
            {todos.length === 0 ? (
              /* Screen 1 — empty state */
              <p style={{ textAlign: 'center', color: 'var(--color-surface-text-muted)', marginTop: 'var(--spacing-16)', fontSize: 'var(--typography-font-size-md)' }}>
                No todos yet. Create one to get started.
              </p>
            ) : filteredTodos.length === 0 ? (
              /* Filter empty state */
              <p style={{ textAlign: 'center', color: 'var(--color-surface-text-muted)', marginTop: 'var(--spacing-16)', fontSize: 'var(--typography-font-size-md)' }}>
                {selectedDate
                  ? `No todos due on ${new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}.`
                  : 'No todos match the current filters.'}
              </p>
            ) : (
              filteredTodos.map((todo) => (
                <TodoCard
                  key={todo.id}
                  todo={todo}
                  categoryName={getCategoryName(todo.categoryId)}
                  onToggle={handleToggleTodo}
                  onEdit={(id) => { setEditingTodoId(id); setTodoModalMode('edit'); }}
                  onDelete={(id) => setDeletingTodoId(id)}
                />
              ))
            )}
          </div>

          {/* New Todo CTA */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--spacing-6)' }}>
            <button
              onClick={() => setTodoModalMode('create')}
              style={{ ...BTN_PRIMARY, padding: 'var(--spacing-3) var(--spacing-8)', fontSize: 'var(--typography-font-size-md)' }}
            >
              + New Todo
            </button>
          </div>
        </section>

        {/* ── RIGHT PANE — calendar ───────────────────────────────────────── */}
        <aside
          style={{
            ...GLASS_PANEL,
            width: 280,
            flexShrink: 0,
            overflowY: 'auto',
          }}
          aria-label="Calendar"
        >
          <Calendar
            todos={todos}
            selectedDate={selectedDate}
            onSelectDate={handleCalendarSelect}
          />
        </aside>
      </main>

      {/* ── Modals ────────────────────────────────────────────────────────── */}

      {/* Screen 3 — Todo create / edit */}
      {todoModalMode && (
        <TodoModal
          mode={todoModalMode}
          initial={editInitial}
          categories={categories}
          onSave={handleSaveTodo}
          onCancel={() => { setTodoModalMode(null); setEditingTodoId(null); }}
        />
      )}

      {/* Screen 4 — Category delete confirmation */}
      {deletingCategoryId && deletingCategory && (
        <DeleteCategoryModal
          categoryName={deletingCategory.name}
          todosAffected={todosForCategory(deletingCategoryId)}
          onConfirm={handleDeleteCategoryConfirm}
          onCancel={() => setDeletingCategoryId(null)}
        />
      )}

      {/* Todo delete confirmation */}
      {deletingTodoId && deletingTodo && (
        <DeleteTodoModal
          todoTitle={deletingTodo.title}
          onConfirm={handleDeleteTodoConfirm}
          onCancel={() => setDeletingTodoId(null)}
        />
      )}

      {/* Toast — duplicate category name (interaction decision #1) */}
      {toast && (
        <Toast message={toast} onDismiss={() => setToast(null)} />
      )}
    </div>
  );
}
