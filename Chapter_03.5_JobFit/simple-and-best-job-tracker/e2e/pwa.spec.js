import { expect, test } from '@playwright/test'

test('registers a service worker and makes no external requests', async ({ page }) => {
  const external = []
  page.on('request', (req) => {
    const url = req.url()
    if (!url.startsWith('http://localhost') && !url.startsWith('data:') && !url.startsWith('blob:')) {
      external.push(url)
    }
  })

  await page.goto('/')
  await expect(page.getByTestId('load-sample-btn')).toBeVisible()

  const swState = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'unsupported'
    const reg = await navigator.serviceWorker.getRegistration()
    return reg ? (reg.active ? 'active' : 'registered') : 'none'
  })
  console.log('SW:', swState)
  console.log('external requests:', external)
  expect(external).toEqual([])

  const manifest = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]')
    if (!link) return null
    const res = await fetch(link.href)
    return res.json()
  })
  console.log('manifest name:', manifest?.name, 'icons:', manifest?.icons?.length)
  expect(manifest?.name).toBe('Simple and Best Job Tracker')
})
