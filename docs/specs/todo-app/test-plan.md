# Test Plan — TODO-001 Single-Page TODO Application

## Coverage target: 80% (per project.config.yaml)

## Test layers

| Layer | Tool | Location | What it covers |
|---|---|---|---|
| Unit | Vitest (Node, no DOM) | /tests/unit/domain/ | Domain types, CategoryRepository, TodoRepository, filterEngine |
| Integration — hooks | Vitest + jsdom | /tests/integration/hooks/ | useAppStore state transitions |
| Integration — components | Vitest + Testing Library | /tests/integration/components/ | Each pane in isolation with mocked store |
| E2E | Playwright | /tests/e2e/ | Critical user journeys in real browser |
| BDD | Cucumber + Playwright | /tests/features/ | All 36 Gherkin scenarios |

## Domain unit test matrix

### CategoryRepository
- getAll() → [] when localStorage empty
- getAll() seeds "Uncategorized" category on empty
- add(name) → stored, returned with id
- add(name) duplicate → throws DuplicateCategoryError
- rename(id, newName) → updates; todos not affected here
- rename(id, existingName) → throws DuplicateCategoryError
- rename(systemId, *) → throws SystemCategoryError
- delete(id) → removed from storage
- delete(systemId) → throws SystemCategoryError
- persistence: write then new instance read = same data

### TodoRepository
- getAll() → []
- add(todo) → stored, returned with generated id + createdAt
- getById(id) → correct todo or null
- update(todo) → mutates in place
- delete(id) → removed
- deleteCategoryReassign(categoryId) → reassigns affected todos to "uncategorized"
- persistence: ISO date strings survive JSON round-trip

### filterEngine
- no filters → all todos
- statusFilter=active → active only
- statusFilter=completed → completed only
- priorityFilter=high → high priority only
- dueDateFilter=overdue → past due dates only (< today)
- dueDateFilter=today → due today only (== today)
- categoryId → matching category only
- calendarDate → exact date match on dueDate
- category + status (AND) → intersection
- calendar + category (AND) → intersection
- all filters active → tightest intersection
- result empty → []

## Component test matrix

### LeftPane
- Renders "Categories" heading and "Filters" heading
- "Uncategorized" row visible
- "Uncategorized" has no delete/rename buttons
- Clicking user category sets categoryId in filterState
- Add category form creates new category
- Duplicate name triggers Mantine notification (toast)
- Rename inline: click name → input appears → Enter saves
- Delete category: confirm dialog → removed
- Delete category with todos: dialog mentions count → reassigns
- Cancel delete: category remains
- Status radio: "Active" updates filterState.statusFilter
- Priority select: "High" updates filterState.priorityFilter
- Clear Filters: resets all fields including calendarDate

### CenterPane
- Empty state shows "No todos yet." on first load
- TodoItem rendered for each filtered todo
- Checkbox click toggles status
- Edit icon → TodoFormModal opens with pre-filled data
- TodoFormModal: empty title → "Title is required" error shown
- TodoFormModal: save with all fields → todo updated
- Delete icon → ConfirmDialog appears
- Confirm delete → todo removed
- Cancel delete → todo remains
- Filter empty state: "No todos match the current filters."
- Calendar empty state: "No todos due on [date]."

### RightPane
- Calendar shows current month
- Today date is highlighted
- Dates with todos have a dot marker
- Click date → sets calendarDate filter
- Click selected date → clears calendarDate filter
- Previous month button → decrements month; calendarDate cleared
- Next month button → increments month; calendarDate cleared

## E2E critical paths

1. Fresh load → 3 panes visible, "Uncategorized" in left pane, empty state in center
2. Add category "Work" → appears in left pane with count 0
3. Add todo "Buy milk" (title only) → appears in center
4. Add todo "Q3 Report" (all fields, category Work, High, 2026-07-01) → appears with all metadata
5. Filter status=Active → completed todo hidden
6. Click calendar date → center pane filtered
7. Clear Filters → all todos reappear, calendar deselected
8. Reload → todos, categories, filter state all restored

## Gherkin coverage
All 36 scenarios in `/tests/features/todo-app.feature` must pass.
Step definitions use Playwright for browser interaction.
