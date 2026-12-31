import { expect, test } from '@playwright/test'

test('FR → EN → FR', async ({ page }) => {
  await page.goto('/fr?source=studio')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Produc’son')
  await page.getByText('English').click()
  await expect(page).toHaveURL('/en?source=studio')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('link', { name: 'Contact the studio' })).toBeVisible()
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
  await page.locator('main img[fetchpriority=high]').evaluate(img => (img as HTMLImageElement).decode())
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375)
  expect(external).toEqual([])
})

test('Photos et navigation mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr')
  await page.getByRole('button', { name: 'Photo suivante' }).click()
  await expect(page.locator('main img[fetchpriority=high]')).toHaveAttribute('src', '/images/live.webp')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.locator('nav').getByText('Musique').click()
  await expect(page).toHaveURL('/fr/musique')
  await page.locator('#gear input').fill('Genelec')
  await expect(page.locator('#gear')).toContainText('Genelec 1031')
  await page.locator('#gallery button').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('La bannière couvre sa section et les flèches bouclent', async ({ page }) => {
  await page.goto('/fr')
  const photo = page.locator('main img[fetchpriority=high]')
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await photo.boundingBox()).toEqual(await page.locator('main section').first().boundingBox())
  }
  await page.getByRole('button', { name: 'Photo précédente' }).click()
  await expect(photo).toHaveAttribute('src', '/images/sign.webp')
  await page.getByRole('button', { name: 'Photo suivante' }).click()
  await expect(photo).toHaveAttribute('src', '/images/cyril-chateau.webp')
})

test('Le menu mobile se ferme avec Échap et rend le focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/fr')
  const toggle = page.locator('button[aria-controls=nav]')
  await toggle.click()
  await expect(page.getByRole('navigation')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toBeFocused()
})

test('Visite des studios depuis la bannière', async ({ page }) => {
  await page.goto('/fr')
  await page.getByRole('link', { name: 'Découvrir le studio' }).click()
  await expect(page).toHaveURL(/#spaces$/)
  await expect(page.locator('#spaces img')).toHaveAttribute('src', '/images/studioA.webp')
  const studio = page.getByRole('button', { name: /Studio B/ })
  await studio.click()
  await expect(studio).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#spaces img')).toHaveAttribute('src', '/images/studioB.webp')
  await expect(page.locator('#spaces')).toContainText('deuxième salle')
})

for (const path of ['/fr', '/fr/musique']) {
  test(`Photo de la cabine sur ${path}`, async ({ page }) => {
    await page.goto(path)
    const spaces = page.locator('#spaces')
    await spaces.getByRole('button', { name: /Cabine/ }).click()
    const photo = spaces.getByRole('img', { name: /micro/ })
    await expect(photo).toHaveAttribute('src', '/images/micro.webp')
    await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  })
}

test('Inventaire filtré par catégorie et recherche vide', async ({ page }) => {
  await page.goto('/fr/musique')
  const gear = page.locator('#gear')
  await gear.getByRole('combobox').selectOption({ index: 1 })
  await expect(gear.locator('details[open]')).toHaveCount(1)
  await expect(gear).toContainText('Solid State Logic')
  await gear.getByRole('searchbox').fill('Genelec')
  await expect(gear.getByRole('status')).toContainText('Aucun résultat')
  await gear.getByRole('combobox').selectOption({ index: 0 })
  await expect(gear).toContainText('Genelec 1031')
})

test('Comparer puis replier toutes les formations', async ({ page }) => {
  await page.goto('/fr/formations')
  await page.getByRole('button', { name: 'Comparer les programmes' }).click()
  await expect(page.locator('#courses details[open]')).toHaveCount(8)
  await page.getByRole('button', { name: 'Tout replier' }).click()
  await expect(page.locator('#courses details[open]')).toHaveCount(0)
})

test('Les filtres et la pagination du catalogue de voix', async ({ page }) => {
  await page.goto('/fr/voix-off-postproduction')
  const voices = page.locator('#voices')
  const buttons = voices.getByRole('button', { name: /Ajouter ou retirer/ })
  await expect(buttons).toHaveCount(10)
  await voices.getByRole('button', { name: /Afficher la suite/ }).click()
  await expect(buttons).toHaveCount(20)
  await voices.getByLabel('Toutes les langues').selectOption('ru')
  await expect(buttons).toHaveCount(1)
  await expect(buttons).toHaveAccessibleName(/Liya/)
  await voices.getByRole('searchbox').fill('zzzzz')
  await expect(voices).toContainText('Aucun résultat')
})

test('Confidentialité et mentions légales au clavier', async ({ page }) => {
  await page.goto('/fr')
  for (const id of ['privacy', 'legal']) {
    const details = page.locator(`#${id}`)
    await details.locator('summary').press('Enter')
    await expect(details.locator('p')).toBeVisible()
    await details.locator('summary').press('Space')
    await expect(details).not.toHaveAttribute('open', '')
  }
})

for (const [locale, paths] of Object.entries({
  fr: [
    '',
    '/musique',
    '/voix-off-postproduction',
    '/formations',
    '/contact',
    '/instagram',
  ],
  en: [
    '',
    '/music',
    '/voice-over-post-production',
    '/training',
    '/contact',
    '/instagram',
  ],
})) {
  test(`Les six pages sur petit écran en ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    for (const path of paths) {
      const response = await page.goto(`/${locale}${path}`)
      expect(response?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    }
    expect(errors).toEqual([])
  })
}

test('Les pochettes défilent et peuvent être parcourues manuellement', async ({ page }) => {
  await page.goto('/fr')
  const credits = page.locator('#credits')
  const rail = credits.getByRole('group')
  const position = () => rail.evaluate(node => node.scrollLeft)
  await rail.scrollIntoViewIfNeeded()
  await expect.poll(position).toBeGreaterThan(10)
  await credits.getByRole('button', { name: 'Suspendre le défilement' }).click()
  await expect(credits.getByRole('button', { name: 'Reprendre le défilement' })).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(credits.getByRole('button')).toHaveCount(2)
  const before = await position()
  await credits.getByRole('button', { name: 'Pochette suivante' }).click()
  expect(await position()).toBeGreaterThan(before)
  await credits.getByRole('link', { name: 'Tous les artistes' }).click()
  await expect(page).toHaveURL('/fr/musique#featured')
})

test('Le diaporama avance automatiquement et respecte la pause et la réduction des animations', async ({ page }) => {
  await page.clock.install()
  await page.goto('/fr')
  const photo = page.locator('main img[fetchpriority=high]')
  await page.getByRole('button', { name: 'Suspendre le diaporama' }).click()
  await page.clock.fastForward(7000)
  await expect(photo).toHaveAttribute('src', '/images/cyril-chateau.webp')
  await page.getByRole('button', { name: 'Reprendre le diaporama' }).click()
  await page.clock.fastForward(6100)
  await expect(photo).toHaveAttribute('src', '/images/live.webp')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByRole('button', { name: 'Suspendre le diaporama' })).toHaveCount(0)
  await page.clock.fastForward(7000)
  await expect(photo).toHaveAttribute('src', '/images/live.webp')
})

test('Le diaporama charge les autres photos à la demande en mouvement réduit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const requests: string[] = []
  page.on('request', request => requests.push(new URL(request.url()).pathname))
  await page.goto('/fr')
  await expect(page.locator('link[rel=preload][as=image]')).toHaveAttribute('href', '/images/cyril-chateau.webp')
  expect(requests.filter(path => path === '/images/cyril-chateau.webp')).toHaveLength(1)
  expect(requests).not.toContain('/images/session.webp')
  expect(requests.some(path => path.endsWith('.mp3'))).toBe(false)
  await page.getByRole('button', { name: 'Photo précédente' }).click()
  await page.locator('main img[fetchpriority=high]').evaluate(img => (img as HTMLImageElement).decode())
  expect(requests).toContain('/images/sign.webp')
})

test('Le bandeau et les studios affichent un squelette pendant le téléchargement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const pending = Promise.withResolvers<void>()
  await page.route(/\/(?:cyril-chateau|studioA(?:-\d+)?)\.webp$/, async (route) => {
    await pending.promise
    await route.continue()
  })
  await page.goto('/fr', { waitUntil: 'domcontentloaded' })
  const hero = page.locator('main img[fetchpriority=high]')
  const studio = page.locator('#spaces img')
  try {
    await expect(hero).toHaveClass(/skeleton/)
    await expect(hero).toHaveCSS('animation-name', 'none')
    await studio.scrollIntoViewIfNeeded()
    await expect(studio).toHaveClass(/skeleton/)
    await expect(studio).not.toHaveCSS('background-image', 'none')
  }
  finally {
    pending.resolve()
  }
  for (const image of [hero, studio]) {
    await image.evaluate(img => (img as HTMLImageElement).decode())
    await expect(image).not.toHaveClass(/skeleton/)
  }
})

for (const [path, count, first, last] of [
  [
    '/fr/musique',
    13,
    'cyril-chateau',
    'lounge',
  ],
  [
    '/fr/voix-off-postproduction',
    7,
    'mix',
    'logoWall',
  ],
  [
    '/fr/formations',
    14,
    'cours',
    'logoWall',
  ],
] as const) {
  test(`Le bandeau de ${path} boucle sur ses propres photos`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(path)
    const hero = page.locator('main .hero')
    const photo = hero.locator('img[fetchpriority=high]')
    await expect(hero.locator('progress')).toHaveAttribute('max', String(count))
    await expect(photo).toHaveAttribute('src', `/images/${first}.webp`)
    await hero.getByRole('button', { name: 'Photo précédente' }).click()
    await expect(photo).toHaveAttribute('src', `/images/${last}.webp`)
    await photo.evaluate(img => (img as HTMLImageElement).decode())
    await hero.getByRole('button', { name: 'Photo suivante' }).click()
    await expect(photo).toHaveAttribute('src', `/images/${first}.webp`)
  })
}
