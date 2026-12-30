import { z } from 'zod'
import history from './instagram-index.json'

const cdn = z.url().refine((value) => {
  const url = new URL(value)
  return url.protocol === 'https:' && /\.(?:cdninstagram\.com|fbcdn\.net)$/.test(url.hostname)
})
const asset = z.object({
  display_url: cdn,
  is_video: z.boolean(),
  video_url: cdn.nullish(),
})
const post = asset.extend({
  shortcode: z.string().regex(/^[\w-]{5,32}$/),
  taken_at_timestamp: z.number().optional(),
  edge_media_to_caption: z.object({
    edges: z.array(z.object({
      node: z.object({
        text: z.string(),
      }),
    })),
  }),
  edge_sidecar_to_children: z.object({
    edges: z.array(z.object({ node: asset })),
  }).nullish(),
})

function embed(html: string) {
  const literal = html.match(/"contextJSON":\s*("(?:[^"\\]|\\.)*")/)?.[1]
  if (!literal)
    throw new Error('Instagram embed unavailable')
  return JSON.parse(JSON.parse(literal))
}

function format(item: z.infer<typeof post>, date?: string) {
  if (!date && !item.taken_at_timestamp)
    throw new Error('Missing publication date')
  const media = item.edge_sidecar_to_children?.edges.map(edge => edge.node) ?? [item]
  return {
    code: item.shortcode,
    date: date ?? new Date(item.taken_at_timestamp! * 1000).toISOString(),
    caption: item.edge_media_to_caption.edges[0]?.node.text ?? '',
    media: media.map(m => ({
      image: m.display_url,
      video: m.is_video
        ? m.video_url ?? ''
        : null,
    })),
  }
}

export function profilePosts(html: string) {
  const context = embed(html).context
  if (context.username !== 'producsonstudio')
    throw new Error('Unexpected Instagram profile')
  return z.array(z.object({ shortcode_media: post })).min(1).parse(context.graphql_media).map(item => format(item.shortcode_media))
}

async function request(path: string) {
  const response = await fetch(`https://www.instagram.com/${path}/embed/`, {
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  })
  if (!response.ok)
    throw new Error('Instagram unavailable')
  return response.text()
}

type Post = ReturnType<typeof format>
async function detail({ code, date }: { code: string, date: string }) {
  const item = post.parse(embed(await request(`p/${code}`)).gql_data.shortcode_media)
  if (item.shortcode !== code)
    throw new Error('Unexpected Instagram post')
  return format(item, date)
}

async function latest() {
  const posts = profilePosts(await request('producsonstudio'))
  return Promise.all(posts.map(async (item) => {
    if (!item.media.some(m => m.video === ''))
      return item
    return detail(item).catch(() => item)
  }))
}

const cache = new Map<number, { expires: number, result: Promise<Post[]> }>()
const size = 6
export const pages = Math.ceil(history.length / size)

export async function feed(page: number): Promise<Post[]> {
  const previous = cache.get(page)
  if (previous && previous.expires > Date.now())
    return previous.result
  if (page === 0)
    cache.clear()
  const result = page === 0
    ? latest()
    : older(page)
  cache.set(page, { expires: Date.now() + 900000, result })
  try {
    return await result
  }
  catch (error) {
    cache.delete(page)
    throw error
  }
}

async function older(page: number) {
  const recent = await feed(0)
  const items = history.filter(p => !recent.some(r => r.code === p.code))
    .slice((page - 1) * size, page * size)
  const posts = await Promise.all(items.map(item => detail(item).catch(() => null)))
  if (items.length && posts.every(item => !item))
    throw new Error('Instagram unavailable')
  return posts.filter(item => item !== null)
}

export function hasMore(page: number, recent: Post[]) {
  return history.filter(p => !recent.some(r => r.code === p.code)).length > page * size
}
