import { paraglideVitePlugin } from '@inlang/paraglide-js'
import adapter from '@sveltejs/adapter-node'
import { enhancedImages } from '@sveltejs/enhanced-img'
import { sveltekit } from '@sveltejs/kit/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    enhancedImages(),
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes('node_modules')
            ? undefined
            : true,
      },

      adapter: adapter(),
    }),

    paraglideVitePlugin({
      project: './project.inlang',
      outdir: './src/lib/paraglide',
      strategy: ['url', 'baseLocale'],
      urlPatterns: [
        ...[
          ['musique', 'music'],
          ['voix-off-postproduction', 'voice-over-post-production'],
          ['formations', 'training'],
        ].map(([fr, en]) => ({
          pattern: `/${fr}`,
          localized: [
            ['fr', `/fr/${fr}`],
            ['en', `/en/${en}`],
          ] as [['fr', string], ['en', string]],
        })),
        {
          pattern: '/:path(.*)?',
          localized: [
            ['fr', '/fr/:path(.*)?'],
            ['en', '/en/:path(.*)?'],
          ],
        },
      ],
      emitTsDeclarations: true,
    }),
  ],
})
