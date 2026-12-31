<script lang='ts'>
  import type { Snippet } from 'svelte'
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import ArrowRight from '@lucide/svelte/icons/arrow-right'
  import Pause from '@lucide/svelte/icons/pause'
  import Play from '@lucide/svelte/icons/play'
  import { MediaQuery } from 'svelte/reactivity'
  import { reveal } from '#lib/animations/reveal.js'
  import Photo from '#lib/components/Photo.svelte'
  import { href, quote, t } from '#lib/i18n.js'
  import Button from './Button.svelte'

  const { index, children }: { index: 0 | 1 | 2 | 3, children?: Snippet } = $props()
  const galleries = [
    [
      'cyril-chateau',
      'live',
      'session',
      'grandPiano',
      'guitars',
      'processors',
      'awards',
      'sign',
    ],
    [
      'cyril-chateau',
      'live',
      'batterie',
      'studioB',
      'uprightRoom',
      'outboard',
      'controlRoom',
      'sign',
      'records',
      'pianoStrings',
      'grandPiano',
      'pianoAction',
      'lounge',
    ],
    [
      'mix',
      'console',
      'film',
      'narration',
      'redBooth',
      'recordingRoom',
      'logoWall',
    ],
    [
      'cours',
      'lesson',
      'micro',
      'mix',
      'patching',
      'mixingDesk',
      'session',
      'drumRoom',
      'pianoKeys',
      'wiring',
      'meters',
      'equipmentRack',
      'goldRecords',
      'logoWall',
    ],
  ]
  const slides = $derived(galleries[index])
  const counter = (value: number) => String(value).padStart(2, '0')
  let slide = $state(0)
  let displayed = $state(0)
  let prepared = $state<number>()
  const ready = $state([true])
  const reduced = new MediaQuery('(prefers-reduced-motion: reduce)')
  let paused = $state(false)
  let visible = $state(false)
  let hidden = $state(false)

  function observe(node: HTMLElement) {
    const observer = new IntersectionObserver(([entry]) => visible = entry.isIntersecting)
    observer.observe(node)
    return () => observer.disconnect()
  }

  $effect(() => {
    if (!visible || hidden || paused || reduced.current)
      return
    const next = (slide + 1) % slides.length
    const prepare = setTimeout(() => prepared = next, 4000)
    const timer = setTimeout(select, 6000, next)
    return () => {
      clearTimeout(prepare)
      clearTimeout(timer)
    }
  })
  function select(index: number) {
    slide = index
    if (ready[index])
      displayed = index
  }
</script>
<svelte:head>
  <link rel='preload' as='image' fetchpriority='high' href={`/images/${slides[0]}.webp`} />
</svelte:head>
<svelte:document onvisibilitychange={() => hidden = document.hidden} />
<section {@attach observe} class={[
  'hero relative isolate overflow-hidden bg-neutral text-base-content',
  index === 0
    ? 'min-h-[clamp(490px,62svh,700px)]'
    : 'min-h-[340px]',
]}>
  {#each slides as photo, i (photo)}
    {#if ready[i] || i === slide || i === prepared}
      <Photo onload={() => {
        ready[i] = true
        if (i === slide)
          displayed = i
      }} class={[
        'absolute inset-0 size-full object-cover saturate-85 object-[68%_center] md:object-center',
        i === displayed
          ? '-z-20 motion-safe:transition-opacity motion-safe:duration-1000'
          : '-z-30 opacity-0 motion-safe:transition-opacity motion-safe:duration-0 motion-safe:delay-1000',
      ]} src={`/images/${photo}.webp`} alt={i === slide
        ? t(photo === 'cyril-chateau'
          ? 'teamPhoto'
          : photo)
        : ''} fetchpriority={i === slide
        ? 'high'
        : 'low'} />
    {/if}
  {/each}
  <div class='hero-overlay absolute inset-0 -z-10 bg-transparent bg-linear-to-t from-base-100/75 via-base-100/50 to-base-100/15 md:bg-linear-to-r md:from-base-100/85 md:via-base-100/40 md:to-transparent'></div>
  <div class='absolute inset-0 -z-10 bg-linear-to-r from-neutral/40 via-neutral/25 to-transparent md:hidden'></div>
  <div class={[
    'hero-content mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] justify-start px-0',
    index === 0
      ? 'pt-16 pb-26 md:pt-18'
      : 'pt-10 pb-26 md:pt-14',
  ]}>
    <div {@attach reveal}>
      <p class='mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-widest'><span class='ml-1 size-2 rounded-full bg-primary ring-5 ring-primary/15'></span>Studio Produc’son{#if index !== 0} · Toulouse{/if}</p>
      {#if children}
        {@render children()}
      {:else}
        <h1 class={[
          'font-display leading-[1.04] font-bold tracking-tighter',
          index === 0
            ? 'text-[clamp(1.75rem,9.7vw,5.75rem)] md:text-[clamp(2rem,5.7vw,5.75rem)]'
            : 'text-[clamp(1.875rem,9vw,4.75rem)] md:text-[clamp(3rem,5vw,4.75rem)]',
        ]}>{#if !index}<span class='sr-only'>Studio Produc’son — </span>{/if}
          {#if !index}{t('intro')}<br />{t('locationPrefix')} <span class='text-accent text-shadow-lg/60'>{t('city')}</span>{:else}{t(`nav${index}`)}{/if}<em class='text-accent not-italic'>.</em>
        </h1>
        <p class='mt-5 mb-7 max-w-xl text-base-content/90 md:text-lg'>{t(index === 0
          ? 'homeCopy'
          : 'desc3')}</p>
        <div class='flex flex-wrap gap-4'>
          {#if index === 0}
            <Button to='#featured' label={t('hear')} down />
            <Button to={href(4)} label={t('estimate')} secondary />
          {:else}
            <Button to='#courses' label={t('seeCourses')} down />
            <Button to={quote('training')} label={t('info')} secondary />
          {/if}
        </div>
      {/if}
    </div>
  </div>
  <div class='absolute inset-x-0 bottom-7 mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] flex items-center justify-end gap-2 sm:gap-3'>
    <div class='mr-auto flex items-center gap-2 font-mono text-xs sm:gap-3 md:mr-3' aria-live={paused || reduced.current
      ? 'polite'
      : 'off'}><strong>{counter(slide + 1)}</strong><progress aria-hidden='true' class='progress progress-primary h-0.5 w-10 min-[375px]:w-16 bg-base-content/40 sm:w-24' value={slide + 1} max={slides.length}></progress>{counter(slides.length)}</div>
    <button class='btn btn-circle btn-outline btn-lg border-base-content/60 bg-base-100/40 hover:bg-base-content hover:text-base-100' aria-label={t('prev')} onclick={() => select((slide + slides.length - 1) % slides.length)}><ArrowLeft size={21} /></button>
    {#if !reduced.current}
      <button class='btn btn-circle btn-outline btn-lg border-base-content/60 bg-base-100/40 hover:bg-base-content hover:text-base-100' aria-label={t(paused ? 'resumeHero' : 'pauseHero')} onclick={() => paused = !paused}>
        {#if paused}<Play size={18} fill='currentColor' />{:else}<Pause size={18} fill='currentColor' />{/if}
      </button>
    {/if}
    <button class='btn btn-circle btn-outline btn-lg border-base-content/60 bg-base-100/40 hover:bg-base-content hover:text-base-100' aria-label={t('next')} onclick={() => select((slide + 1) % slides.length)}><ArrowRight size={21} /></button>
  </div>
</section>
