import { expect, test } from '@playwright/test'

async function startWithSamples(page) {
  await page.goto('/')
  await page.getByTestId('load-sample-btn').click()
  await expect(page.getByText(/Loaded 13 sample jobs/)).toBeVisible()
}

async function cardCount(page, status) {
  return page
    .getByTestId(`column-${status}`)
    .getByTestId('job-card')
    .count()
}

/**
 * dnd-kit uses a pointer sensor, so simulate a real mouse drag:
 * press on the card, move in steps to trigger activation, then release.
 */
async function dragCardTo(page, source, target) {
  const from = await source.boundingBox()
  const to = await target.boundingBox()
  if (!from || !to) throw new Error('Missing drag bounds')
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + from.width / 2 + 12, from.y + from.height / 2 + 12, {
    steps: 5,
  })
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 15 })
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 })
  await page.mouse.up()
}

test.beforeEach(async ({ page }) => {
  await startWithSamples(page)
})

test('loads sample data across all six columns', async ({ page }) => {
  expect(await cardCount(page, 'wishlist')).toBe(2)
  expect(await cardCount(page, 'applied')).toBe(3)
  expect(await cardCount(page, 'followup')).toBe(2)
  expect(await cardCount(page, 'interview')).toBe(3)
  expect(await cardCount(page, 'offer')).toBe(1)
  expect(await cardCount(page, 'rejected')).toBe(2)
})

test('adds a new job', async ({ page }) => {
  await page.getByTestId('add-job-btn').click()
  await page.getByLabel('Company').fill('Nova Test Co')
  await page.getByLabel('Role').fill('Automation Engineer')
  await page.getByTestId('save-job-btn').click()
  await expect(page.getByText('Nova Test Co')).toBeVisible()
  await expect(page.getByTestId('column-wishlist').getByTestId('job-card')).toHaveCount(3)
})

test('search filters across columns', async ({ page }) => {
  await page.getByTestId('search-input').fill('SDET')
  const cards = page.getByTestId('job-card')
  await expect(cards.first()).toBeVisible()
  const texts = await cards.allInnerTexts()
  expect(texts.every((t) => /SDET/i.test(t))).toBe(true)
})

test('deletes a card and undo restores it', async ({ page }) => {
  const target = page.getByTestId('column-wishlist').getByTestId('job-card').first()
  const before = await cardCount(page, 'wishlist')
  await target.hover()
  await target.getByRole('button', { name: /^Delete / }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByTestId('column-wishlist').getByTestId('job-card')).toHaveCount(
    before - 1,
  )
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByTestId('column-wishlist').getByTestId('job-card')).toHaveCount(
    before,
  )
})

test('shows a source-aware link for a Naukri job', async ({ page }) => {
  await page.getByTestId('add-job-btn').click()
  await page.getByLabel('Company').fill('Accenture')
  await page.getByLabel('Role').fill('Test Engineer')
  await page
    .getByLabel('Job posting URL')
    .fill('https://www.naukri.com/job-listings-accenture-test-engineer-1')

  // Pasting a recognised URL auto-selects the matching Source.
  await expect(page.getByLabel('Source')).toHaveValue('Naukri')

  await page.getByTestId('save-job-btn').click()

  const card = page.getByTestId('job-card').filter({ hasText: 'Accenture' })
  const link = card.getByTestId('job-link')
  await expect(link).toHaveAttribute(
    'href',
    'https://www.naukri.com/job-listings-accenture-test-engineer-1',
  )
  await expect(link).toHaveAttribute(
    'aria-label',
    'Open Accenture posting on Naukri',
  )
  // The icon is Naukri, not LinkedIn.
  await expect(link.locator('rect')).toHaveCount(1)

  await card.getByRole('button', { name: /Open details/ }).click()
  await expect(page.getByRole('link', { name: /Open Naukri posting/ })).toBeVisible()
})

test('keeps a LinkedIn source for a LinkedIn URL', async ({ page }) => {
  const card = page.getByTestId('job-card').filter({ hasText: 'Nimbus Labs' })
  const link = card.getByTestId('job-link')
  await expect(link).toHaveAttribute(
    'aria-label',
    'Open Nimbus Labs posting on LinkedIn',
  )

  await card.getByRole('button', { name: /Open details/ }).click()
  await expect(
    page.getByRole('link', { name: /Open LinkedIn posting/ }),
  ).toBeVisible()
})

test('shows the Naukri icon for a sample card sourced from Naukri', async ({
  page,
}) => {
  const card = page.getByTestId('job-card').filter({ hasText: 'Zephyr Cloud' })
  await expect(card.getByTestId('job-link')).toHaveAttribute(
    'aria-label',
    'Open Zephyr Cloud posting on Naukri',
  )
  await card.getByRole('button', { name: /Open details/ }).click()
  await expect(
    page.getByRole('link', { name: /Open Naukri posting/ }),
  ).toBeVisible()
})

test('moves a card between columns', async ({ page }) => {
  const card = page
    .getByTestId('column-wishlist')
    .getByTestId('job-card')
    .filter({ hasText: 'Nimbus Labs' })
  const target = page.getByTestId('column-applied')
  await dragCardTo(page, card.getByTestId('drag-handle'), target)
  await expect(
    page
      .getByTestId('column-applied')
      .getByTestId('job-card')
      .filter({ hasText: 'Nimbus Labs' }),
  ).toBeVisible()
})

test('moves a card using the keyboard alone', async ({ page }) => {
  const handle = page
    .getByTestId('column-wishlist')
    .getByTestId('job-card')
    .filter({ hasText: 'Nimbus Labs' })
    .getByTestId('drag-handle')
  await handle.focus()
  await page.waitForTimeout(150)
  await handle.press('Space') // pick up
  await page.waitForTimeout(250)
  await handle.press('ArrowRight') // jump to next column
  await page.waitForTimeout(250)
  await handle.press('Space') // drop
  await expect(
    page
      .getByTestId('column-applied')
      .getByTestId('job-card')
      .filter({ hasText: 'Nimbus Labs' }),
  ).toBeVisible()
})
