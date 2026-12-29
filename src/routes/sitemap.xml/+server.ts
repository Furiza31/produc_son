import type { RequestHandler } from './$types'
import { paths, urlFor } from '#lib/i18n.js'

export const GET: RequestHandler = ({ url }) => {
  const pages = paths.flatMap((_, index) =>
    (['fr', 'en'] as const).map(locale => `  <url><loc>${url.origin}${urlFor(locale, index)}</loc></url>`))
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.join('\n')}
</urlset>
`, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
