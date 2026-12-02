import { expect, test } from '@playwright/test'
import path from 'node:path'
import { tmpdir } from 'node:os'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  const load = page.getByTestId('load-sample-btn')
  if (await load.isVisible()) {
    await load.click()
    await page.getByText(/Loaded 13 sample jobs/).click({ trial: true }).catch(() => {})
    await page.getByRole('button', { name: 'Dismiss notification' }).click().catch(() => {})
  }
})

test('export then import restores data', async ({ page }) => {
  const downloadPromise = page.waitForEvent('download')
  await page.getByTestId('export-btn').click()
  const download = await downloadPromise
  const file = path.join(tmpdir(), `jt-${Date.now()}.json`)
  await download.saveAs(file)

  await page.getByRole('button', { name: 'Clear all data' }).click()
  await page.getByRole('button', { name: 'Clear everything' }).click()
  await expect(page.getByTestId('job-card')).toHaveCount(0)

  await page.getByTestId('import-btn').click()
  await page.locator('input[type="file"]').setInputFiles(file)
  await expect(page.getByText(/13 jobs found/)).toBeVisible()
  await page.getByRole('button', { name: 'Merge by id' }).click()
  await expect(page.getByTestId('job-card')).toHaveCount(13)
})
