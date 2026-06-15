---
id: "TODO-001"
title: "Single-Page TODO Application"
epic: null
priority: "high"
ui: true
stack: "react-vite"
adr_required: false
phase: discover
labels:
  - "type:feature"
  - "priority:high"
status: approved
---

## Story

**As a** user who needs to manage tasks,
**I want** a single-page TODO application with category management, filtering, and a calendar view,
**so that** I can organize, prioritize, and track my todos across time without losing data between sessions.

## Acceptance Criteria

```gherkin
@story:TODO-001 @priority:high @ui:true
Feature: Single-Page TODO Application

  Background:
    Given the TODO application is loaded in the browser
    And localStorage is empty
    And the 3-pane layout is visible with a left pane, center pane, and right pane

  # ─────────────────────────────────────────
  # 1. LAYOUT
  # ─────────────────────────────────────────

  Scenario: Three-pane layout renders on load
    Given the application has loaded
    Then the left pane is visible and contains a "Categories" section and a "Filters" section
    And the center pane is visible and contains a "Todos" list area
    And the right pane is visible and contains a calendar widget
    And all three panes use a frosted-glass visual style with translucent backgrounds and blur effects

  Scenario: Empty state — no todos and no categories on first load
    Given the application has loaded with no persisted data
    Then the center pane displays the message "No todos yet. Create one to get started."
    And the left pane shows no user-created categories
    And the calendar right pane shows the current month with no date markers

  # ─────────────────────────────────────────
  # 2. CATEGORY MANAGEMENT
  # ─────────────────────────────────────────

  Scenario: Create a new category
    Given no categories exist
    When the user clicks "Add Category" in the left pane
    And enters the name "Work" in the category name input
    And confirms by pressing Enter
    Then the category "Work" appears in the category list in the left pane
    And the category count shows 0 todos next to "Work"

  Scenario: Duplicate category name is rejected
    Given a category named "Work" already exists
    When the user attempts to create another category named "Work"
    Then an inline error message "A category named 'Work' already exists" is shown
    And no duplicate category is added to the list

  Scenario: Rename an existing category
    Given a category named "Work" exists
    When the user clicks the rename action on "Work"
    And changes the name to "Professional"
    And confirms by pressing Enter
    Then the category list shows "Professional" instead of "Work"
    And all todos previously assigned to "Work" now show "Professional" as their category

  Scenario: Uncategorized category is always visible in the left pane
    Given the application has loaded
    Then the "Uncategorized" category is visible in the category list in the left pane
    And it cannot be deleted or renamed
    And its count reflects the number of todos with no assigned category

  Scenario: Delete a category that has no todos
    Given a category named "Errands" exists with 0 todos assigned
    When the user clicks the delete action on "Errands"
    And confirms the deletion in the confirmation dialog
    Then "Errands" is removed from the category list

  Scenario: Delete a category that has todos assigned
    Given a category named "Home" exists
    And 2 todos are assigned to the "Home" category
    When the user clicks the delete action on "Home"
    Then a confirmation dialog appears stating "Deleting 'Home' will move 2 todo(s) to Uncategorized."
    When the user confirms the deletion
    Then "Home" is removed from the category list
    And the 2 previously assigned todos now show "Uncategorized" as their category

  Scenario: Cancel category deletion
    Given a category named "Shopping" exists
    When the user clicks the delete action on "Shopping"
    And clicks "Cancel" in the confirmation dialog
    Then "Shopping" remains in the category list

  # ─────────────────────────────────────────
  # 3. TODO CRUD
  # ─────────────────────────────────────────

  Scenario: Create a todo with all fields
    Given a category named "Work" exists
    When the user clicks "New Todo" in the center pane
    And enters the title "Prepare Q3 report"
    And enters the description "Include sales figures and projections"
    And selects the category "Work"
    And sets the priority to "High"
    And sets the due date to "2026-07-01"
    And clicks "Save"
    Then the todo "Prepare Q3 report" appears in the center pane
    And it shows the category "Work", priority "High", and due date "Jul 1, 2026"

  Scenario: Create a todo with only a title (minimum required field)
    When the user clicks "New Todo"
    And enters the title "Buy milk"
    And clicks "Save"
    Then the todo "Buy milk" appears in the center pane
    And it shows no category, priority "None", and no due date

  Scenario: Attempt to save a todo with no title
    When the user clicks "New Todo"
    And leaves the title field empty
    And clicks "Save"
    Then an inline validation error "Title is required" is shown on the title field
    And no todo is created

  Scenario: Edit an existing todo
    Given a todo "Buy milk" exists with no due date
    When the user clicks the edit action on "Buy milk"
    And changes the title to "Buy oat milk"
    And sets the priority to "Low"
    And clicks "Save"
    Then the todo list shows "Buy oat milk" with priority "Low"
    And "Buy milk" is no longer in the list

  Scenario: Mark a todo as complete
    Given a todo "Buy oat milk" exists with status "active"
    When the user clicks the complete checkbox on "Buy oat milk"
    Then the todo "Buy oat milk" is visually marked as completed (strikethrough or checked state)
    And its status changes to "completed"

  Scenario: Unmark a completed todo
    Given a todo "Buy oat milk" exists with status "completed"
    When the user clicks the complete checkbox on "Buy oat milk"
    Then the todo "Buy oat milk" status changes back to "active"
    And the completed visual style is removed

  Scenario: Delete a todo
    Given a todo "Old task" exists
    When the user clicks the delete action on "Old task"
    And confirms the deletion
    Then "Old task" is removed from the todo list
    And the total todo count in the category decreases by 1

  Scenario: Cancel todo deletion
    Given a todo "Important task" exists
    When the user clicks the delete action on "Important task"
    And clicks "Cancel" in the confirmation dialog
    Then "Important task" remains in the todo list

  # ─────────────────────────────────────────
  # 4. FILTERING
  # ─────────────────────────────────────────

  Scenario: Filter todos by status — active only
    Given 3 todos exist: "Task A" (active), "Task B" (completed), "Task C" (active)
    When the user selects the "Active" status filter in the left pane
    Then only "Task A" and "Task C" are shown in the center pane
    And "Task B" is not visible

  Scenario: Filter todos by status — completed only
    Given 3 todos exist: "Task A" (active), "Task B" (completed), "Task C" (active)
    When the user selects the "Completed" status filter in the left pane
    Then only "Task B" is shown in the center pane

  Scenario: Filter todos by status — all
    Given 3 todos exist: "Task A" (active), "Task B" (completed), "Task C" (active)
    When the user selects the "All" status filter in the left pane
    Then all 3 todos are shown in the center pane

  Scenario: Filter todos by priority — high only
    Given 4 todos exist with priorities: "Task A" (high), "Task B" (medium), "Task C" (high), "Task D" (low)
    When the user selects the "High" priority filter in the left pane
    Then only "Task A" and "Task C" are shown in the center pane

  Scenario: Filter todos by due date — overdue
    Given today is "2026-06-15"
    And 3 todos exist: "Past task" (due 2026-06-01), "Today task" (due 2026-06-15), "Future task" (due 2026-07-01)
    When the user selects the "Overdue" due-date filter in the left pane
    Then only "Past task" is shown in the center pane

  Scenario: Filter todos by due date — due today
    Given today is "2026-06-15"
    And 3 todos exist: "Past task" (due 2026-06-01), "Today task" (due 2026-06-15), "Future task" (due 2026-07-01)
    When the user selects the "Due Today" filter in the left pane
    Then only "Today task" is shown in the center pane

  Scenario: Filter todos by category
    Given categories "Work" and "Personal" exist
    And "Task A" is assigned to "Work" and "Task B" is assigned to "Personal"
    When the user clicks on "Work" in the category list in the left pane
    Then only "Task A" is shown in the center pane

  Scenario: Combined filter — category + status
    Given category "Work" exists
    And "Work Task A" (Work, active), "Work Task B" (Work, completed), "Personal Task" (Personal, active) exist
    When the user clicks "Work" in the category list
    And selects the "Active" status filter
    Then only "Work Task A" is shown in the center pane

  Scenario: Filter yields no results — empty state
    Given 2 active todos exist and no completed todos
    When the user selects the "Completed" status filter
    Then the center pane shows the message "No todos match the current filters."

  Scenario: Clear all filters
    Given the user has the "Work" category selected and "High" priority filter active
    When the user clicks "Clear Filters"
    Then all todos are shown regardless of category or priority
    And no filter chip is shown as active in the left pane

  # ─────────────────────────────────────────
  # 5. CALENDAR VIEW
  # ─────────────────────────────────────────

  Scenario: Calendar shows current month on load
    Given today is "2026-06-15"
    When the application loads
    Then the calendar in the right pane displays June 2026
    And today's date "15" is visually highlighted

  Scenario: Dates with todos are marked on the calendar
    Given a todo "Dentist" exists with due date "2026-06-20"
    And a todo "Report" exists with due date "2026-06-25"
    When the calendar displays June 2026
    Then date "20" has a visual marker indicating 1 todo
    And date "25" has a visual marker indicating 1 todo
    And dates with no todos have no marker

  Scenario: Click a date to filter todos by that date
    Given a todo "Dentist" exists with due date "2026-06-20"
    And a todo "Buy milk" exists with due date "2026-06-15"
    When the user clicks date "20" on the calendar
    Then the center pane shows only "Dentist"
    And the active date "20" is visually selected on the calendar

  Scenario: Click a date with no todos shows empty state
    Given no todos are due on "2026-06-22"
    When the user clicks date "22" on the calendar
    Then the center pane shows the message "No todos due on Jun 22, 2026."

  Scenario: Click the selected date again to deselect it
    Given the user has clicked date "20" and the center pane is filtered to that date
    When the user clicks date "20" again
    Then the date filter is removed
    And the center pane returns to showing all todos (respecting any other active filters)

  Scenario: Navigate calendar to previous month
    Given the calendar shows June 2026
    When the user clicks the "Previous Month" arrow
    Then the calendar shows May 2026
    And dates with todos due in May 2026 are marked

  Scenario: Navigate calendar to next month
    Given the calendar shows June 2026
    When the user clicks the "Next Month" arrow
    Then the calendar shows July 2026
    And dates with todos due in July 2026 are marked

  # ─────────────────────────────────────────
  # 6. PERSISTENCE
  # ─────────────────────────────────────────

  Scenario: Todos persist across page reload
    Given the user has created a todo "Persist me" with category "Work", priority "High", and due date "2026-07-01"
    When the user reloads the page
    Then the todo "Persist me" is visible in the center pane
    And it still shows category "Work", priority "High", and due date "Jul 1, 2026"

  Scenario: Categories persist across page reload
    Given the user has created categories "Work" and "Personal"
    When the user reloads the page
    Then "Work" and "Personal" are both listed in the left pane category section

  Scenario: Completed todo status persists across page reload
    Given a todo "Done task" has been marked as completed
    When the user reloads the page
    Then "Done task" is shown with completed status in the center pane

  Scenario: Deleted todo does not reappear after page reload
    Given a todo "Old task" was created and then deleted
    When the user reloads the page
    Then "Old task" does not appear in the center pane

  Scenario: Active filters persist across page reload
    Given the user has the "Work" category filter and "High" priority filter active
    When the user reloads the page
    Then the "Work" category filter and "High" priority filter are still active
    And the center pane shows only todos matching those filters
```

## Definition of Done

- [ ] All Gherkin scenarios have passing step implementations
- [ ] Unit tests written and passing for all domain logic (category CRUD, todo CRUD, filter logic, persistence)
- [ ] Component tests written and passing for all three panes
- [ ] Integration tests written and passing for filter combinations and calendar interaction
- [ ] Frosted-glass visual style implemented in native CSS (no third-party glass library)
- [ ] localStorage read/write is decoupled from UI components (repository pattern or equivalent)
- [ ] A11y audit passed (keyboard navigation through panes, ARIA labels on interactive elements)
- [ ] Code reviewed and approved
- [ ] No cross-domain imports; domain logic has zero UI framework imports
