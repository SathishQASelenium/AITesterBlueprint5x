import { expect, test } from '@playwright/test'

test('works offline after the first load', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.getByTestId('load-sample-btn')).toBeVisible()

  // Wait for the service worker to control the page.
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker.getRegistration()
    return Boolean(reg?.active)
  })
  await page.reload()
  await expect(page.getByTestId('load-sample-btn')).toBeVisible()

  // Load sample data so we can prove data + app both work offline.
  await page.getByTestId('load-sample-btn').click()
  await expect(page.getByText(/Loaded 13 sample jobs/)).toBeVisible()

  await context.setOffline(true)
  await page.reload()

  // App shell served by the service worker.
  await expect(page.getByTestId('load-sample-btn')).toBeVisible()
  // Data persisted in IndexedDB and rendered offline.
  await expect(page.getByTestId('job-card')).toHaveCount(13)
  // Offline badge is visible.
  await expect(page.getByText('Offline', { exact: true })).toBeVisible()

  await context.setOffline(false)
})
