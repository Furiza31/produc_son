import { expect, test } from '@playwright/test'

const path = '/fr/voix-off-postproduction'

test('Deux homonymes restent distinctes après rechargement et retrait', async ({ page }) => {
  await page.goto(path)
  const voices = page.locator('#voices')
  await voices.getByRole('searchbox').fill(' laURa ')
  const first = voices.getByRole('button', { name: /Ajouter ou retirer.*Laura · 14/ })
  const second = voices.getByRole('button', { name: /Ajouter ou retirer.*Laura · 37/ })
  await first.click()
  await second.click()
  await page.reload()
  await voices.getByRole('button', { name: /Favoris \(2\)/ }).click()
  await expect(first).toHaveAttribute('aria-pressed', 'true')
  await expect(second).toHaveAttribute('aria-pressed', 'true')
  await first.click()
  await expect(first).toHaveCount(0)
  await voices.getByRole('link', { name: /Demander un devis/ }).click()
  await expect(page).toHaveURL(url => url.pathname === '/fr/contact' && url.searchParams.get('voices') === 'v37')
  await expect(page.getByRole('main')).toContainText('Laura · 37')
  await expect(page.getByRole('main')).not.toContainText('Laura · 14')
})

test('Un stockage de session illisible ne bloque pas une nouvelle sélection', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('voice-list', '{'))
  await page.goto(path)
  const voices = page.locator('#voices')
  await voices.getByRole('searchbox').fill('liya')
  await voices.getByRole('button', { name: /Ajouter ou retirer.*Liya/ }).click()
  await expect(voices.getByRole('button', { name: /Favoris/ })).toContainText('(1)')
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('voice-list') ?? '[]'))).toEqual(['v12'])
})

test('Les favoris fonctionnent en mémoire si le navigateur refuse le stockage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new DOMException('Storage disabled', 'SecurityError')
      },
    })
  })
  await page.goto(path)
  const voices = page.locator('#voices')
  await voices.getByRole('searchbox').fill('veronique')
  await voices.getByRole('button', { name: /Ajouter ou retirer.*Véronique/ }).click()
  await voices.getByRole('searchbox').clear()
  await voices.getByRole('button', { name: /Favoris/ }).click()
  await expect(voices.getByRole('button', { name: /Ajouter ou retirer.*Véronique/ })).toHaveAttribute('aria-pressed', 'true')
  await voices.getByRole('link', { name: /Demander un devis/ }).click()
  await expect(page.getByRole('main')).toContainText('Voix sélectionnées : Véronique')
})

test('La recherche musicale réinitialise la pagination sans toucher au casting', async ({ page }) => {
  await page.goto(path)
  const voices = page.locator('#voices')
  const library = page.locator('#library')
  await voices.getByRole('searchbox').fill('Raquel')
  await library.getByRole('button', { name: /Afficher la suite/ }).click()
  await expect(library.getByRole('link')).toHaveCount(20)
  await library.getByRole('searchbox').fill('101')
  await expect(library.getByRole('link')).toHaveCount(1)
  await library.getByRole('searchbox').clear()
  await expect(library.getByRole('link')).toHaveCount(10)
  await expect(voices.getByRole('searchbox')).toHaveValue('Raquel')
  await expect(voices.getByRole('button', { name: /Ajouter ou retirer.*Raquel/ })).toBeVisible()
})
