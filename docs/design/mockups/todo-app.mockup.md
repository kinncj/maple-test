---
story_id: "TODO-001"
wireframe: "docs/design/wireframes/todo-app.wireframe.md"
stack: "react-mantine"
status: draft
approved_by: null
approved_at: null
---

## Mockup: Single-Page TODO Application

### Files

| File | Purpose |
|---|---|
| `todo-app.mockup.tsx` | React + TypeScript, Mantine v7 component tree, interactive state via useState |
| `todo-app.mockup.html` | Standalone HTML, same token values, directly openable — no build step |

### States Covered

| Screen | State | Description |
|---|---|---|
| 1 | Empty | No todos exist. Center pane shows "No todos yet. Create one to get started." Calendar shows current month with no markers. |
| 2 | Loaded | 3 categories (Work, Personal, Uncategorized), 5 seed todos across priorities/statuses. Filter chips visible when active. |
| 3a | Create modal | Blank form, title marked required. |
| 3b | Edit modal | Prefilled form with existing todo data. |
| 3c | Title error | Title field shows inline error "Title is required", error border, role=alert. |
| 4a | Category delete — with todos | Warning icon, copy "will move N todo(s) to Uncategorized", destructive CTA. |
| 4b | Category delete — no todos | Simplified copy, same dialog structure. |
| Todo delete | Confirmation dialog | "Delete '{title}'? This action cannot be undone." |
| 5a | Calendar date selected | Date filter chip in center pane, filtered todo list, selected date highlighted. |
| 5b | Calendar date — no todos | Center pane shows "No todos due on {date}." |
| Inline rename | Category rename | Input replaces category label in left pane on rename click. |
| Toast | Duplicate category | Role=alert toast in bottom-right when duplicate name entered. |
| Filter empty | No matches | "No todos match the current filters." when filter produces 0 results. |

### Interaction Decisions Implemented

| # | Decision | Implementation |
|---|---|---|
| 1 | Duplicate category → toast | Toast component, role="alert", bottom-right, dismissible |
| 2 | Rename category → inline click-to-edit | editingCategoryId state; input replaces label in left pane |
| 3 | Todo delete → confirmation dialog | DeleteTodoModal with cancel-first tab order |
| 4 | Calendar month navigate → clear date filter | handlePrev/handleNext call onSelectDate('__clear__') |
| 5 | Clear Filters → clears calendar date | clearFilters() resets selectedDate to null |
| 6 | Uncategorized cannot be renamed/deleted | isFixed flag; rename/delete icons absent from DOM |
| 7 | Filters persist across reload | Stubbed with TODO comment; no localStorage wired (UI only) |
| 8 | Calendar date + category filter = AND | filteredTodos applies both gates in sequence |

### Token Usage

| Token | Used for |
|---|---|
| `--color-surface-page-gradient` | Body background |
| `--color-surface-glass-primary-bg/border/backdrop` | Pane glass treatment |
| `--color-surface-glass-subtle-bg/border/backdrop` | Todo card / chip glass |
| `--color-surface-text-primary` | Body copy |
| `--color-surface-text-muted` | Meta text, filter labels |
| `--color-surface-text-completed` | Struck-through completed todo title |
| `--color-brand-primary-light` | Primary button, selected category, calendar today border, chip border |
| `--color-semantic-error` | Validation error text/border, destructive button, overdue badge, toast stripe |
| `--color-priority-high-label/badge-bg/badge-border` | HIGH priority badge |
| `--color-priority-medium-label/badge-bg/badge-border` | MEDIUM priority badge |
| `--color-priority-low-label/badge-bg/badge-border` | LOW priority badge |
| `--shadow-glass-sm/md/lg` | Elevation (button, card, pane) |
| `--radius-sm/md/lg/xl/full` | Badges, inputs/buttons, cards/panels, pills, calendar dates |
| `--spacing-1` through `--spacing-16` | All padding and gap values |
| `--typography-font-family-sans` | All text |
| `--typography-font-size-xs/sm/md/xl/2xl` | Text size scale |
| `--typography-font-weight-medium/semibold/bold` | Weight scale |
| `--animation-duration-normal` | Button/card transition durations |

### Stubs (not implemented — UI only)

- `localStorage` persistence — all state lives in React `useState`; no read/write wired
- Real filter logic in HTML mockup is CSS-based (card show/hide); TSX mockup has full filter logic in `useMemo`
- Category add in HTML mockup calls `alert()` as stub for the actual append
- No backend / API calls anywhere

### A11y Notes (for a11y-audit agent)

- All interactive category items use `<button role="option" aria-selected>` — not `<div>`
- Calendar date cells: `<button aria-label="{Month Day, Year} — N todo" aria-pressed={isSelected}>`
- Modal: `role="dialog"` + `aria-modal="true"` + `aria-labelledby` on all modals
- Delete confirmations: `role="alertdialog"` + `aria-describedby` pointing to warning text
- Warning icon in delete dialog: `aria-hidden="true"` — text carries the message
- Inline validation error: `role="alert"` + `aria-describedby` linking input to error text
- "Clear Filters" when disabled: remains in DOM with `aria-disabled="true"`
- Skip-to-content link present, positioned off-screen, revealed on focus
- "Uncategorized" rename/delete controls absent from DOM (interaction decision #6) — no `aria-disabled` needed
- Focus trap in modals: TODO for production engineer — not implemented in mockup

### Approval Checklist

- [ ] Matches approved wireframe (all 5 screens)
- [ ] Design tokens applied correctly — no raw hex in component styles
- [ ] All interaction states present
- [ ] A11y scaffold in place (production engineer to complete focus trap)
- [ ] Approved by product owner / UX lead
