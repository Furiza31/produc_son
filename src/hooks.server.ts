import type { Handle } from '@sveltejs/kit/hooks'
import { redirect } from '@sveltejs/kit'
import { paths, urlFor } from '#lib/i18n.js'
import { getTextDirection } from '#lib/paraglide/runtime.js'
import { paraglideMiddleware } from '#lib/paraglide/server.js'

const handleParaglide: Handle = ({ event, resolve }) => paraglideMiddleware(event.request, ({ request, locale }) => {
  return resolve({ ...event, request }, {
    transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale).replace('%paraglide.dir%', getTextDirection(locale)),
  })
})

export const handle: Handle = (input) => {
  const { url, request } = input.event
  if (url.pathname === '/sitemap.xml')
    return input.resolve(input.event)

  if (request.method === 'GET' || request.method === 'HEAD') {
    const path = url.pathname.replace(/\/$/, '') || '/'
    const legacy = path.replace(/^\/fr\//, '/')
    if (legacy === '/contact-1' || legacy === '/multimedia-et-post-production') {
      redirect(301, urlFor('fr', legacy === '/contact-1'
        ? 4
        : 2) + url.search)
    }

    const index = paths.indexOf(path)
    if (index >= 0)
      redirect(301, urlFor('fr', index) + url.search)
  }
  return handleParaglide(input)
}
