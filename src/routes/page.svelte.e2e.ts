import { expect, test } from '@playwright/test'

test('FR → EN → FR', async ({ page }) => {
  await page.goto('/fr?source=studio')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await expect(page.getByRole('heading')).toContainText('Produc’son')
  await page.getByText('English').click()
  await expect(page).toHaveURL('/en?source=studio')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByText('Contact the studio')).toBeVisible()
  await page.getByText('Français').click()
  await expect(page).toHaveURL('/fr?source=studio')
})

test('Accueil mobile et ressources locales', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  const external: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).hostname !== '127.0.0.1')
      external.push(request.url())
  })
  await page.goto('/')
  await expect(page.getByText('Contacter le studio')).toBeVisible()
  await page.locator('img').evaluate(img => (img as HTMLImageElement).decode())
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375)
  expect(external).toEqual([])
})
