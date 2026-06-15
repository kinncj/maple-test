import { test, expect } from '@playwright/test'

/** Helper: navigate calendar to target YYYY-MM */
async function navigateTo(page: import('@playwright/test').Page, targetYear: number, targetMonth: number) {
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
  let attempts = 0
  const targetMonthName = MONTHS[targetMonth]
  const targetRegex = new RegExp(`${targetMonthName}\\s+${targetYear}`, 'i')
  while (!(await page.getByText(targetRegex).count()) && attempts < 24) {
    const label = await page.getByText(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}/i).first().textContent()
    if (!label) break
    const [month, year] = label.trim().split(/\s+/)
    const monthNum = MONTHS.indexOf(month)
    const yearNum = parseInt(year)
    if (yearNum < targetYear || (yearNum === targetYear && monthNum < targetMonth)) {
      await page.getByRole('button', { name: /next month/i }).click()
    } else {
      await page.getByRole('button', { name: /previous month/i }).click()
    }
    attempts++
  }
}

/** Helper: create a todo via the modal, scoped inside dialog */
async function createTodo(page: import('@playwright/test').Page, title: string, dueDate?: string) {
  await page.getByRole('button', { name: /new todo/i }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/title/i).fill(title)
  if (dueDate) {
    await dialog.getByLabel(/due date/i).fill(dueDate)
  }
  await dialog.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText(title)).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('calendar shows current month label', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}/i)).toBeVisible()
})

test('navigate to next month changes the month label', async ({ page }) => {
  await page.goto('/')
  const label = page.getByText(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}/i).first()
  const initialLabel = await label.textContent()

  await page.getByRole('button', { name: /next month/i }).click()
  const nextLabel = await label.textContent()
  expect(nextLabel).not.toBe(initialLabel)
})

test('navigate to previous month changes the month label', async ({ page }) => {
  await page.goto('/')
  const label = page.getByText(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}/i).first()
  const initialLabel = await label.textContent()

  await page.getByRole('button', { name: /previous month/i }).click()
  const prevLabel = await label.textContent()
  expect(prevLabel).not.toBe(initialLabel)
})

test('todos with due dates show dot markers on calendar', async ({ page }) => {
  await page.goto('/')
  await createTodo(page, 'Has due date', '2026-06-20')
  await navigateTo(page, 2026, 5) // June = index 5
  await expect(page.getByTestId('calendar-day-2026-06-20')).toBeVisible()
  await expect(page.getByTestId('calendar-day-2026-06-20').getByTestId('dot-marker')).toBeVisible()
})

test('click date → center pane filtered', async ({ page }) => {
  await page.goto('/')
  await createTodo(page, 'June task', '2026-06-20')
  await createTodo(page, 'No date task')

  await navigateTo(page, 2026, 5)
  await page.getByTestId('calendar-day-2026-06-20').click()
  await expect(page.getByText('June task')).toBeVisible()
  await expect(page.getByText('No date task')).not.toBeVisible()
})

test('click same date again → deselects, shows all todos', async ({ page }) => {
  await page.goto('/')
  await createTodo(page, 'June task', '2026-06-20')
  await createTodo(page, 'No date task')

  await navigateTo(page, 2026, 5)
  const dayCell = page.getByTestId('calendar-day-2026-06-20')
  await dayCell.click()
  await expect(page.getByText('No date task')).not.toBeVisible()

  // Click again to deselect
  await dayCell.click()
  await expect(page.getByText('June task')).toBeVisible()
  await expect(page.getByText('No date task')).toBeVisible()
})

test('navigate to next month → date filter cleared', async ({ page }) => {
  await page.goto('/')
  await createTodo(page, 'June task', '2026-06-20')
  await createTodo(page, 'No date task')

  await navigateTo(page, 2026, 5)
  await page.getByTestId('calendar-day-2026-06-20').click()
  await expect(page.getByText('No date task')).not.toBeVisible()

  // Navigate away — filter should clear
  await page.getByRole('button', { name: /next month/i }).click()
  await expect(page.getByText('June task')).toBeVisible()
  await expect(page.getByText('No date task')).toBeVisible()
})
