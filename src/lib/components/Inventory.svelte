<script lang='ts'>
  import { fold } from '#lib/catalog.js'
  import gear from '#lib/data/gear.json'
  import { lang, t } from '#lib/i18n.js'
  import fr from '../../../messages/fr.json'
  import Section from './Section.svelte'

  let query = $state('')
  let category = $state<string | number>('')
  const translations = [
    'grand',
    'upright',
    'monitorMix',
    'cans',
    'keys',
    'bass',
    'valve',
    'tube',
    'ribbon',
    'pair',
    'reamp',
    'drums',
    'guitar',
  ] as const
  function translate(name: string) {
    if (lang() === 'fr')
      return name
    return translations.reduce((s, key) => s.replaceAll(fr[key], t(key)), name).replaceAll('Stéréo', 'Stereo')
  }
  const groups = $derived(gear.map((items, id) => ({
    id,
    items: items.map(translate).filter(item => fold(`${t(`g${id}`)} ${item}`).includes(fold(query))),
  })).filter(group => (category === '' || group.id === category) && group.items.length))
</script>
<Section label={t('inventory')} title={t('gear')} id='gear' tone='panel'>
  <p class='mb-6 max-w-3xl'>{t('gearCopy')}</p>
  <div class='my-7 flex flex-wrap items-center gap-4'>
    <input class='input input-lg min-w-0 flex-[1_1_17rem] text-base' type='search' aria-label={t('searchGear')} placeholder={t('searchGear')} bind:value={query} />
    <select class='select select-lg min-w-0 flex-[1_1_12rem] text-base' aria-label={t('categories')} bind:value={category}>
      <option value="">{t('categories')}</option>
      {#each gear as _, i (i)}<option value={i}>{t(`g${i}`)}</option>{/each}
    </select>
  </div>
  {#key `${query}:${category}`}
    {#each groups as group (group.id)}
      <details class='collapse collapse-plus rounded-none border-t border-base-content/20' open={!!query || category !== ''}>
        <summary class='collapse-title flex flex-wrap items-center justify-between gap-3 py-6 pl-0 font-display text-xl font-medium md:text-2xl'>{t(`g${group.id}`)}<small class='font-sans text-sm text-secondary'>{group.items.length}</small></summary>
        <ul class='collapse-content px-0 md:columns-2'>{#each group.items as item, position (position)}<li class='py-1'>{item}</li>{/each}</ul>
      </details>
    {:else}<p role='status'>{t('empty')}</p>{/each}
  {/key}
</Section>
