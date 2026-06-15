import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('create category → appears in left pane', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill('Errands')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Errands')).toBeVisible()
})

test('duplicate name → toast shown, not added', async ({ page }) => {
  await page.goto('/')
  // Add first
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill('Work')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('list', { name: /categories/i }).getByText('Work')).toBeVisible()

  // Try to add duplicate
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill('Work')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText(/already exists/i)
})

test('inline rename → new name reflected', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill('Projects')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('list', { name: /categories/i }).getByText('Projects')).toBeVisible()

  // Rename — click the rename button (first user category = first rename button)
  await page.getByRole('button', { name: /rename/i }).first().click()
  const input = page.getByRole('textbox').first()
  await expect(input).toBeVisible()
  await input.clear()
  await input.fill('Side Projects')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('list', { name: /categories/i }).getByText('Side Projects')).toBeVisible()
  // "Projects" alone should not appear as its own label (only "Side Projects" now)
  await expect(page.getByTestId(/category-label-cat-/)).toHaveText('Side Projects')
})

test('delete empty category → removed', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill('Temporary')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Temporary')).toBeVisible()

  await page.getByRole('button', { name: /delete/i }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /delete/i }).click()
  await expect(page.getByText('Temporary')).not.toBeVisible()
})

test('delete category with todos → migration dialog mentions Uncategorized', async ({ page }) => {
  await page.goto('/')
  // Create category
  await page.getByRole('button', { name: /add category/i }).click()
  await page.getByPlaceholder(/category name/i).fill('ToDelete')
  await page.keyboard.press('Enter')
  await expect(page.getByText('ToDelete')).toBeVisible()

  // Create todo in that category
  await page.getByRole('button', { name: /new todo/i }).click()
  const createDialog = page.getByRole('dialog')
  await createDialog.getByLabel(/title/i).fill('Orphan task')
  // Wait for the category option to appear in the select
  await expect(createDialog.getByRole('combobox', { name: /category/i }).locator('option', { hasText: 'ToDelete' })).toBeAttached()
  await createDialog.getByLabel(/category/i).selectOption({ label: 'ToDelete' })
  await createDialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Orphan task')).toBeVisible()

  // Delete the category (first delete button is for the user category)
  await page.getByRole('button', { name: /delete/i }).first().click()
  const confirmDialog = page.getByRole('dialog')
  await expect(confirmDialog).toContainText(/todo/i)
  await expect(confirmDialog).toContainText(/uncategorized/i)
  await confirmDialog.getByRole('button', { name: /delete/i }).click()
  await expect(page.getByText('ToDelete')).not.toBeVisible()
})

test('Uncategorized: no rename/delete controls visible', async ({ page }) => {
  await page.goto('/')
  // Use the real system-uncategorized id
  const uncategorizedItem = page.getByTestId('category-item-system-uncategorized')
  await expect(uncategorizedItem).toBeVisible()
  await expect(uncategorizedItem.getByRole('button', { name: /rename/i })).not.toBeVisible()
  await expect(uncategorizedItem.getByRole('button', { name: /delete/i })).not.toBeVisible()
})
