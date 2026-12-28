import antfu from '@antfu/eslint-config'

export default antfu({
  svelte: true,
  typescript: true,
  stylistic: { indent: 2, quotes: 'single', semi: false },
  ignores: [
    '.svelte-kit/**',
    'build/**',
    'src/lib/paraglide/**',
    'project.inlang/cache/**',
    'test-results/**',
  ],
})
