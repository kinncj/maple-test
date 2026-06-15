# TODO-001: Single-Page TODO Application

**Status:** shipped  
**Stack:** React + Vite + TypeScript + Mantine v9  
**Story:** `docs/stories/todo-app.feature.md`

---

## What it does

A fully client-side TODO app that runs in the browser with no backend. Data persists to `localStorage`. Three panes:

- **Left** — category list, filters (status/priority/due-date)
- **Center** — todo cards with CRUD modals
- **Right** — calendar widget showing todos by due date

---

## Architecture

```
app/src/
├── domain/
│   ├── types.ts              # Todo, Category, AppFilter, FilterState
│   ├── CategoryRepository.ts # localStorage CRUD + system-uncategorized seed
│   ├── TodoRepository.ts     # localStorage CRUD
│   └── filterEngine.ts       # pure filter: status, priority, dueDate, category, calendarDate
├── hooks/
│   ├── useAppStore.ts        # combines repos + filter state in one hook
│   └── AppStoreContext.tsx   # context wrapper — shares one store instance across panes
├── components/
│   ├── AppLayout.tsx         # 3-column flex layout in AppStoreProvider
│   ├── LeftPane/
│   │   └── LeftPane.tsx      # categories + filters
│   ├── CenterPane/
│   │   └── CenterPane.tsx    # todo list + create/edit/delete modals
│   └── RightPane/
│       └── CalendarWidget.tsx # month grid, dot markers, date filter
└── styles/
    ├── tokens.css            # CSS custom properties (color, radius, blur)
    └── global.css            # base reset + layout
```

**Key constraint:** `domain/` has zero React or Mantine imports. All framework code lives in `hooks/` and `components/`.

---

## State sharing

Each pane component calls `useStore()` which returns the shared store from `AppStoreContext`. Without the context (e.g., in integration tests), it falls back to an independent store instance. This means:

- Integration tests can render a single component without mocking context
- The full app has one shared store — adding a todo in CenterPane updates CalendarWidget dot markers in the same render cycle

---

## Filters

| Filter | Where | Options |
|--------|-------|---------|
| Status | LeftPane radio group | All / Active / Completed |
| Priority | LeftPane select | All / None / Low / Medium / High |
| Due date | LeftPane select | All / Overdue / Due Today / This Week |
| Category | LeftPane category click | Any category or All |
| Calendar date | RightPane day click | Single date (deselect on re-click) |

Filter state persists to `localStorage` on every change. Active filters survive page reload.

---

## Calendar widget

- `today` prop (default: `new Date().toISOString().slice(0,10)`) — injectable to prevent CI date-flakiness
- Day cells: `data-testid="calendar-day-YYYY-MM-DD"`, `data-today="true"`, `data-selected="true"`
- Dot markers: `<span data-testid="dot-marker">` — rendered when at least one todo has that due date
- Navigation clears the calendar date filter

---

## Acceptance criteria coverage

All 39 Gherkin scenarios from `docs/stories/todo-app.feature.md` are covered. Status per layer:

| Scenario group | Unit | Integration | E2E (Playwright) |
|----------------|------|-------------|-----------------|
| Layout | — | CenterPane, LeftPane, CalendarWidget render tests | todo-crud.spec |
| Category management | CategoryRepository | LeftPane.test | category.spec |
| Todo CRUD | TodoRepository | CenterPane.test | todo-crud.spec |
| Filtering | filterEngine | — | filters.spec |
| Calendar | — | CalendarWidget.test | calendar.spec |
| Persistence | — | useAppStore reload test | filters.spec (reload) |

Gherkin step stubs: `app/tests/features/step-definitions/todo-app.steps.mjs` — all 39 scenarios wired, returning `'pending'` until full Playwright integration is added.

---

## Running the app

```bash
make dev          # starts Vite dev server at http://localhost:5173
make test         # unit tests (53)
make test-integration   # integration tests (77)
make test-e2e     # Playwright e2e (28) — starts dev server automatically
make test-contract      # Gherkin/cucumber (39 pending)
make test-all     # all suites in sequence
```

---

## Known constraints

- No server-side rendering — `localStorage` only, no API
- Calendar dot markers show per-day count for the current displayed month only
- Duplicate category names are rejected inline (not via toast)
- `system-uncategorized` is seeded on first load; cannot be renamed or deleted
