import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

async function readEmail(page: Page) {
  const link = page.getByRole('main').getByRole('link', { name: 'studioproducson@gmail.com' })
  await expect(link).toBeVisible()
  const url = new URL(await link.getAttribute('href') ?? '')
  expect(url.protocol).toBe('mailto:')
  expect(url.pathname).toBe('studioproducson@gmail.com')
  return url.searchParams
}

test('Formulaire et contact direct sans paramètre', async ({ page }) => {
  await page.goto('/fr/contact')
  await expect(page.locator('form')).toHaveCount(1)
  expect((await readEmail(page)).size).toBe(0)
  await expect(page.getByRole('main').getByRole('link', { name: '05 34 31 56 82' })).toHaveAttribute('href', 'tel:+33534315682')
})

test('Une référence inconnue ne modifie pas le courriel', async ({ page }) => {
  await page.goto('/fr/contact?topic=test%0Acc%3Aautre&ref=inconnu&voices=zzz&kind=bad')
  expect((await readEmail(page)).size).toBe(0)
})

test('Sélection de voix et devis bilingue', async ({ page }) => {
  await page.goto('/fr/voix-off-postproduction')
  const voices = page.locator('#voices')
  await voices.getByRole('searchbox').fill('raquel')
  await voices.getByRole('button', { name: /Ajouter ou retirer.*Raquel/ }).click()
  await voices.getByLabel('Langue souhaitée').selectOption('uk')
  await voices.getByLabel('Type de voix').selectOption('female')
  await voices.getByRole('link', { name: /Demander un devis/ }).click()
  const fr = await readEmail(page)
  expect(fr.get('subject')).toBe('Voix off')
  expect(fr.get('body')).toContain('Raquel\nAnglais britannique\nVoix féminine')
  await page.getByText('English').click()
  await expect(page).toHaveURL(/\/en\/contact\?topic=voice/)
  const en = await readEmail(page)
  expect(en.get('subject')).toBe('Voice-over')
  expect(en.get('body')).toContain('Raquel\nBritish English\nFemale voice')
  await page.getByRole('navigation').getByText('Voice-over & Post-production').click()
  await page.getByRole('button', { name: /Favourites/ }).click()
  const favorite = page.getByRole('button', { name: /Toggle favourite · Raquel/ })
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await favorite.click()
  await expect(voices).toContainText('No matches')
})

test('Formation sélectionnée dans le courriel', async ({ page }) => {
  await page.goto('/fr/formations')
  const course = page.locator('#courses details').first()
  await course.locator('summary').click()
  await course.getByRole('link').click()
  const mail = await readEmail(page)
  expect(mail.get('subject')).toBe('Formation')
  expect(mail.get('body')).toBe('Technicien du son')
})

test('Demande d’extrait avec le signe plus dans le titre', async ({ page }) => {
  await page.goto('/fr/voix-off-postproduction')
  await page.locator('#phone').getByRole('link').first().click()
  expect((await readEmail(page)).get('body')).toContain('Canal+')
})

test('Recherche et demande d’une référence musicale', async ({ page }) => {
  await page.goto('/en/voice-over-post-production')
  const library = page.locator('#library')
  await library.getByRole('searchbox').fill('101')
  await library.getByRole('link', { name: /Request sample/ }).click()
  expect((await readEmail(page)).get('body')).toContain('101')
})

test('Devis depuis les tarifs du studio', async ({ page }) => {
  await page.goto('/fr/musique')
  await page.locator('#rates').getByRole('link').click()
  expect((await readEmail(page)).get('subject')).toBe('Enregistrement')
})

test('Une formation sur mesure ouvre un brouillon en anglais', async ({ page }) => {
  await page.goto('/en/training')
  const custom = page.locator('section').filter({
    has: page.getByRole('heading', { name: 'Bespoke training' }),
  })
  await custom.getByRole('link', { name: 'Request information' }).click()
  const email = await readEmail(page)
  expect(email.get('subject')).toBe('Training')
  expect(email.get('body')).toBe('Bespoke training')
})

test('Un lien de devis partagé ne reprend que les choix reconnus, une seule fois', async ({ page }) => {
  await page.goto('/fr/contact?topic=voice&voices=v01,v01,v99&ref=t1&kind=inconnu&language=ru')
  const email = await readEmail(page)
  expect(email.get('subject')).toBe('Voix off')
  expect(email.get('body')).toBe('Demander l\'extrait — Canal+\nVoix sélectionnées : Raquel\nRusse')
})

test('Les anciens liens conservent leurs paramètres', async ({ request }) => {
  for (const [from, to] of [
    ['contact-1', 'contact'],
    ['multimedia-et-post-production', 'voix-off-postproduction'],
  ]) {
    const response = await request.get(`/${from}?source=studio`, { maxRedirects: 0 })
    expect(response.status()).toBe(301)
    expect(response.headers().location).toBe(`/fr/${to}?source=studio`)
  }
})

test('Un filtre de casting conserve le choix dans le devis en haut de page', async ({ page }) => {
  await page.goto('/fr/voix-off-postproduction')
  await page.getByLabel('Toutes les catégories de voix').selectOption('female')
  await page.getByLabel('Tous les usages').selectOption('clipAd')
  await page.getByRole('searchbox').first().fill('Nathalie')
  await page.getByRole('button', { name: /Ajouter ou retirer.*Nathalie/ }).click()
  await page.locator('main section').first().getByRole('link', { name: 'Demander un devis' }).click()
  await expect(page.locator('form')).toContainText('Nathalie')
  await expect(page.locator('select[name=topic]')).toHaveValue('voice')
})

test('Le serveur refuse les champs invalides et conserve le texte', async ({ page }) => {
  await page.goto('/fr/contact')
  await page.locator('[name=name]').fill('   ')
  await page.locator('[name=email]').fill('test@example.com')
  await page.locator('textarea').fill('Exemple de demande')
  await page.locator('form button').click()
  await expect(page.getByRole('alert')).toContainText('Vérifiez')
  await expect(page.locator('textarea')).toHaveValue('Exemple de demande')
})

test('Sans SMTP le brouillon reprend le programme et les champs saisis', async ({ page }) => {
  await page.goto('/fr/contact?topic=training&ref=c1')
  await page.locator('[name=name]').fill('Exemple')
  await page.locator('[name=email]').fill('test@example.com')
  await page.locator('textarea').fill('Disponibilités & durée ?')
  await page.getByRole('button', { name: 'Préparer mon e-mail' }).click()
  const draft = page.getByRole('link', { name: 'Ouvrir mon brouillon' })
  await expect(draft).toBeVisible()
  const params = new URL(await draft.getAttribute('href') ?? '').searchParams
  expect(params.get('subject')).toBe('Formation')
  expect(params.get('body')).toContain('Pro Tools\nDisponibilités & durée ?')
  await page.locator('textarea').fill('Autre demande')
  await expect(draft).toBeHidden()
})
