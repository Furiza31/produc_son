import { expect, test } from '@playwright/test'

test('Chaque vignette ouvre sa photo et rend le focus à la fermeture', async ({ page }) => {
  await page.goto('/fr/musique')
  const thumbnails = page.locator('#gallery').getByRole('button')
  await expect(thumbnails).toHaveCount(6)
  for (const button of await thumbnails.all()) {
    const thumbnail = button.getByRole('img')
    const name = await thumbnail.getAttribute('alt')
    const src = await thumbnail.getAttribute('src')
    expect(name).toBeTruthy()
    expect(src).toBeTruthy()
    await button.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName(name!)
    const photo = dialog.getByRole('img')
    await expect(photo).toHaveAttribute('src', src!)
    await photo.evaluate(image => (image as HTMLImageElement).decode())
    await dialog.getByRole('button', { name: /Fermer ×/ }).click()
    await expect(dialog).toBeHidden()
    await expect(button).toBeFocused()
  }
})

test('La recherche anglaise porte sur le nom traduit du matériel', async ({ page }) => {
  await page.goto('/en/music')
  const gear = page.locator('#gear')
  await gear.getByRole('searchbox').fill('BABY GRAND')
  await expect(gear.getByRole('listitem')).toHaveText('Schimmel baby grand')
  await gear.getByRole('searchbox').clear()
  await expect(gear.locator('details[open]')).toHaveCount(0)
  await expect(gear.locator('summary')).toHaveCount(14)
})
