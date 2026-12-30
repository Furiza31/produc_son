import type { RequestHandler } from './$types'
import { error, json } from '@sveltejs/kit'
import { feed, hasMore, pages } from '#lib/server/instagram.js'

export const GET: RequestHandler = async ({ url }) => {
  const page = Number(url.searchParams.get('page'))
  if (!Number.isInteger(page) || page < 0 || page > pages)
    error(400)
  try {
    const posts = await feed(page)
    return json({
      posts,
      more: hasMore(page, await feed(0)),
    }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  }
  catch {
    error(503, 'Instagram unavailable')
  }
}
