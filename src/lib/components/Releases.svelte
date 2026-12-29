<script lang='ts'>
  import Search from '@lucide/svelte/icons/search'
  import { fold, releases } from '#lib/catalog.js'
  import { t } from '#lib/i18n.js'
  import SampleCard from './SampleCard.svelte'
  import Section from './Section.svelte'

  const genres = [
    ...new Set(releases.map(release => release.genre)),
  ]
  let query = $state('')
  let genre = $state('')
  let listenable = $state(false)
  let expanded = $state(false)
  const keyword = $derived(fold(query))
  const hits = $derived(releases.filter(item => (!listenable || item.src)
    && (!genre || item.genre === genre)
    && fold(`${item.name} ${t(item.genre)}`).includes(keyword)))
</script>

<Section compact label={t('credits')} title={t('recorded')} id='featured'>
  <div class='mb-4 flex flex-wrap items-center gap-3'>
    <label class='input input-lg w-full min-w-0 flex-[1_1_17rem] text-base'>
      <Search size={18} /><input type='search' aria-label={t('searchArtist')} placeholder={t('searchArtist')} bind:value={query} />
    </label>
    <select class='select select-lg min-w-0 flex-[1_1_12rem] text-base' aria-label={t('allGenres')} bind:value={genre}>
      <option value="">{t('allGenres')}</option>
      {#each genres as key (key)}<option value={key}>{t(key)}</option>{/each}
    </select>
    <button class='btn btn-outline h-12 aria-pressed:text-primary' aria-pressed={listenable} onclick={() => listenable = !listenable}>{t('listenNow')}</button>
  </div>
  <div class='mb-5 flex items-center gap-3 font-mono text-xs text-secondary' aria-live='polite'>
    {hits.length} {t('musicCount')} · {hits.filter(item => item.src).length} {t('samples')} <span class='h-px flex-1 bg-base-300'></span>
    {#if hits.length > 12}<button class='link link-hover text-xs text-base-content' aria-expanded={expanded} onclick={() => expanded = !expanded}>{t(expanded ? 'viewLess' : 'viewAll')}</button>{/if}
  </div>
  <div class='grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'>
    {#each hits.slice(0, expanded ? hits.length : 12) as item (item.id)}
      <SampleCard {item} clips={[item]} queue={hits} />
    {:else}
      <p class='col-span-full' role='status'>{t('empty')}</p>
    {/each}
  </div>

</Section>
