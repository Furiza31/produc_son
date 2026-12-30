<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { entries, filterEntries } from '#lib/catalog.js'
  import Photo from '#lib/components/Photo.svelte'
  import { href, quote, t } from '#lib/i18n.js'
  import Button from './Button.svelte'
  import PlayButton from './PlayButton.svelte'
  import Section from './Section.svelte'

  const { mode }: { mode: 'featured' | 'library' | 'phone' } = $props()
  let query = $state('')
  let limit = $state(10)
  const hits = $derived.by(() => {
    const results = filterEntries(mode, query)
    if (mode === 'featured') {
      for (const id of ['v06', 't1']) {
        const sample = entries.find(item => item.id === id && item.src)
        if (sample) {
          results.push({
            ...sample,
            label: id === 't1'
              ? 'phone'
              : sample.label,
          })
        }
      }
    }
    return results
  })
</script>
<Section id={mode} label={t('listen')} title={t(mode === 'featured'
  ? 'productions'
  : mode)} tone={mode === 'library'
  ? 'panel'
  : ''}>
  {#if mode === 'phone'}<p class='mb-6'>{t('phoneCopy')}</p>{/if}
  {#if mode === 'library'}
    <input type='search' class='input input-lg mb-7 w-full max-w-lg text-base' aria-label={t('searchMusic')} placeholder={t('searchMusic')} bind:value={query} oninput={() => limit = 10} />
  {/if}
  <div class='grid gap-3 md:grid-cols-2'>
    {#each hits.slice(0, limit) as item (item.id)}
      <div class={[
        'flex items-center gap-3 rounded-box border border-base-content/10 p-3',
        mode === 'library'
          ? 'bg-base-100'
          : 'bg-base-200',
      ]}>
        {#if item.photo}<Photo class='size-14 rounded-field object-cover' loading='lazy' src={`/images/${item.photo}.webp`} alt="" />{/if}
        <div class='min-w-0 flex-1'>
          <strong class='block font-display text-base wrap-anywhere'>{item.name}</strong>
          {#if mode === 'featured' && item.label}<span class='text-sm text-secondary'>{t(item.label)}</span>{/if}
        </div>
        {#if mode !== 'featured'}<a class='link link-hover text-xs text-secondary' href={resolve(quote('voice', item.id) as Path)}>{t('demo')} ↗</a>{/if}
        {#if item.src}<PlayButton {item} queue={hits} />{/if}
      </div>
    {:else}<p>{t('empty')}</p>{/each}
  </div>
  {#if hits.length > limit}
    <button class='btn btn-outline mt-6' onclick={() => limit += 10}>{t('more')} · {limit}/{hits.length}</button>
  {/if}
  {#if mode === 'featured'}
    <div class='mt-8 flex flex-wrap gap-4'>
      <Button to={href(1, '#featured')} label={t('listenMusic')} />
      <Button secondary to={href(2, '#voices')} label={t('cast')} />
    </div>
  {/if}
</Section>
