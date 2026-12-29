<script lang='ts'>
  import type { LayoutProps } from './$types'
  import { page } from '$app/state'
  import favicon from '#lib/assets/favicon.svg?no-inline'
  import Footer from '#lib/components/Footer.svelte'
  import Header from '#lib/components/Header.svelte'
  import Hero from '#lib/components/Hero.svelte'
  import Player from '#lib/components/Player.svelte'
  import ShowcaseHero from '#lib/components/ShowcaseHero.svelte'
  import { paths, t, urlFor } from '#lib/i18n.js'
  import './layout.css'

  const { children }: LayoutProps = $props()
  const index = $derived(paths.indexOf(page.route.id ?? ''))
</script>
<svelte:head>
  <link rel='icon' href='/favicon.ico' sizes='64x64' />
  <link rel='icon' href={favicon} type='image/svg+xml' sizes='any' />
  {#if index >= 0}
    <title>{t(`nav${index}`)} — Studio Produc’son · Toulouse</title>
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
      {#if index === 1 || index === 2}
        <ShowcaseHero voice={index === 2} />
      {:else if index === 0 || index === 3}
        <Hero {index} />
      {/if}
      {@render children()}
    </main>
    <Footer {index} />
  {/key}
</Player>
