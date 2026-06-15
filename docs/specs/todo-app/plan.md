# Plan — TODO-001 Single-Page TODO Application

## Sequencing rules
- Every implementation task has a preceding test task.
- @qa writes failing tests (RED). @react-vite makes them pass (GREEN).
- @qa-cucumber writes Gherkin step files after components exist.
- Makefile targets are the last task.

## Tasks

### Block A — Project scaffold (infra, no tests required)

- [ ] Task A1: @react-vite Scaffold Vite + React + TypeScript project in `/app`. Install all dependencies from ADR-001. Configure `vite.config.ts` with path aliases (`@/` → `app/src/`). Configure `tsconfig.json` with strict mode.

- [ ] Task A2: @react-vite Create `/app/src/styles/tokens.css` by copying (not importing) content from `docs/design/system/tokens.css`. Create `/app/src/components/shared/GlassPanel.tsx` by copying (not importing) from `docs/design/system/components/GlassPanel.tsx`.

- [ ] Task A3: @react-vite Create `/app/src/main.tsx` and `/app/src/App.tsx` stubs. Import `@mantine/core/styles.css`, `@mantine/dates/styles.css`, `@mantine/notifications/styles.css`, and `app/src/styles/tokens.css`. Wrap app in `MantineProvider` with theme from `docs/design/system/mantine-theme.ts` (copy into `app/src/theme.ts`). Mount `Notifications` component.

### Block B — Domain layer

- [ ] Task B1: @qa Write failing unit tests in `/tests/unit/domain/types.test.ts` — verify shape of Todo, Category, FilterState types and Priority/Status enums.

- [ ] Task B2: @react-vite Implement `/app/src/domain/types.ts` — Todo, Category, FilterState interfaces, Priority and Status enums. Make B1 tests pass.

- [ ] Task B3: @qa Write failing unit tests in `/tests/unit/domain/CategoryRepository.test.ts` — covers: getAll returns empty array when localStorage empty; seed creates Uncategorized (via `seedData.ts`, NOT inlined); add category; duplicate name throws; rename; delete; isSystem category cannot be deleted/renamed; persistence round-trip.

- [ ] Task B3a: @react-vite Implement `/app/src/domain/seedData.ts` — exports `seedSystemCategories(repo)` function that checks for Uncategorized and inserts it if absent. Called by `CategoryRepository.getAll()` on first invocation. No React imports. (WARN-1 fix)

- [ ] Task B4: @react-vite Implement `/app/src/domain/CategoryRepository.ts`. `getAll()` calls `seedSystemCategories(this)` before returning. Make B3 tests pass.

- [ ] Task B5: @qa Write failing unit tests in `/tests/unit/domain/TodoRepository.test.ts` — covers: getAll empty; add todo; get by id; update todo; delete todo; delete category reassigns todos to uncategorized; persistence round-trip; dates survive serialization as ISO strings.

- [ ] Task B6: @react-vite Implement `/app/src/domain/TodoRepository.ts`. Make B5 tests pass.

- [ ] Task B7: @qa Write failing unit tests in `/tests/unit/domain/filterEngine.test.ts` — covers: no filters = all todos; status filter; priority filter; dueDateFilter overdue; dueDateFilter today; categoryId filter; calendarDate filter; combined category + status; combined calendar + category (AND logic); empty result; Clear all resets.

- [ ] Task B8: @react-vite Implement `/app/src/domain/filterEngine.ts`. Make B7 tests pass.

### Block C — State hook

- [ ] Task C1: @qa Write failing integration tests in `/tests/integration/hooks/useAppStore.test.ts` — covers: initial hydration from repos; addTodo action; editTodo action; deleteTodo action; toggleTodo action; addCategory action; renameCategory (duplicate rejected with toast); deleteCategory (with/without todos); updateFilter; clearFilters (also clears calendarDate); calendarDate navigation clears calendarDate on month change. MUST include a reload-simulation assertion: after setting a FilterState (category + priority), simulate a page reload by unmounting + remounting the hook, and assert that the persisted FilterState is restored from localStorage. (WARN-2 fix)

- [ ] Task C2: @react-vite Implement `/app/src/hooks/useAppStore.ts`. Make C1 tests pass. Hook exposes: `todos`, `categories`, `filterState`, `filteredTodos`, and all actions.

### Block D — Components

- [ ] Task D1: @qa Write failing component tests in `/tests/integration/components/LeftPane.test.tsx` — covers: renders Categories section + Filters section; CategoryItem click sets categoryId filter; AddCategoryInput creates category; duplicate name shows toast; CategoryItem rename inline; CategoryItem delete with confirmation; Uncategorized has no delete/rename controls; status filter radio changes; priority filter select changes; clear filters resets all.

- [ ] Task D2: @react-vite Implement `/app/src/components/categories/CategoryList.tsx`, `CategoryItem.tsx`, `AddCategoryInput.tsx`, `/app/src/components/layout/LeftPane.tsx`, `/app/src/components/shared/FilterPanel.tsx`. Make D1 tests pass.

- [ ] Task D3: @qa Write failing component tests in `/tests/integration/components/CenterPane.test.tsx` — covers: empty state message on no todos; renders todo items; TodoItem checkbox toggles status; TodoItem edit opens form; TodoFormModal title required validation; TodoFormModal save creates todo with all fields; TodoItem delete confirmation; cancel delete keeps todo; category shows on item; priority shows on item; due date shows on item; filter empty state message.

- [ ] Task D4: @react-vite Implement `/app/src/components/todos/TodoList.tsx`, `TodoItem.tsx`, `TodoFormModal.tsx`, `/app/src/components/shared/EmptyState.tsx`, `/app/src/components/layout/CenterPane.tsx`. Make D3 tests pass.

- [ ] Task D5: @qa Write failing component tests in `/tests/integration/components/RightPane.test.tsx` — covers: calendar shows current month; today is highlighted; dates with todos have dot marker; clicking date sets calendarDate filter; clicking selected date deselects; previous/next month navigation; month navigation clears calendarDate filter.

- [ ] Task D6: @react-vite Implement `/app/src/components/calendar/CalendarWidget.tsx`, `/app/src/components/layout/RightPane.tsx`. Make D5 tests pass.

- [ ] Task D7: @react-vite Assemble `/app/src/components/layout/AppShell.tsx` (3-col CSS Grid). Wire LeftPane, CenterPane, RightPane. Apply GlassPanel to each. Apply `tokens.css` glass vars.

### Block E — End-to-end

- [ ] Task E1: @qa Write failing Playwright e2e tests in `/tests/e2e/todo-app.spec.ts` covering critical paths:
  - Layout renders 3 panes
  - Create category → appears in left pane
  - Create todo (full fields) → appears in center pane
  - Filter by status active → hides completed todos
  - Calendar click filters center pane
  - Page reload persists todos, categories, filters

- [ ] Task E2: @react-vite Fix any integration gaps found by e2e runner. Make E1 tests pass.

### Block F — Gherkin / Cucumber

- [ ] Task F1: @qa-cucumber Copy Gherkin scenarios from `docs/stories/todo-app.feature.md` into `/tests/features/todo-app.feature`. Write step definitions in `/tests/features/step-definitions/todo-app.steps.ts` using Playwright. Target: all 36 scenarios pass.

### Block G — Makefile

- [ ] Task G1: @react-vite Write/update `/Makefile` with targets:
  - `make dev` → `npm --prefix app run dev`
  - `make build` → `npm --prefix app run build`
  - `make test` → `npm --prefix app run test`
  - `make test-unit` → `npm --prefix app run test:unit`
  - `make test-e2e` → `npm --prefix app run test:e2e`
  - `make test-cucumber` → `npm --prefix app run test:cucumber`
  - `make test-all` → runs test-unit + test-e2e + test-cucumber sequentially; exits non-zero on any failure
  - `make lint` → `npm --prefix app run lint`
  - `make coverage` → `npm --prefix app run coverage`
