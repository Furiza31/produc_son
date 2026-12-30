<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import ArrowRight from '@lucide/svelte/icons/arrow-right'
  import Pause from '@lucide/svelte/icons/pause'
  import Play from '@lucide/svelte/icons/play'
  import { MediaQuery } from 'svelte/reactivity'
  import { releases } from '#lib/catalog.js'
  import Photo from '#lib/components/Photo.svelte'
  import { href, t } from '#lib/i18n.js'
  import Section from './Section.svelte'

  const covers = releases.filter(item => item.photo)
  // Extend the strip by one viewport so the first covers can enter before the loop resets.
  const strip = [
    ...covers,
    ...covers.slice(0, 7),
  ]
  const reduced = new MediaQuery('(prefers-reduced-motion: reduce)')
  let paused = $state(false)
  let visible = $state(false)
  let hovered = $state(false)
  let rail: HTMLDivElement

  function observe(node: HTMLElement) {
    const observer = new IntersectionObserver(([entry]) => visible = entry.isIntersecting)
    observer.observe(node)
    return () => observer.disconnect()
  }

  function loopWidth() {
    return rail.children[covers.length].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left
  }

  function step(direction: number) {
    paused = true
    const width = loopWidth()
    const stride = width / covers.length
    const next = (Math.round(rail.scrollLeft / stride) + direction + covers.length) % covers.length
    rail.scrollTo({
      left: next * stride,
      behavior: reduced.current || Math.abs(next * stride - rail.scrollLeft) > stride * 2
        ? 'instant'
        : 'smooth',
    })
  }

  $effect(() => {
    if (!visible || paused || hovered || reduced.current)
      return

    let disposed = false
    let stop: (() => void) | undefined
    import('gsap').then(({ gsap }) => {
      if (disposed)
        return
      let width = loopWidth()
      const resize = new ResizeObserver(() => width = loopWidth())
      resize.observe(rail)
      let position = rail.scrollLeft
      function advance(_time: number, delta: number) {
        position = (position + Math.min(delta, 64) * 0.035) % width
        rail.scrollLeft = position
      }
      gsap.ticker.add(advance)
      stop = () => {
        resize.disconnect()
        gsap.ticker.remove(advance)
      }
    })
    return () => {
      disposed = true
      stop?.()
    }
  })
</script>

<Section id='credits' label={t('credits')} title={t('recorded')}>
  <div class='mb-5 flex items-center justify-between gap-2'>
    <a class='link link-hover font-medium' href={resolve(href(1, '#featured') as Path)}>{t('allArtists')} ↗</a>
    <div class='flex gap-2'>
      <button class='btn btn-circle btn-outline border-base-300' aria-label={t('prevCover')} onclick={() => step(-1)}><ArrowLeft size={18} /></button>
      {#if !reduced.current}
        <button class='btn btn-circle btn-primary' aria-label={t(paused ? 'resumeCovers' : 'pauseCovers')} onclick={() => paused = !paused}>
          {#if paused}<Play size={16} fill='currentColor' />{:else}<Pause size={16} fill='currentColor' />{/if}
        </button>
      {/if}
      <button class='btn btn-circle btn-outline border-base-300' aria-label={t('nextCover')} onclick={() => step(1)}><ArrowRight size={18} /></button>
    </div>
  </div>
  <div role='group' aria-label={t('recorded')} class='carousel w-full snap-none gap-4 scroll-auto align-top' bind:this={rail} {@attach observe}
       onpointerenter={event => hovered = event.pointerType === 'mouse'} onpointerleave={() => hovered = false}
       onpointerdown={() => paused = true} onwheel={(event) => {
         if (event.deltaX)
           paused = true
       }}
       onfocusin={() => paused = true}
  >
    {#each strip as item, i (i)}
      <div class='carousel-item w-[clamp(9rem,16vw,13rem)] flex-col gap-3' aria-hidden={i >= covers.length}>
        <Photo class='aspect-square w-full rounded-box bg-base-200 object-cover' loading='lazy' src={`/images/${item.photo}.webp`} alt="" />
        <strong class='font-display leading-tight tracking-tight md:text-lg'>{item.name}</strong>
      </div>
    {/each}
  </div>
  <div class='mt-10 flex flex-wrap items-baseline gap-x-8 gap-y-3 border-t border-base-300 pt-6'>
    <h3 class='font-display text-xl font-bold'>{t('image')}</h3>
    <div class='flex flex-wrap gap-x-7 gap-y-3 font-display text-xl font-bold text-secondary'>{#each [
      'Bouygues Telecom',
      'Suez',
      'Walibi',
      'Midi Olympique',
      'Pierre Fabre',
      'Continental',
    ] as client (client)}<span>{client}</span>{/each}</div>
  </div>
</Section>
