import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()

  // Seed: one active todo
  await page.getByRole('button', { name: /new todo/i }).click()
  let dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Active task')
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Active task')).toBeVisible()

  // Seed: one high-priority todo that will be completed
  await page.getByRole('button', { name: /new todo/i }).click()
  dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Done task')
  await dialog.getByLabel(/priority/i).selectOption('high')
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Done task')).toBeVisible()

  // Complete the "Done task" todo — find it by the card that contains its title
  // After toggling, aria-label changes from "as completed" to "as active" — check the card instead
  await expect(page.getByText('Done task')).toBeVisible()
  // Find checkbox within the card containing "Done task"
  const doneTaskCard = page.locator('[data-testid^="todo-card-"]').filter({ hasText: 'Done task' })
  const doneCheckbox = doneTaskCard.getByRole('checkbox')
  await doneCheckbox.click()
  await expect(doneCheckbox).toBeChecked()
})

test('status filter: active shows only active todos', async ({ page }) => {
  await page.getByRole('radio', { name: /active/i }).click()
  await expect(page.getByText('Active task')).toBeVisible()
  await expect(page.getByText('Done task')).not.toBeVisible()
})

test('status filter: completed shows only completed todos', async ({ page }) => {
  await page.getByRole('radio', { name: /completed/i }).click()
  await expect(page.getByText('Done task')).toBeVisible()
  await expect(page.getByText('Active task')).not.toBeVisible()
})

test('status filter: all shows all todos', async ({ page }) => {
  await page.getByRole('radio', { name: /active/i }).click()
  await page.getByRole('radio', { name: /all/i }).click()
  await expect(page.getByText('Active task')).toBeVisible()
  await expect(page.getByText('Done task')).toBeVisible()
})

test('priority filter: high only shows high priority todos', async ({ page }) => {
  await page.getByRole('combobox', { name: /priority/i }).selectOption('high')
  await expect(page.getByText('Done task')).toBeVisible()
  await expect(page.getByText('Active task')).not.toBeVisible()
})

test('Clear Filters shows all todos', async ({ page }) => {
  await page.getByRole('radio', { name: /active/i }).click()
  await expect(page.getByText('Done task')).not.toBeVisible()
  await page.getByRole('button', { name: /clear filters/i }).click()
  await expect(page.getByText('Done task')).toBeVisible()
  await expect(page.getByText('Active task')).toBeVisible()
})

test('reload page → filters still active (localStorage persistence)', async ({ page }) => {
  await page.getByRole('radio', { name: /active/i }).click()
  await expect(page.getByText('Done task')).not.toBeVisible()

  // Reload preserving localStorage
  await page.reload()
  await expect(page.getByRole('radio', { name: /active/i })).toBeChecked()
  await expect(page.getByText('Done task')).not.toBeVisible()
  await expect(page.getByText('Active task')).toBeVisible()
})

test('category click filters center pane', async ({ page }) => {
  // Create a category and assign a todo to it
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill('Work')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Work')).toBeVisible()

  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Work task')
  await dialog.getByLabel(/category/i).selectOption({ label: 'Work' })
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Work task')).toBeVisible()

  // Click category label in the list to filter — find the span with exact text "Work"
  // The category labels are inside role="list" aria-label="Categories"
  const categoryList = page.getByRole('list', { name: /categories/i })
  await categoryList.getByText('Work').click()
  await expect(page.getByText('Work task')).toBeVisible()
  await expect(page.getByText('Active task')).not.toBeVisible()
})
