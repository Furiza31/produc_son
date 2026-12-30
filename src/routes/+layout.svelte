<script lang='ts'>
  import type { LayoutProps } from './$types'
  import { page } from '$app/state'
  import displayFont from '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url'
  import favicon from '#lib/assets/favicon.svg?no-inline'
  import Footer from '#lib/components/Footer.svelte'
  import Header from '#lib/components/Header.svelte'
  import Hero from '#lib/components/Hero.svelte'
  import Player from '#lib/components/Player.svelte'
  import { lang, paths, t, urlFor } from '#lib/i18n.js'
  import { recipient } from '#lib/studio.js'
  import './layout.css'

  const { children }: LayoutProps = $props()
  const index = $derived(paths.indexOf(page.route.id ?? ''))
  const canonical = $derived(index >= 0
    ? page.url.origin + urlFor(lang(), index)
    : '')
  const business = $derived({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${page.url.origin}/#studio`,
    'name': 'Studio Produc’son',
    'url': page.url.origin + urlFor('fr', 0),
    'image': `${page.url.origin}/images/regie.webp`,
    'telephone': '+33534315682',
    'email': recipient,
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': '4 rue des Libellules',
      'addressLocality': 'Toulouse',
      'postalCode': '31400',
      'addressCountry': 'FR',
    },
    'sameAs': ['https://www.instagram.com/producsonstudio/', 'https://www.youtube.com/@MrProducson'],
  })
  const businessMarkup = $derived(`<script type="application/ld+json">${JSON.stringify(business).replaceAll('<', '\\u003c')}<\/script>`)
</script>
<svelte:head>
  <link rel='preload' href={displayFont} as='font' type='font/woff2' crossorigin='anonymous' />
  <link rel='icon' href='/favicon.ico' sizes='64x64' />
  <link rel='icon' href={favicon} type='image/svg+xml' sizes='any' />
  {#if index >= 0}
    <title>{t(index === 0
      ? 'studio'
      : `seo${index}`)} — Studio Produc’son</title>
    <link rel='canonical' href={canonical} />
    <link rel='alternate' hreflang='x-default' href={page.url.origin + urlFor('fr', index)} />
    {#if index === 0}
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- Server-rendered JSON-LD escapes every opening angle bracket. -->
      {@html businessMarkup}
    {/if}
    <meta name='description' content={t(`desc${index}`)} />
    {#each ['fr', 'en'] as code (code)}
      <link rel='alternate' hreflang={code} href={page.url.origin + urlFor(code as 'fr' | 'en', index)} />
    {/each}
  {/if}
</svelte:head>
<Player>
  {#key index}
    <Header index={Math.max(index, 0)} />
    <main class='text-base lg:text-lg [&_h3]:font-display [&_h3]:text-2xl [&_h3]:font-bold [&_h3]:tracking-tight lg:[&_h3]:text-3xl [&_figure]:overflow-hidden [&_figure]:rounded-box' id='main'>
      {#if index === 0 || index === 3}
        <Hero {index} />
      {/if}
      {@render children()}
    </main>
    <Footer {index} />
  {/key}
</Player>
