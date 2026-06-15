# Architecture — TODO-001 Single-Page TODO Application

## Component Tree

```
App
└── AppShell (3-col CSS Grid)
    ├── LeftPane (GlassPanel)
    │   ├── CategoryList
    │   │   ├── CategoryItem × N   (click→filter, inline rename, delete icon)
    │   │   └── AddCategoryInput
    │   └── FilterPanel
    │       ├── StatusFilter       (radio: All / Active / Completed)
    │       ├── PriorityFilter     (select: None / Low / Medium / High)
    │       ├── DueDateFilter      (select: None / Overdue / Due Today)
    │       └── ClearFiltersButton
    ├── CenterPane (GlassPanel)
    │   ├── TodoListHeader         (count badge, "New Todo" button)
    │   ├── TodoList
    │   │   └── TodoItem × N       (checkbox, title, meta, edit/delete icons)
    │   ├── TodoFormModal          (create + edit, controlled)
    │   └── EmptyState             (conditional message)
    └── RightPane (GlassPanel)
        └── CalendarWidget         (Mantine DatePicker, dot markers)

Shared:
  GlassPanel      → CSS class only, no logic
  ConfirmDialog   → Mantine Modal, reusable
  ToastProvider   → Mantine Notifications
```

## Layer Boundaries

```
/app/src/
  domain/
    types.ts            ← Todo, Category, FilterState, Priority, Status enums
    TodoRepository.ts   ← read/write localStorage (no React)
    CategoryRepository.ts
    filterEngine.ts     ← filterTodos() pure function (no React)
    seedData.ts         ← seeds "Uncategorized" system category
  hooks/
    useAppStore.ts      ← hydrates domain repos → React state; exposes actions
  components/
    layout/             ← AppShell, LeftPane, CenterPane, RightPane
    categories/         ← CategoryList, CategoryItem, AddCategoryInput
    todos/              ← TodoList, TodoItem, TodoFormModal
    calendar/           ← CalendarWidget
    shared/             ← GlassPanel, ConfirmDialog, EmptyState
  styles/
    tokens.css          ← copied (not imported) from docs/design/system/tokens.css
  main.tsx
  App.tsx
```

**Rule:** `domain/` has zero imports from `react`, `@mantine/*`, or any UI library. All tests for domain logic run in a pure Node environment.

## Data Flow

1. `useAppStore` calls `TodoRepository.getAll()` and `CategoryRepository.getAll()` on mount.
2. All mutations go through store actions → domain repos → localStorage write → React state update.
3. `filterTodos(todos, categories, filterState)` runs in the render path (no side effects).
4. `FilterState` is persisted to localStorage under key `todo-app:filters`.

## Filter AND Logic

All active filters combine with AND semantics:
- categoryId filter AND statusFilter AND priorityFilter AND dueDateFilter AND calendarDate

`calendarDate` overrides `dueDateFilter` when both are set: calendarDate wins for exact-date matching; dueDateFilter (overdue/today) still applies independently. Per interaction decision #8: category filter + calendar date = AND.

Month navigation clears `calendarDate` (interaction decision #4).
"Clear Filters" resets all FilterState fields including `calendarDate` (interaction decision #5).

## localStorage Keys

| Key | Content |
|---|---|
| `todo-app:todos` | `Todo[]` JSON |
| `todo-app:categories` | `Category[]` JSON |
| `todo-app:filters` | `FilterState` JSON |

## System Category Invariant

`Category` with `isSystem: true` and `name: "Uncategorized"` is seeded on first load (id: `"uncategorized"`).
- Repository seed: if `todo-app:categories` is empty or missing the system category, inject it.
- Delete/rename operations check `isSystem` flag and reject if true.

## A11y Constraints (from wireframe approval)

- Category list items → `<button>` elements, not `<div>`
- Calendar date cells → `aria-label="June 20, 2026 — 1 todo"`
- Error messages → `aria-describedby` on associated input
- Modal dialogs → focus trap + return focus on close
- Uncategorized row → rename/delete controls absent (not `aria-disabled`)
