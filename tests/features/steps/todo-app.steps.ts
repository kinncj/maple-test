/**
 * Step definitions for todo-app.feature
 * Framework: Playwright Test with @cucumber/cucumber-style step mapping
 *
 * These are STUBS — each step throws a pending error until implemented.
 * Run: make test-features-scaffold to regenerate this file.
 *
 * Pattern: Each step uses the Playwright Page object injected via fixture.
 * Actual Playwright calls mirror the patterns in tests/e2e/*.spec.ts.
 */

import { Page, expect } from '@playwright/test'

// ─── World (shared state across steps) ────────────────────────────────────────

export class TodoWorld {
  constructor(public page: Page) {}
}

// ─── Step implementation registry ─────────────────────────────────────────────
// Steps are organized by category matching the feature file sections.

// BACKGROUND

export async function givenAppLoaded(page: Page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
}

export async function givenLocalStorageEmpty(page: Page) {
  await page.evaluate(() => localStorage.clear())
}

export async function givenThreePaneLayoutVisible(page: Page) {
  // Stub: verify layout is visible
  throw new Error('Step not implemented: 3-pane layout is visible')
}

// LAYOUT

export async function thenLeftPaneVisible(page: Page) {
  // Left pane content — Categories section
  await expect(page.getByText(/categories/i)).toBeVisible()
  // Filters section
  await expect(page.getByRole('radio', { name: /all/i })).toBeVisible()
}

export async function thenCenterPaneVisible(page: Page) {
  await expect(page.getByRole('button', { name: /new todo/i })).toBeVisible()
}

export async function thenRightPaneVisible(page: Page) {
  await expect(page.getByRole('button', { name: /next month/i })).toBeVisible()
}

export async function thenEmptyStateNoTodos(page: Page) {
  await expect(page.getByText(/no todos yet/i)).toBeVisible()
  await expect(page.getByText(/create one to get started/i)).toBeVisible()
}

// CATEGORY MANAGEMENT

export async function whenClickAddCategory(page: Page) {
  await page.getByRole('button', { name: /add category/i }).click()
}

export async function whenEnterCategoryName(page: Page, name: string) {
  await page.getByPlaceholder(/category name/i).fill(name)
}

export async function whenConfirmByEnter(page: Page) {
  await page.keyboard.press('Enter')
}

export async function thenCategoryAppearsInList(page: Page, name: string) {
  await expect(page.getByRole('list', { name: /categories/i }).getByText(name)).toBeVisible()
}

export async function givenCategoryExists(page: Page, name: string) {
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill(name)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('list', { name: /categories/i }).getByText(name)).toBeVisible()
}

export async function whenAttemptDuplicateCategory(page: Page, name: string) {
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill(name)
  await page.keyboard.press('Enter')
}

export async function thenDuplicateErrorShown(page: Page) {
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText(/already exists/i)
}

export async function whenRenameCategory(page: Page, oldName: string, newName: string) {
  // Click rename button for the category
  await page.getByRole('button', { name: /rename/i }).first().click()
  const input = page.getByRole('textbox').first()
  await input.clear()
  await input.fill(newName)
  await page.keyboard.press('Enter')
}

export async function whenDeleteCategory(page: Page, name: string) {
  await page.getByRole('button', { name: /delete/i }).first().click()
}

export async function whenConfirmDeletion(page: Page) {
  await page.getByRole('dialog').getByRole('button', { name: /delete/i }).click()
}

export async function whenCancelDeletion(page: Page) {
  await page.getByRole('dialog').getByRole('button', { name: /cancel/i }).click()
}

export async function thenCategoryRemovedFromList(page: Page, name: string) {
  await expect(page.getByText(name)).not.toBeVisible()
}

export async function thenCategoryRemainsInList(page: Page, name: string) {
  await expect(page.getByRole('list', { name: /categories/i }).getByText(name)).toBeVisible()
}

// TODO CRUD

export async function whenClickNewTodo(page: Page) {
  await page.getByRole('button', { name: /new todo/i }).click()
}

export async function whenEnterTodoTitle(page: Page, title: string) {
  await page.getByRole('dialog').getByLabel(/title/i).fill(title)
}

export async function whenEnterTodoDescription(page: Page, desc: string) {
  await page.getByRole('dialog').getByLabel(/description/i).fill(desc)
}

export async function whenSelectCategory(page: Page, category: string) {
  await page.getByRole('dialog').getByLabel(/category/i).selectOption({ label: category })
}

export async function whenSetPriority(page: Page, priority: string) {
  await page.getByRole('dialog').getByLabel(/priority/i).selectOption(priority.toLowerCase())
}

export async function whenSetDueDate(page: Page, date: string) {
  await page.getByRole('dialog').getByLabel(/due date/i).fill(date)
}

export async function whenClickSave(page: Page) {
  await page.getByRole('dialog').getByRole('button', { name: /save/i }).click()
}

export async function thenTodoAppearsInList(page: Page, title: string) {
  await expect(page.getByText(title)).toBeVisible()
}

export async function thenTodoNotInList(page: Page, title: string) {
  await expect(page.getByText(title)).not.toBeVisible()
}

export async function givenTodoExists(page: Page, title: string) {
  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill(title)
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText(title)).toBeVisible()
}

export async function whenEditTodo(page: Page, title: string) {
  const card = page.locator('[data-testid^="todo-card-"]').filter({ hasText: title })
  await card.getByRole('button', { name: /edit/i }).click()
}

export async function whenDeleteTodo(page: Page, title: string) {
  const card = page.locator('[data-testid^="todo-card-"]').filter({ hasText: title })
  await card.getByRole('button', { name: /delete/i }).click()
}

export async function whenToggleTodo(page: Page, title: string) {
  const card = page.locator('[data-testid^="todo-card-"]').filter({ hasText: title })
  await card.getByRole('checkbox').click()
}

export async function thenTodoIsCompleted(page: Page, title: string) {
  const card = page.locator('[data-testid^="todo-card-"]').filter({ hasText: title })
  await expect(card.getByRole('checkbox')).toBeChecked()
}

export async function thenTodoIsActive(page: Page, title: string) {
  const card = page.locator('[data-testid^="todo-card-"]').filter({ hasText: title })
  await expect(card.getByRole('checkbox')).not.toBeChecked()
}

export async function thenValidationErrorShown(page: Page, message: string) {
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText(new RegExp(message, 'i'))
}

// FILTERING

export async function whenSelectStatusFilter(page: Page, status: string) {
  await page.getByRole('radio', { name: new RegExp(status, 'i') }).click()
}

export async function whenSelectPriorityFilter(page: Page, priority: string) {
  await page.getByRole('combobox', { name: /priority/i }).selectOption(priority.toLowerCase())
}

export async function whenSelectDueDateFilter(page: Page, filter: string) {
  await page.getByRole('combobox', { name: /due date/i }).selectOption({ label: filter })
}

export async function whenClickCategoryFilter(page: Page, name: string) {
  const categoryList = page.getByRole('list', { name: /categories/i })
  await categoryList.getByText(name).click()
}

export async function whenClickClearFilters(page: Page) {
  await page.getByRole('button', { name: /clear filters/i }).click()
}

export async function thenOnlyTodosVisible(page: Page, titles: string[]) {
  for (const title of titles) {
    await expect(page.getByText(title)).toBeVisible()
  }
}

export async function thenTodosNotVisible(page: Page, titles: string[]) {
  for (const title of titles) {
    await expect(page.getByText(title)).not.toBeVisible()
  }
}

export async function thenFilterEmptyState(page: Page) {
  await expect(page.getByText(/no todos match/i)).toBeVisible()
}

// CALENDAR

export async function thenCalendarShowsMonth(page: Page, monthYear: string) {
  await expect(page.getByText(new RegExp(monthYear, 'i'))).toBeVisible()
}

export async function thenTodayHighlighted(page: Page, day: string) {
  // Find the day cell with data-today=true
  await expect(page.locator('[data-today="true"]')).toBeVisible()
}

export async function whenClickCalendarDate(page: Page, dateIso: string) {
  await page.getByTestId(`calendar-day-${dateIso}`).click()
}

export async function thenDateHasDotMarker(page: Page, dateIso: string) {
  await expect(page.getByTestId(`calendar-day-${dateIso}`).getByTestId('dot-marker')).toBeVisible()
}

export async function thenDateIsSelected(page: Page, dateIso: string) {
  await expect(page.getByTestId(`calendar-day-${dateIso}`)).toHaveAttribute('data-selected', 'true')
}

export async function whenClickPrevMonth(page: Page) {
  await page.getByRole('button', { name: /previous month/i }).click()
}

export async function whenClickNextMonth(page: Page) {
  await page.getByRole('button', { name: /next month/i }).click()
}

// PERSISTENCE

export async function whenReloadPage(page: Page) {
  await page.reload()
}

export async function thenTodoIsVisible(page: Page, title: string) {
  await expect(page.getByText(title)).toBeVisible()
}

export async function thenTodoIsNotVisible(page: Page, title: string) {
  await expect(page.getByText(title)).not.toBeVisible()
}
