<script lang='ts'>
  import type { feed } from '#lib/server/instagram.js'
  import { resolve } from '$app/paths'
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right'
  import ChevronLeft from '@lucide/svelte/icons/chevron-left'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import Images from '@lucide/svelte/icons/images'
  import Play from '@lucide/svelte/icons/play'
  import X from '@lucide/svelte/icons/x'
  import { onMount } from 'svelte'
  import Photo from '#lib/components/Photo.svelte'
  import { lang, t } from '#lib/i18n.js'
  import { photoSet } from '#lib/images.js'

  type Post = Awaited<ReturnType<typeof feed>>[number]
  let entries = $state.raw<Post[]>([])
  let loading = $state(true)
  let refreshing = $state(false)
  let retry = $state<number | null>(null)
  let more = $state(false)
  let page = 0
  let broken = $state<string[]>([])
  const controller = new AbortController()
  const profile = 'https://www.instagram.com/producsonstudio/'
  const filters = [
    'igAll',
    'igPhotos',
    'igReels',
    'igAlbums',
  ]
  const date = new Intl.DateTimeFormat(lang(), { dateStyle: 'medium', timeZone: 'Europe/Paris' })
  let filter = $state('igAll')
  let year = $state('')
  let selected = $state('')
  let slide = $state(0)
  let viewer: HTMLDialogElement
  const years = $derived([
    ...new Set(entries.map(p => p.date.slice(0, 4))),
  ])
  const posts = $derived(entries.filter(p => p.date.startsWith(year) && (filter === 'igAll' || kind(p) === filter)))
  const index = $derived(posts.findIndex(p => p.code === selected))
  const current = $derived(posts[index])
  const media = $derived(current?.media[slide])

  function kind(p: Post) {
    if (p.media.length > 1)
      return 'igAlbums'
    return p.media[0].video !== null
      ? 'igReels'
      : 'igPhotos'
  }

  async function load(n: number, refresh = false) {
    refreshing = refresh && entries.length > 0
    loading = true
    retry = null
    try {
      const response = await fetch(`${resolve('/instagram/feed')}?page=${n}`, { signal: controller.signal })
      if (!response.ok)
        throw new Error('Instagram unavailable')
      const result: { posts: Post[], more: boolean } = await response.json()
      if (!n) {
        entries = refresh && page
          ? [
            ...result.posts,
            ...entries.filter(p => !result.posts.some(item => item.code === p.code)),
          ]
          : result.posts
        broken = []
        if (!entries.some(item => item.date.startsWith(year)))
          year = ''
      }
      else {
        entries = [
          ...entries,
          ...result.posts.filter(item => !entries.some(p => p.code === item.code)),
        ]
      }
      if (refresh && page)
        return
      more = result.more
      page = n
    }
    catch {
      retry = n
      if (!n && !refresh)
        entries = []
    }
    finally {
      loading = false
    }
  }

  function show(p: Post) {
    selected = p.code
    slide = 0
    if (!viewer.open)
      viewer.showModal()
  }

  function step(delta: number) {
    if (current.media.length > 1 && slide + delta >= 0 && slide + delta < current.media.length)
      slide += delta
    else
      show(posts[(index + delta + posts.length) % posts.length])
  }

  onMount(() => {
    void load(0)
    const timer = setInterval(() => {
      if (!document.hidden && !loading && !viewer.open)
        void load(0, true)
    }, 900000)
    return () => {
      controller.abort()
      clearInterval(timer)
    }
  })
</script>

<svelte:window onkeydown={(event) => {
  if (!current || event.target instanceof HTMLVideoElement)
    return
  if (event.key === 'ArrowRight')
    step(1)
  if (event.key === 'ArrowLeft')
    step(-1)
}} />
<section class='overflow-hidden border-b border-base-300 bg-base-200'>
  <div class='mx-auto grid w-[calc(100%-2.5rem)] max-w-7xl items-center gap-8 py-8 md:w-[89%] md:grid-cols-[1.1fr_1fr] md:py-10 lg:py-12'>
    <div>
      <p class='mb-5 flex items-center gap-3 font-mono text-xs tracking-widest text-accent uppercase before:h-0.5 before:w-7 before:bg-primary'>Instagram / @producsonstudio</p>
      <h1 class='font-display text-5xl leading-[0.98] font-bold tracking-tighter text-balance lg:text-7xl'>{t('journalTitle')}<span class='text-accent'>.</span></h1>
      <p class='mt-5 max-w-md text-secondary'>{t('journalIntro')}</p>
      <a class='btn btn-outline mt-6 gap-3' href={profile} target='_blank' rel='noreferrer'>{t('igProfile')} <ArrowUpRight size={18} /></a>
    </div>
    <div aria-hidden='true' class='relative mx-auto aspect-[1.8] w-[85%] max-w-md'>
      {#each ['CyP434yIWuH', 'DZDW_lxjK1k', 'DaNpiI9sPv_'] as code, i (code)}
        <Photo alt='' src={`/instagram/${code}-0.webp`} srcset={photoSet(`${code}-0`)} sizes='min(34vw, 180px)' class={[
          'absolute top-0 h-full w-[40%] rounded-box border-4 border-base-content object-cover shadow-xl',
          ['left-0 -rotate-12', 'left-[30%] z-10 -translate-y-2 rotate-2', 'right-0 rotate-12'][i],
        ]} />
      {/each}
    </div>
  </div>
</section>
<section class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl pt-8 pb-16 md:w-[89%]'>
  {#if entries.length}
    <div class='mb-7 flex flex-wrap items-center justify-between gap-4'>
      <div class='flex flex-wrap gap-1 md:gap-3'>
        {#each filters as key (key)}
          <button class='btn btn-ghost rounded-full px-3 text-sm aria-pressed:bg-base-content aria-pressed:text-base-100 md:px-5' aria-pressed={filter === key} onclick={() => filter = key}>{t(key)}</button>
        {/each}
      </div>
      <select class='select w-auto' aria-label={t('igYear')} bind:value={year}>
        <option value=''>{t('igYear')}</option>
        {#each years as value (value)}<option {value}>{value}</option>{/each}
      </select>
    </div>
    <div class='grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3' id='posts'>
      {#each posts as post, i (post.code)}
        <button class='group min-w-0 cursor-pointer text-left self-start' onclick={() => show(post)} aria-haspopup='dialog'>
          <span class='relative block aspect-square overflow-hidden rounded-box bg-base-200'>
            {#if broken.includes(post.media[0].image)}
              <span class='grid h-full place-items-center p-5 text-center text-secondary'>{t('igMissing')}</span>
            {:else}
              <Photo referrerpolicy='no-referrer' decoding='async' src={post.media[0].image} onerror={() => broken.push(post.media[0].image)} alt='' loading={i < 3
                ? 'eager'
                : 'lazy'} class='size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105' />
            {/if}
            {#if kind(post) !== 'igPhotos'}
              <span class='absolute top-3 right-3 flex items-center gap-2 rounded-full bg-base-100/85 p-3 font-mono text-xs'>
                {#if post.media.length > 1}<Images size={17} />{post.media.length}{:else}<Play fill='currentColor' size={17} />{/if}
              </span>
            {/if}
          </span>
          <span class='mt-4 flex items-center gap-3 font-mono text-xs tracking-wider uppercase text-secondary'>
            <time datetime={post.date}>{date.format(new Date(post.date))}</time>
            <span class='size-1 rounded-full bg-accent'></span>{t(kind(post))}
          </span>
          <span class='mt-2 line-clamp-2 text-base break-words group-hover:text-accent'>{post.caption || '@producsonstudio'}</span>
        </button>
      {:else}
        <div class='col-span-full py-12 text-center'><p>{t('igEmpty')}</p><button class='btn mt-4' onclick={() => {
          filter = 'igAll'
          year = ''
        }}>{t('igReset')}</button></div>
      {/each}
    </div>
  {/if}
  {#if loading && !refreshing}
    <div aria-hidden='true' class='mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 noscript:hidden'>
      {#each [0, 1, 2] as i (i)}
        <div>
          <div class='skeleton aspect-square w-full motion-reduce:animate-none'></div>
          <div class='skeleton mt-4 h-4 w-1/3 motion-reduce:animate-none'></div>
          <div class='skeleton mt-3 h-5 w-3/4 motion-reduce:animate-none'></div>
        </div>
      {/each}
    </div>
  {/if}
  <div class='mt-8 text-center' aria-live='polite'>
    {#if loading && !refreshing}
      <p class='text-secondary'>{t('igLoading')}</p>
    {:else if retry !== null}
      <div role='alert' class='alert alert-soft alert-warning justify-center'>
        <p>{t('igUnavailable')}</p>
        <button class='btn btn-outline' onclick={() => load(retry ?? 0, retry === 0)}>{t('igRetry')}</button>
      </div>
    {:else if more}
      <button class='btn btn-outline' disabled={loading} onclick={() => load(page + 1)}>{t('igOlder')}</button>
    {/if}
  </div>
  <noscript><p class='text-center'>{t('igUnavailable')}</p></noscript>
  <div class='mt-12 text-center'><a class='inline-flex items-center gap-2 text-base hover:text-accent' href={profile} target='_blank' rel='noreferrer'>{t('igMore')} <ArrowUpRight size={18} /></a></div>
</section>

<dialog bind:this={viewer} class='modal motion-reduce:transition-none' aria-label={t('igPost')} onclose={() => selected = ''}>
  <div class='modal-box w-[96%] max-w-6xl overflow-y-auto p-0'>
    <div class='flex items-center justify-between px-3 py-2'>
      <div class='flex items-center gap-2 font-mono text-sm'>
        <button class='btn btn-circle btn-ghost' aria-label={t('igPrev')} onclick={() => show(posts[(index + posts.length - 1) % posts.length])}><ChevronLeft /></button>
        <span aria-live='polite'>{index + 1} / {posts.length}</span>
        <button class='btn btn-circle btn-ghost' aria-label={t('igNext')} onclick={() => show(posts[(index + 1) % posts.length])}><ChevronRight /></button>
      </div>
      <button class='btn btn-circle btn-ghost' aria-label={t('close')} onclick={() => viewer.close()}><X /></button>
    </div>
    {#if current && media}
      <div class='grid md:grid-cols-[1.6fr_1fr]'>
        <div class='relative flex h-[50dvh] items-center justify-center bg-neutral md:h-[72dvh]'>
          {#key media.image}
            {#if media.video === '' || broken.includes(media.video ?? media.image)}
              <p class='px-14 text-center'>{t('igMissing')}</p>
            {:else if media.video}
              <!-- svelte-ignore a11y_media_has_caption (Original Instagram clips have no separate subtitle track.) -->
              <video controls playsinline preload='metadata' class='size-full object-contain' poster={media.image} src={media.video} onerror={() => broken.push(media.video ?? media.image)}></video>
            {:else}
              <Photo referrerpolicy='no-referrer' decoding='async' src={media.image} onerror={() => broken.push(media.image)} alt={current.caption || t('igPost')} class='size-full object-contain' />
            {/if}
          {/key}
          {#if current.media.length > 1}
            <button aria-label={t('igSlidePrev')} class='btn btn-circle absolute left-2 bg-base-100/85' onclick={() => slide = (slide + current.media.length - 1) % current.media.length}><ChevronLeft /></button>
            <button aria-label={t('igSlideNext')} class='btn btn-circle absolute right-2 bg-base-100/85' onclick={() => slide = (slide + 1) % current.media.length}><ChevronRight /></button>
            <span class='absolute top-3 right-3 rounded-full bg-base-100/85 px-3 py-1 font-mono text-xs' aria-live='polite'>{slide + 1} / {current.media.length}</span>
          {/if}
        </div>
        {#key current.code}
          <div class='overflow-y-auto p-5 text-base md:max-h-[72dvh] md:p-8'>
            <p class='font-display text-xl font-bold'>@producsonstudio</p>
            <time class='font-mono text-xs text-secondary' datetime={current.date}>{date.format(new Date(current.date))}</time>
            <p class='my-6 wrap-anywhere whitespace-pre-line'>{current.caption}</p>
            <a class='inline-flex items-center gap-2 text-accent' href={`https://www.instagram.com/p/${current.code}/`} target='_blank' rel='noreferrer'>{t('igOriginal')} <ArrowUpRight size={18} /></a>
          </div>
        {/key}
      </div>
    {/if}
  </div>
  <form method='dialog' class='modal-backdrop'><button aria-label={t('close')}></button></form>
</dialog>
