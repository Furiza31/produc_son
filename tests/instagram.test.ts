import { expect, test } from 'bun:test'
import { profilePosts } from '../src/lib/server/instagram'

test('Le profil public fournit les médias et légendes des nouvelles publications', () => {
  const image = { display_url: 'https://scontent.cdninstagram.com/photo.jpg', is_video: false }
  const context = {
    username: 'producsonstudio',
    graphql_media: [
      {
        shortcode_media: {
          ...image,
          shortcode: 'nouveau_post',
          taken_at_timestamp: 1700000000,
          edge_media_to_caption: {
            edges: [
              {
                node: { text: 'Séance "live"' },
              },
            ],
          },
          edge_sidecar_to_children: {
            edges: [
              { node: image },
              {
                node: { ...image, is_video: true },
              },
            ],
          },
        },
      },
    ],
  }
  const html = JSON.stringify({
    contextJSON: JSON.stringify({ context }),
  })
  expect(profilePosts(html)[0]).toMatchObject({
    code: 'nouveau_post',
    caption: 'Séance "live"',
    media: [
      { image: image.display_url, video: null },
      { image: image.display_url, video: '' },
    ],
  })
  expect(() => profilePosts('')).toThrow()
})
