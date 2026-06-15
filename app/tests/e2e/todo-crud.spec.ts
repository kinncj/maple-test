import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Clear localStorage before each test for isolation
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('create todo with title only → appears in list', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Buy oat milk')
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Buy oat milk')).toBeVisible()
})

test('create todo with all fields → title/priority/due-date visible on card', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Full task')
  await dialog.getByLabel(/priority/i).selectOption('high')
  await dialog.getByLabel(/due date/i).fill('2026-07-15')
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Full task')).toBeVisible()
  // Priority badge — scoped to the todo card to avoid matching the select option
  const fullTaskCard = page.locator('[data-testid^="todo-card-"]').filter({ hasText: 'Full task' })
  await expect(fullTaskCard.getByText(/high/i)).toBeVisible()
  await expect(page.getByText(/jul 15, 2026/i)).toBeVisible()
})

test('title required → validation error shown, no todo created', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  // leave title blank
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText(/title.*required/i)
  // dialog still open
  await expect(dialog).toBeVisible()
})

test('edit todo → changes reflected in list', async ({ page }) => {
  await page.goto('/')
  // Create first
  await page.getByRole('button', { name: /new todo/i }).click()
  let dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Original title')
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Original title')).toBeVisible()

  // Edit
  await page.getByRole('button', { name: /edit/i }).first().click()
  dialog = page.getByRole('dialog')
  const titleInput = dialog.getByLabel(/title/i)
  await titleInput.clear()
  await titleInput.fill('Updated title')
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Updated title')).toBeVisible()
  await expect(page.getByText('Original title')).not.toBeVisible()
})

test('complete todo → checkbox checked', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Task to complete')
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Task to complete')).toBeVisible()

  const checkbox = page.getByRole('checkbox').first()
  await checkbox.click()
  await expect(checkbox).toBeChecked()
})

test('unmark completed → active state restored', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill('Toggle task')
  await dialog.getByRole('button', { name: /save/i }).click()

  const checkbox = page.getByRole('checkbox').first()
  await checkbox.click()
  await expect(checkbox).toBeChecked()
  await checkbox.click()
  await expect(checkbox).not.toBeChecked()
})

test('delete todo → confirm dialog → removed from list', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /new todo/i }).click()
  const createDialog = page.getByRole('dialog')
  await createDialog.getByLabel(/title/i).fill('Delete me')
  await createDialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Delete me')).toBeVisible()

  await page.getByRole('button', { name: /delete/i }).first().click()
  const confirmDialog = page.getByRole('dialog')
  await expect(confirmDialog).toBeVisible()
  await confirmDialog.getByRole('button', { name: /delete/i }).click()
  await expect(page.getByText('Delete me')).not.toBeVisible()
})

test('cancel delete → todo remains', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /new todo/i }).click()
  const createDialog = page.getByRole('dialog')
  await createDialog.getByLabel(/title/i).fill('Stay alive')
  await createDialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Stay alive')).toBeVisible()

  await page.getByRole('button', { name: /delete/i }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /cancel/i }).click()
  await expect(page.getByText('Stay alive')).toBeVisible()
})
