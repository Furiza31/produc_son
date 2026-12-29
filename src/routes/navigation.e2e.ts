import { expect, test } from '@playwright/test'

test('Le changement de langue conserve la section et les paramètres', async ({ page }) => {
  await page.goto('/fr/musique?source=studio#gear')
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/en/music?source=studio#gear')
  await expect(page.locator('#gear')).toBeInViewport()
  await expect(page.locator('nav [aria-current=page]')).toHaveText('Music')
  await page.getByRole('link', { name: 'Français' }).click()
  await expect(page).toHaveURL('/fr/musique?source=studio#gear')
})

test('Retour et avance restaurent la rubrique active', async ({ page }) => {
  await page.goto('/fr')
  const nav = page.getByRole('navigation')
  await nav.getByRole('link', { name: 'Formations' }).click()
  await expect(page).toHaveURL('/fr/formations')
  await nav.getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL('/fr/contact')
  await page.goBack()
  await expect(nav.locator('[aria-current=page]')).toHaveText('Formations')
  await expect(page.locator('#courses')).toBeVisible()
  await page.goForward()
  await expect(nav.locator('[aria-current=page]')).toHaveText('Contact')
  await expect(page.locator('main a[href^="mailto:"]')).toBeVisible()
})

test('Le lien d’évitement est la première destination au clavier', async ({ page }) => {
  await page.goto('/fr')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/fr#main')
  await page.keyboard.press('Tab')
  await expect(page.locator('main a').first()).toBeFocused()
})

test('Une adresse inexistante renvoie une 404 et permet de revenir au studio', async ({ page }) => {
  const response = await page.goto('/en/missing-page')
  expect(response?.status()).toBe(404)
  await page.getByRole('navigation').getByRole('link', { name: 'The studio' }).click()
  await expect(page).toHaveURL('/en')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Produc’son')
})

test.describe('Rendu serveur', () => {
  test.use({ javaScriptEnabled: false })

  test('Les liens de langue et les métadonnées ciblent les bonnes pages', async ({ page, baseURL }) => {
    await page.goto('/en/voice-over-post-production?source=studio')
    await expect(page).toHaveTitle(/Voice-over & Post-production/)
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /Toulouse|studio/i)
    for (const [lang, path] of [
      ['fr', '/fr/voix-off-postproduction'],
      ['en', '/en/voice-over-post-production'],
    ]) {
      await expect(page.locator(`link[rel=alternate][hreflang=${lang}]`)).toHaveAttribute('href', baseURL + path)
    }
    await page.getByRole('link', { name: 'Français' }).click()
    await expect(page).toHaveURL('/fr/voix-off-postproduction?source=studio')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  })

  test('Sans JavaScript, les tarifs mènent au devis par e-mail', async ({ page }) => {
    await page.goto('/en/music')
    await page.locator('#rates').getByRole('link').click()
    await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', /^mailto:studioproducson@gmail\.com\?subject=Recording(&|$)/)
  })
})
