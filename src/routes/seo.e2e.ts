import { expect, test } from '@playwright/test'

test.use({ javaScriptEnabled: false })

test('Le plan du site répertorie les douze pages canoniques', async ({ request, baseURL }) => {
  const robots = await request.get('/robots.txt')
  expect(await robots.text()).toContain('Sitemap: https://www.studioproducson.com/sitemap.xml')
  const sitemap = await request.get('/sitemap.xml', { maxRedirects: 0 })
  expect(sitemap.status()).toBe(200)
  expect(sitemap.headers()['content-type']).toContain('application/xml')
  const urls = Array.from((await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
  expect(new Set(urls).size).toBe(12)
  for (const url of urls) {
    expect(url).toMatch(/^https?:\/\/[^/]+\/(?:fr|en)(?:\/|$)/)
    expect(new URL(url).origin).toBe(baseURL)
    const page = await request.get(url, { maxRedirects: 0 })
    expect(page.status()).toBe(200)
    expect(await page.text()).toContain(`rel="canonical" href="${url}"`)
  }
})

test('Le studio est identifié sans les paramètres de campagne', async ({ page, baseURL }) => {
  await page.goto('/?source=test')
  await expect(page).toHaveURL('/fr?source=test')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${baseURL}/fr`)
  const data = await page.locator('script[type="application/ld+json"]').textContent()
  expect(JSON.parse(data ?? '')).toMatchObject({
    '@type': 'LocalBusiness',
    'address': { addressLocality: 'Toulouse' },
  })
  await expect(page.locator('h1 span.text-accent')).toHaveText('Toulouse')
})
