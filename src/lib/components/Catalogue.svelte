<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { getContext, onMount } from 'svelte'
  import { filterEntries, languages } from '#lib/catalog.js'
  import { href, quote, t } from '#lib/i18n.js'
  import Button from './Button.svelte'
  import Section from './Section.svelte'

  const { mode }: { mode: 'voice' | 'featured' | 'phone' | 'library' } = $props()
  const player = getContext<import('#lib/catalog.js').Playback>('player')
  const casting = $derived(mode === 'voice')
  const title = $derived(({
    voice: 'directory',
    featured: 'productions',
    library: 'library',
    phone: 'phone',
  })[mode])
  let query = $state('')
  let limit = $state(10)
  let language = $state('')
  let wanted = $state('')
  let kind = $state('')
  let only = $state(false)
  let favorites = $state<string[]>([])
  const hits = $derived(filterEntries(mode, query, language, only, favorites))
  const link = $derived(href(4, `?${new URLSearchParams({
    topic: 'voice',
    voices: favorites.join(','),
    language: wanted,
    kind,
  })}`))
  onMount(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem('voice-list') || '[]')
      if (Array.isArray(stored))
        favorites = stored.filter(v => /^v\d{2}$/.test(v))
    }
    catch { /* Optional storage may be blocked. */ }
  })
  function toggle(id: string) {
    favorites = favorites.includes(id)
      ? favorites.filter(n => n !== id)
      : [...favorites, id]
    try {
      sessionStorage.setItem('voice-list', JSON.stringify(favorites))
    }
    catch { /* kept in memory */ }
  }
</script>
<Section id={casting ? 'voices' : mode} label={casting
  ? 'Casting'
  : t('listen')} title={t(title)} tone={mode === 'library'
  ? 'panel'
  : ''}>
  {#if casting}<p class='mb-6'>{t('directoryInfo')}</p>{/if}
  {#if mode === 'phone'}<p class='mb-6'>{t('phoneCopy')}</p>{/if}
  {#if casting || mode === 'library'}
    <div class='my-7 flex flex-wrap items-center gap-4'>
      <input class='input input-lg min-w-0 flex-[1_1_17rem] text-base' type='search' aria-label={t(casting ? 'searchVoice' : 'searchMusic')} placeholder={t(casting ? 'searchVoice' : 'searchMusic')} bind:value={query} oninput={() => limit = 10} />
      {#if casting}
        <select class='select select-lg min-w-0 flex-[1_1_12rem] text-base' aria-label={t('allLang')} bind:value={language} onchange={() => limit = 10}>
          <option value="">{t('allLang')}</option>
          <option value='ru'>{t('ru')}</option>
          <option value='unknown'>{t('unknown')}</option>
        </select>
        <button class='btn btn-outline aria-pressed:btn-primary' aria-pressed={only} onclick={() => {
          only = !only
          limit = 10
        }}>♥ {t('favorites')} ({favorites.length})</button>
      {/if}
    </div>
  {/if}
  {#if hits.some(a => !a.src)}<p class='text-sm mb-5'>{t('demos')}</p>{/if}
  <p class='sr-only' aria-live='polite'>{hits.length} {t(title)}</p>
  {#each hits.slice(0, limit) as item (item.id)}
    <div class='flex items-center gap-2 border-t border-base-content/20 py-3 text-sm md:gap-4 md:text-base'>
      {#if casting}
        <div class='avatar max-[360px]:hidden'>
          <div class='grid! size-9 place-items-center rounded-full bg-base-300 text-secondary md:size-12'>
            {#if item.photo}<img loading='lazy' src={`/images/${item.photo}.webp`} alt="" />
            {:else}{item.name[0]}{/if}
          </div>
        </div>
      {/if}
      <strong class='min-w-0 flex-1 font-medium wrap-anywhere'>{item.name}</strong>
      <small class='hidden font-mono text-xs tracking-wide uppercase text-muted md:block'>{t(item.language || (item.category === 'music'
        ? 'nav1'
        : item.category))}</small>
      {#if item.src}
        <button class='btn btn-outline aria-pressed:btn-primary' onclick={() => player.toggle(item)}>{player.active(item.id)
          ? `Ⅱ ${t('pause')}`
          : `▶ ${t('play')}`}</button>
      {:else}
        <a class='link link-hover flex min-h-11 max-w-[42%] items-center text-sm text-secondary' href={resolve((quote(item.category === 'music'
          ? 'recording'
          : 'voice', item.id)) as Path)}>{t('demo')} ↗</a>
      {/if}
      {#if casting}
        <button class='btn btn-circle btn-ghost text-2xl aria-pressed:text-primary' aria-label={`${t('choose')} · ${item.name}`} aria-pressed={favorites.includes(item.id)} onclick={() => toggle(item.id)}>
          {favorites.includes(item.id)
            ? '♥'
            : '♡'}
        </button>
      {/if}
    </div>
  {:else}
    <p>{t('empty')}</p>
  {/each}
  {#if hits.length > limit}
    <button class='btn btn-outline aria-pressed:btn-primary mt-6' onclick={() => limit += 10}>{t('more')} · {limit}/{hits.length}</button>
  {/if}
  {#if casting}
    <div class='my-7 flex flex-wrap items-center gap-4'>
      <select class='select select-lg min-w-0 flex-[1_1_12rem] text-base' aria-label={t('wish')} bind:value={wanted}>
        <option value="">{t('wish')}</option>
        {#each languages as code (code)}<option value={code}>{t(code)}</option>{/each}
      </select>
      <select class='select select-lg min-w-0 flex-[1_1_12rem] text-base' aria-label={t('kind')} bind:value={kind}>
        <option value="">{t('kind')}</option>
        {#each ['female', 'male'] as type (type)}<option value={type}>{t(type)}</option>{/each}
      </select>
      <Button to={link} label={t('estimate') + (favorites.length
        ? ` (${favorites.length})`
        : '')} />
    </div>
  {:else if mode === 'featured'}
    <div class='mt-8'><Button secondary to={href(2, '#voices')} label={t('cast')} /></div>
  {/if}
</Section>
