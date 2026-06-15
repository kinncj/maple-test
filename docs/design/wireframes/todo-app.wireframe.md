# TODO-001 Wireframes — Single-Page TODO Application
status: approved
story: TODO-001
date: 2026-06-15
author: wireframe-architect agent

---

## Approved Interaction Decisions (2026-06-15)

| # | Decision | Chosen pattern |
|---|---|---|
| 1 | Duplicate category name error | Toast notification (not inline) |
| 2 | Rename category | Inline click-to-edit (not modal) |
| 3 | Todo delete | Confirmation dialog |
| 4 | Calendar date filter on month navigate | Clear the date filter |
| 5 | "Clear Filters" clears calendar date selection | Yes |

---

## Layout Decisions

- 3-pane horizontal split. Left is narrowest (navigation/filter), center is widest (content), right is fixed-width (calendar utility).
- Left pane: categories above, filters below. Categories are the primary navigation; filters refine within the selected category.
- Tab order: left pane top-to-bottom → center pane → right pane.
- Single primary action per screen: center pane "New Todo" button is the only primary CTA.
- All secondary actions (rename, delete) are inline icon buttons, visually subordinate.

## A11y Risks Flagged

- Left pane category list items are interactive (click to filter). Must be `<button>` or `role="option"`, not `<div>`. Flag for engineer.
- Calendar date cells must have `aria-label="June 20, 2026 — 1 todo"` or equivalent. Not visible in wireframe but required.
- Inline error messages must be associated to inputs via `aria-describedby`. Mark all error states accordingly.
- Modal dialogs (category delete, todo delete) must trap focus and return focus on close.
- "Uncategorized" row must convey non-interactive state for rename/delete via `aria-disabled="true"` on absent controls.

---

## Screen 1 — Main Layout, Empty State

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  [App Title: TODO]                                                               │
├──────────────────┬──────────────────────────────────────┬────────────────────────┤
│  LEFT PANE       │  CENTER PANE                         │  RIGHT PANE            │
│  [Categories]    │                                      │  [Calendar]            │
│  ─────────────── │                                      │  ──────────────────    │
│  Uncategorized(0)│                                      │  < June 2026 >         │
│                  │                                      │                        │
│  [+ Add Category]│                                      │  Su Mo Tu We Th Fr Sa  │
│                  │                                      │   -  1  2  3  4  5  6  │
│  [Filters]       │    "No todos yet.                    │   7  8  9 10 11 12 13  │
│  ─────────────── │     Create one to get started."      │  14 [15] 16 17 18 19 20│
│  Status:         │                                      │  21  22 23 24 25 26 27 │
│  ( ) All         │                                      │  28  29 30             │
│  ( ) Active      │                                      │                        │
│  ( ) Completed   │                                      │  [today highlighted]   │
│                  │                                      │  [no date markers]     │
│  Priority:       │         [+ New Todo]                 │                        │
│  ( ) All         │                                      │                        │
│  ( ) High        │                                      │                        │
│  ( ) Medium      │                                      │                        │
│  ( ) Low         │                                      │                        │
│                  │                                      │                        │
│  Due Date:       │                                      │                        │
│  ( ) All         │                                      │                        │
│  ( ) Overdue     │                                      │                        │
│  ( ) Due Today   │                                      │                        │
│                  │                                      │                        │
│  [Clear Filters] │                                      │                        │
│  (disabled)      │                                      │                        │
└──────────────────┴──────────────────────────────────────┴────────────────────────┘
```

Tab order:
1. App title / skip-to-content link
2. Left pane: Uncategorized (read-only) → Add Category button
3. Left pane filters: Status radios (All/Active/Completed) → Priority radios → Due Date radios → Clear Filters button (disabled, skipped)
4. Center pane: New Todo button
5. Right pane: Prev Month arrow → calendar date cells → Next Month arrow

Notes:
- "Clear Filters" is disabled when no filters are active. Disabled controls must remain in DOM with `aria-disabled="true"` so screen readers can report state.
- Empty state message is a `<p>` in the center pane. Not a heading. Not interactive.
- [15] = today marker. Always present.

---

## Screen 2 — Main Layout with Data

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  [App Title: TODO]                                                               │
├──────────────────┬──────────────────────────────────────┬────────────────────────┤
│  LEFT PANE       │  CENTER PANE                         │  RIGHT PANE            │
│  [Categories]    │  [Active filter chips: Work | High]  │  [Calendar]            │
│  ─────────────── │  [Clear Filters]                     │  ──────────────────    │
│  > Work (3)      │  ─────────────────────────────────── │  < June 2026 >         │
│    Personal (2)  │                                      │                        │
│    Uncategorized(│  ┌────────────────────────────────┐  │  Su Mo Tu We Th Fr Sa  │
│    1)            │  │ [x] Buy oat milk               │  │   -  1  2  3  4  5  6  │
│                  │  │     Priority: Low               │  │   7  8  9 10 11 12 13  │
│  [+ Add Category]│  │     No due date                 │  │  14 [15]•16 17 18•19 20│
│                  │  │     Category: Uncategorized [e] │  │  21  22 23 24•25 26 27 │
│  [Filters]       │  │                         [Delete]│  │  28  29 30             │
│  ─────────────── │  └────────────────────────────────┘  │                        │
│  Status:         │                                      │  • = todo date marker  │
│  (x) All         │  ┌────────────────────────────────┐  │                        │
│  ( ) Active      │  │ [ ] Prepare Q3 report          │  │                        │
│  ( ) Completed   │  │     Priority: HIGH [!]         │  │                        │
│                  │  │     Due: Jul 1, 2026            │  │                        │
│  Priority:       │  │     Category: Work          [e] │  │                        │
│  ( ) All         │  │                         [Delete]│  │                        │
│  ( ) High        │  └────────────────────────────────┘  │                        │
│  ( ) Medium      │                                      │                        │
│  ( ) Low         │  ┌────────────────────────────────┐  │                        │
│                  │  │ [x] Old report (completed)     │  │                        │
│  Due Date:       │  │     ~~strikethrough title~~    │  │                        │
│  ( ) All         │  │     Priority: Medium            │  │                        │
│  ( ) Overdue     │  │     Due: Jun 1, 2026  OVERDUE  │  │                        │
│  ( ) Due Today   │  │     Category: Work          [e] │  │                        │
│                  │  │                         [Delete]│  │                        │
│  [Clear Filters] │  └────────────────────────────────┘  │                        │
│  (enabled)       │                                      │                        │
│                  │         [+ New Todo]                 │                        │
└──────────────────┴──────────────────────────────────────┴────────────────────────┘
```

Tab order (center pane, per todo card):
- Checkbox → Edit button [e] → Delete button — repeat per card
- New Todo button last in center pane

Notes:
- Active category in left pane uses `>` prefix (selected state). Conveys selection visually; must also use `aria-selected="true"` on the element.
- Filter chips above todo list show active filters. "Clear Filters" button adjacent. Both keyboard-reachable before todo cards.
- Completed todo: checkbox is checked, title visually struck. Status is conveyed structurally, not by color alone.
- OVERDUE label is a text badge, not color alone — a11y requirement.
- Edit `[e]` and Delete buttons are icon buttons. Must have `aria-label`.

---

## Screen 3 — Todo Create / Edit Form (Modal Overlay)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  [App Title: TODO]                          [modal backdrop — main layout dimmed]│
│                                                                                  │
│                      ┌──────────────────────────────────┐                       │
│                      │  Create Todo          [X Close]  │                       │
│                      │  ─────────────────────────────── │                       │
│                      │  Title *                         │                       │
│                      │  ┌─────────────────────────────┐ │                       │
│                      │  │ [text input]                │ │                       │
│                      │  └─────────────────────────────┘ │                       │
│                      │  [error: "Title is required"]    │                       │
│                      │  (hidden by default)             │                       │
│                      │                                  │                       │
│                      │  Description                     │                       │
│                      │  ┌─────────────────────────────┐ │                       │
│                      │  │ [textarea — 3 rows]         │ │                       │
│                      │  └─────────────────────────────┘ │                       │
│                      │                                  │                       │
│                      │  Category                        │                       │
│                      │  ┌─────────────────────────────┐ │                       │
│                      │  │ [select: Uncategorized v]   │ │                       │
│                      │  └─────────────────────────────┘ │                       │
│                      │                                  │                       │
│                      │  Priority                        │                       │
│                      │  ┌─────────────────────────────┐ │                       │
│                      │  │ [select: None v]            │ │                       │
│                      │  └─────────────────────────────┘ │                       │
│                      │                                  │                       │
│                      │  Due Date                        │                       │
│                      │  ┌─────────────────────────────┐ │                       │
│                      │  │ [date input: YYYY-MM-DD]    │ │                       │
│                      │  └─────────────────────────────┘ │                       │
│                      │                                  │                       │
│                      │  [Cancel]           [Save]       │                       │
│                      └──────────────────────────────────┘                       │
└─────────────────────────────────────────────────────────────────────────────────┘
```

States covered:
- Create (blank form, title "Create Todo")
- Edit (pre-filled form, title "Edit Todo", same structure)
- Error (inline "Title is required" below Title field, visible when Save attempted with empty title)

Tab order (modal, traps focus):
1. Close [X] button
2. Title input
3. Description textarea
4. Category select
5. Priority select
6. Due Date input
7. Cancel button
8. Save button
→ Tab from Save wraps back to Close [X]

Notes:
- Labels above inputs. No placeholder-only labeling.
- Required field marked with `*` visually and `aria-required="true"` on input.
- Error message: `role="alert"` or `aria-live="polite"`. Associated to input via `aria-describedby`.
- Modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to title heading.
- Focus moves into modal on open; returns to trigger button on close.

---

## Screen 4 — Category Delete Confirmation Dialog

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  [App Title: TODO]                          [modal backdrop — main layout dimmed]│
│                                                                                  │
│                      ┌──────────────────────────────────┐                       │
│                      │  Delete Category      [X Close]  │                       │
│                      │  ─────────────────────────────── │                       │
│                      │                                  │                       │
│                      │  [Warning icon]                  │                       │
│                      │  Deleting 'Home' will move       │                       │
│                      │  2 todo(s) to Uncategorized.     │                       │
│                      │                                  │                       │
│                      │  This action cannot be undone.   │                       │
│                      │                                  │                       │
│                      │  [Cancel]    [Delete Category]   │                       │
│                      └──────────────────────────────────┘                       │
│                                                                                  │
│  [Variant — empty category, no todos:]                                           │
│                      ┌──────────────────────────────────┐                       │
│                      │  Delete Category      [X Close]  │                       │
│                      │  ─────────────────────────────── │                       │
│                      │                                  │                       │
│                      │  Delete 'Errands'?               │                       │
│                      │  This category has no todos.     │                       │
│                      │  This action cannot be undone.   │                       │
│                      │                                  │                       │
│                      │  [Cancel]    [Delete Category]   │                       │
│                      └──────────────────────────────────┘                       │
└─────────────────────────────────────────────────────────────────────────────────┘
```

States covered:
- Category with todos: shows migration copy "will move N todo(s) to Uncategorized"
- Category with no todos: simplified copy
- Cancel: closes dialog, no action
- Delete Category: executes delete, closes dialog

Tab order:
1. Close [X]
2. Cancel button
3. Delete Category button

Notes:
- "Delete Category" is the destructive action. Cancel is tab-order first among the two action buttons so users encounter it before the destructive option.
- `role="alertdialog"` for the confirmation. `aria-describedby` points to the warning text.
- "Warning icon" is decorative if text conveys the message. `aria-hidden="true"` on the icon.

---

## Screen 5 — Calendar Date Selected, Center Pane Filtered

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  [App Title: TODO]                                                               │
├──────────────────┬──────────────────────────────────────┬────────────────────────┤
│  LEFT PANE       │  CENTER PANE                         │  RIGHT PANE            │
│  [Categories]    │  [Active filter chips:               │  [Calendar]            │
│  ─────────────── │    Date: Jun 20, 2026 | x ]          │  ──────────────────    │
│  > Work (3)      │  [Clear Filters]                     │  < June 2026 >         │
│    Personal (2)  │  ─────────────────────────────────── │                        │
│    Uncategorized(│                                      │  Su Mo Tu We Th Fr Sa  │
│    1)            │  ┌────────────────────────────────┐  │   -  1  2  3  4  5  6  │
│                  │  │ [ ] Dentist                    │  │   7  8  9 10 11 12 13  │
│  [+ Add Category]│  │     Priority: None             │  │  14 [15]•16 17 18•19[20]│
│                  │  │     Due: Jun 20, 2026           │  │  21  22 23 24•25 26 27 │
│  [Filters]       │  │     Category: Personal      [e] │  │  28  29 30             │
│  ─────────────── │  │                         [Delete]│  │                        │
│  Status:         │  └────────────────────────────────┘  │  [20] = selected date  │
│  (x) All         │                                      │  • = todo date marker  │
│  ( ) Active      │                                      │  [today highlighted]   │
│  ( ) Completed   │         [+ New Todo]                 │                        │
│                  │                                      │                        │
│  Priority:       │                                      │                        │
│  (x) All         │  [Variant — no todos on date:]       │                        │
│  ( ) High        │  ─────────────────────────────────── │                        │
│  ( ) Medium      │  "No todos due on Jun 22, 2026."     │                        │
│  ( ) Low         │                                      │                        │
│                  │         [+ New Todo]                 │                        │
│  Due Date:       │                                      │                        │
│  (x) All         │                                      │                        │
│  ( ) Overdue     │                                      │                        │
│  ( ) Due Today   │                                      │                        │
│                  │                                      │                        │
│  [Clear Filters] │                                      │                        │
│  (enabled)       │                                      │                        │
└──────────────────┴──────────────────────────────────────┴────────────────────────┘
```

Notes:
- Selected date `[20]` has a distinct selected style distinct from today `[15]` and marker dots.
- Date filter shown as a chip in the center pane header — matches pattern of category/status/priority chips.
- Clicking `x` on the date chip removes the date filter (same as clicking date again).
- Left pane filters remain unchanged when date is selected. AND logic: center pane shows intersection of all active filters.
- "No todos due on Jun 22, 2026." — specific date in message. Not generic empty state.
- "New Todo" button remains visible in both variants.

---

## Missing States / Open Questions

1. **Duplicate category name error** (Scenario: Duplicate category name is rejected) — The Add Category input is in the left pane. Where exactly does the inline error appear? Below the input? This needs a Screen 1b. Assumed: inline below the input field. Needs product confirmation.

2. **Rename category inline editing** — Scenario implies clicking rename puts the category name into an editable state. Is this inline text-input-in-place or a modal? Not specified. Assumed inline edit (input replaces label in left pane). Needs product confirmation.

3. **Todo delete confirmation** — Scenarios mention "confirms the deletion" but do not specify if this is a dialog (like category delete) or a simpler inline confirmation. Assumed dialog consistent with category delete pattern. Needs product confirmation.

4. **Calendar month navigation** — Scenarios cover prev/next month. No scenario covers what happens if user navigates to a month with a selected date filter from a different month. Assumed: navigating month does not clear date selection, but selected date may no longer be visible. Needs product confirmation.

5. **"Clear Filters" scope** — Does Clear Filters also clear the calendar date selection? Scenarios mention "Work" category and "High" priority but not calendar date. Needs product confirmation.
