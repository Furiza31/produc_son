<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import Heart from '@lucide/svelte/icons/heart'
  import Search from '@lucide/svelte/icons/search'
  import { onMount } from 'svelte'
  import { artists, filterVoices, languages, voiceLanguages } from '#lib/catalog.js'
  import { href, t } from '#lib/i18n.js'
  import Button from './Button.svelte'
  import SampleCard from './SampleCard.svelte'
  import Section from './Section.svelte'

  const { intro }: { intro: import('svelte').Snippet<[string]> } = $props()
  const uses = [
    ...new Set(artists.flatMap(a => a.clips.map(c => c.label))),
  ]
  let usage = $state('')
  let category = $state('')
  let query = $state('')
  let limit = $state(10)
  let language = $state('')
  let wanted = $state('')
  let kind = $state('')
  let only = $state(false)
  let favorites = $state<string[]>([])
  let listenable = $state(false)
  const hits = $derived(filterVoices(query, language, only, favorites)
    .filter(artist => !category || artist.kind === category)
    .filter(artist => !listenable || artist.src)
    .map(artist => ({
      ...artist,
      clips: artist.clips.filter(clip => (!language || clip.language === language) && (!usage || clip.label === usage)),
    })).filter(artist => !usage || artist.clips.length))
  const queue = $derived(hits.flatMap(artist => artist.clips))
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
        favorites = artists.filter(artist => stored.includes(artist.id)).map(artist => artist.id)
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
{@render intro(link)}
<Section compact id='voices' label='Casting' title={t('directory')}>
  <div class='mb-4 grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:gap-3'>
    <label class='input input-lg col-span-2 w-full min-w-0 flex-[1_1_15rem] text-base'>
      <Search size={18} /><input type='search' aria-label={t('searchVoice')} placeholder={t('searchVoice')} bind:value={query} oninput={() => limit = 10} />
    </label>
    <select class='select select-lg col-span-2 w-full min-w-0 flex-[1_1_12rem] text-base' aria-label={t('allLang')} bind:value={language} onchange={() => limit = 10}>
      <option value="">{t('allLang')}</option>
      {#each voiceLanguages as code (code)}<option value={code}>{t(code)}</option>{/each}
      <option value='unknown'>{t('unknown')}</option>
    </select>
    <select class='select select-lg w-full min-w-0 flex-[1_1_11rem] text-base' aria-label={t('allTypes')} bind:value={category} onchange={() => limit = 10}>
      <option value=''>{t('allVoices')}</option>
      {#each ['female', 'male', 'unclassified'] as type (type)}<option value={type}>{t(type)}</option>{/each}
    </select>
    <select class='select select-lg w-full min-w-0 flex-[1_1_11rem] text-base' aria-label={t('allUses')} bind:value={usage} onchange={() => limit = 10}>
      <option value=''>{t('allUses')}</option>
      {#each uses as use (use)}<option value={use}>{t(use)}</option>{/each}
    </select>
    <button class='btn btn-outline h-12 aria-pressed:text-accent' aria-pressed={listenable} onclick={() => listenable = !listenable}>{t('listenNow')}</button>
    <button class='btn btn-outline h-12 aria-pressed:text-accent' aria-pressed={only} onclick={() => {
      only = !only
      limit = 10
    }}><Heart size={16} fill={only ? 'currentColor' : 'none'} />{t('favorites')} ({favorites.length})</button>
  </div>
  <div class='mb-5 flex items-center gap-3 font-mono text-xs text-secondary' aria-live='polite'>
    {hits.length} {t('voiceCount')} · {queue.length} {t('samples')} <span class='h-px flex-1 bg-base-300'></span>
    {#if hits.length > 10}
      <button class='link link-hover text-xs text-base-content' onclick={() => limit = limit >= hits.length
        ? 10
        : hits.length}>{t(limit >= hits.length
        ? 'viewLess'
        : 'viewAll')}</button>
    {/if}
  </div>
  {#if favorites.length}
    <div class='sticky top-20 z-20 mb-4 flex items-center justify-between gap-2 rounded-box bg-base-200 p-3 text-sm shadow-lg lg:top-24'>
      <a class='link' href='#selection'>{t('review')} ({favorites.length})</a>
      <a class='btn btn-primary' href={resolve(link as Path)}>{t('project')}</a>
    </div>
  {/if}
  <div class='grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5'>
    {#each hits.slice(0, limit) as artist (artist.id)}
      <SampleCard item={artist} clips={artist.clips} {queue} favorite={favorites.includes(artist.id)} onFavorite={() => toggle(artist.id)} />
    {:else}
      <p class='col-span-full' role='status'>{t('empty')}</p>
    {/each}
  </div>
  <div class='mt-8 flex flex-wrap justify-center gap-3'>
    {#if hits.length > limit}
      <button class='btn btn-outline' onclick={() => limit += 10}>{t('more')} · {limit}/{hits.length}</button>
    {/if}

  </div>
  <div id='selection' class='mt-8 scroll-mt-24 rounded-box bg-base-200 p-5 md:p-8'>
    <h3>{t('chooseProject')}</h3>
    <p class='mt-2 text-sm text-muted'>{t('directoryInfo')}</p>
    {#if favorites.length}
      <div class='mt-4 flex flex-wrap gap-2'>
        {#each artists.filter(artist => favorites.includes(artist.id)) as artist (artist.id)}
          <button class='btn btn-sm btn-soft btn-primary' aria-label={`${t('removeVoice')} · ${artist.name}`} onclick={() => toggle(artist.id)}>{artist.name} ×</button>
        {/each}
      </div>
    {/if}
    <div class='mt-5 flex flex-wrap items-center gap-4'>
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
  </div>
</Section>
