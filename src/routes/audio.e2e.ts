import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

async function expectPlaying(page: Page, filename: string) {
  const audio = page.locator('audio')
  await expect(audio).toHaveAttribute('src', `/audio/${filename}.mp3`)
  await expect.poll(() => audio.evaluate((node: HTMLAudioElement) => !node.paused && node.currentTime > 0 && node.duration > 0)).toBe(true)
}

test('Écoute sur demande, pause, reprise et changement de morceau', async ({ page }) => {
  const files: string[] = []
  page.on('request', (r) => {
    if (r.resourceType() === 'media')
      files.push(r.url())
  })
  await page.goto('/fr/musique')
  const gallery = page.locator('#featured')
  await expect(gallery.getByRole('article')).toHaveCount(12)
  expect(files).toEqual([])
  await gallery.getByRole('button', { name: 'Écouter · Intiwatana' }).click()
  await expectPlaying(page, 'm1')
  await gallery.getByRole('button', { name: 'Pause · Intiwatana' }).click()
  await expect.poll(() => page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(true)
  await gallery.getByRole('button', { name: 'Écouter · Intiwatana' }).click()
  await expectPlaying(page, 'm1')
  const player = page.getByRole('complementary')
  await player.getByRole('button', { name: 'Extrait suivant' }).click()
  await expectPlaying(page, 'm3')
  await player.getByRole('button', { name: 'Extrait précédent' }).click()
  await expectPlaying(page, 'm1')
  await player.getByRole('button', { name: 'Fermer' }).click()
  await expect(player).toBeHidden()
  await expect(page.locator('audio')).not.toHaveAttribute('src', /.+/)
})

test('Vue complète, filtre audio et demande pour une pochette sans extrait', async ({ page }) => {
  await page.goto('/fr/musique')
  const gallery = page.locator('#featured')
  await gallery.getByRole('button', { name: 'Tout afficher' }).click()
  await expect(gallery.getByRole('article')).toHaveCount(71)
  await gallery.getByRole('button', { name: 'Avec extrait' }).click()
  await expect(gallery.getByRole('article')).toHaveCount(34)
  await gallery.getByRole('button', { name: 'Avec extrait' }).click()
  await gallery.getByRole('searchbox').fill('Will Barber')
  await gallery.getByRole('link', { name: /Sur demande/ }).click()
  await expect(page.getByRole('main')).toContainText('Will Barber')
})

test('Choix d’une démo multilingue et écoute sur mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/fr/voix-off-postproduction')
  const voices = page.locator('#voices')
  await voices.getByRole('searchbox').fill('Raquel')
  await voices.getByLabel('Choisir un extrait · Raquel').selectOption({ index: 1 })
  await voices.getByRole('button', { name: 'Écouter · Raquel' }).click()
  await expectPlaying(page, 'v01-2')
  await page.getByRole('button', { name: 'Extrait suivant' }).click()
  await expectPlaying(page, 'v01-3')
  await expect(voices.getByLabel('Choisir un extrait · Raquel')).toHaveValue('v01-3')
  await voices.getByLabel('Toutes les langues').selectOption('pt')
  await voices.getByRole('button', { name: 'Écouter · Raquel' }).click()
  await expectPlaying(page, 'v01-4')
  await expect(page.getByRole('complementary')).toContainText('Portugais')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('Un seul lecteur pour les exemples téléphoniques et la bibliothèque', async ({ page }) => {
  await page.goto('/fr/voix-off-postproduction')
  await page.locator('#phone').getByRole('button', { name: 'Écouter · Canal+' }).click()
  await expectPlaying(page, 't1')
  await page.locator('#library').getByRole('button', { name: 'Écouter · 101' }).click()
  await expectPlaying(page, 't5')
  await expect(page.locator('audio')).toHaveCount(1)
  await expect(page.locator('#phone').getByRole('button', { name: 'Écouter · Canal+' })).toBeVisible()
})
