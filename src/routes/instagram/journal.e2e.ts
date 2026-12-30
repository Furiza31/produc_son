import { expect, test } from '@playwright/test'

test('Le journal signale une panne et recharge les médias depuis Instagram', async ({ page }) => {
  const image = 'https://scontent.cdninstagram.com/photo.jpg'
  const video = 'https://scontent.cdninstagram.com/video.mp4'
  const photo = { image, video: null }
  let unavailable = true
  await page.route('**/instagram/feed?*', (route) => {
    if (unavailable)
      return route.fulfill({ status: 503 })
    const older = route.request().url().endsWith('page=1')
    const post = older
      ? {
          code: 'older',
          date: '2024-01-01',
          caption: 'Studio',
          media: [photo],
        }
      : {
          code: 'recent',
          date: '2026-01-01',
          caption: 'Session',
          media: [
            photo,
            { image, video },
          ],
        }
    return route.fulfill({
      json: {
        posts: [post],
        more: !older,
      },
    })
  })
  await page.route(image, route => route.fulfill({ path: 'static/images/micro.webp', contentType: 'image/webp' }))
  await page.route(video, route => route.abort())
  await page.goto('/fr')
  await page.getByRole('navigation').getByText('Journal').click()
  await expect(page.getByRole('alert')).toContainText('momentanément indisponibles')
  await expect(page.locator('main img[src^="/instagram/"]')).toHaveCount(3)
  unavailable = false
  await page.getByRole('button', { name: 'Réessayer' }).click()
  const cards = page.locator('#posts button')
  await expect(cards).toHaveCount(1)
  await expect(cards.locator('img')).toHaveAttribute('src', image)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Voir les publications précédentes' }).click()
  await expect(cards).toHaveCount(2)
  await page.getByRole('button', { name: 'Carrousels', exact: true }).click()
  await cards.first().click()
  const modal = page.getByRole('dialog')
  await expect(modal).toBeVisible()
  await page.getByRole('button', { name: 'Média suivant' }).click()
  await expect(modal).toContainText('Ce média Instagram est indisponible')
  await page.keyboard.press('Escape')
  await expect(cards.first()).toBeFocused()
  await page.getByRole('button', { name: 'Tout', exact: true }).click()
  await page.getByRole('combobox').selectOption('2024')
  await expect(cards).toHaveCount(1)
})

test('Les squelettes du journal disparaissent même en cas de panne', async ({ page }) => {
  const pending = page.waitForRequest('**/instagram/feed?*')
  await page.route('**/instagram/feed?*', async (route) => {
    await expect(page.locator('main div.skeleton.aspect-square')).toHaveCount(3)
    await route.fulfill({ status: 503 })
  })
  await page.goto('/fr/instagram')
  await pending
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.locator('main div.skeleton')).toHaveCount(0)
})
