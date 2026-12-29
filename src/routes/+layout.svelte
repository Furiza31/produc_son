<script lang='ts'>
  import type { Entry, Playback } from '#lib/catalog.js'
  import type { LayoutProps } from './$types'
  import { page } from '$app/state'
  import { setContext } from 'svelte'
  import Footer from '#lib/components/Footer.svelte'
  import Header from '#lib/components/Header.svelte'
  import Hero from '#lib/components/Hero.svelte'
  import Player from '#lib/components/Player.svelte'
  import { paths, t, urlFor } from '#lib/i18n.js'
  import './layout.css'

  const { children }: LayoutProps = $props()
  const index = $derived(paths.indexOf(page.route.id ?? ''))
  let track = $state<Entry | null>(null)
  let playing = $state(false)
  let element = $state<HTMLAudioElement>()!
  setContext<Playback>('player', {
    active: id => playing && track?.id === id,
    toggle(item) {
      if (!item.src)
        return
      if (item.id === track?.id && playing) {
        element.pause()
        return
      }
      if (track?.id !== item.id) {
        element.pause()
        element.src = item.src
        track = item
      }
      element.play().catch(() => {
        playing = false
      })
    },
  })
</script>
<svelte:head>
  <link rel='icon' href='/mark.svg' />
  {#if index >= 0}
    <title>{t(`nav${index}`)} — Studio Produc’son · Toulouse</title>
    <meta name='description' content={t(`desc${index}`)} />
    {#each ['fr', 'en'] as code (code)}
      <link rel='alternate' hreflang={code} href={page.url.origin + urlFor(code as 'fr' | 'en', index)} />
    {/each}
  {/if}
</svelte:head>
{#key index}
  <Header index={Math.max(index, 0)} />
  <main class='text-base lg:text-lg [&_h3]:font-display [&_h3]:text-2xl [&_h3]:font-bold [&_h3]:tracking-tight lg:[&_h3]:text-3xl [&_figure]:overflow-hidden [&_figure]:rounded-box' id='main'>
    {#if index >= 0 && index < 4}<Hero {index} />{/if}
    {@render children()}
  </main>
  <Footer {index} />
{/key}
<Player bind:track bind:playing bind:element />
