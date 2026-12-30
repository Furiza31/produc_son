<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { reveal } from '#lib/animations/reveal.js'
  import { artists } from '#lib/catalog.js'
  import Catalogue from '#lib/components/Catalogue.svelte'
  import Credits from '#lib/components/Credits.svelte'
  import Photo from '#lib/components/Photo.svelte'
  import Rooms from '#lib/components/Rooms.svelte'
  import Section from '#lib/components/Section.svelte'
  import { href, t } from '#lib/i18n.js'
  import { photoSet } from '#lib/images.js'
</script>
<div class='bg-base-200'>
  <dl class='stats mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] grid grid-flow-row grid-cols-2 gap-y-5 py-6 lg:grid-cols-4 lg:py-8' {@attach reveal}>
    {#each [
      t('years'),
      '100 m²',
      '3',
      '10 min',
    ] as fact, i (i)}
      <div class='stat flex min-w-0 flex-col-reverse justify-end gap-3 border-base-content/20 px-0 py-0 max-lg:even:border-e-0 even:pl-5 lg:not-first:pl-12'><dt class='stat-title font-mono text-xs whitespace-normal uppercase tracking-wide text-secondary sm:text-xs'>{t(`fact${i}`)}</dt><dd class='stat-value font-display text-[clamp(1.75rem,8vw,3.75rem)] font-semibold tracking-tighter md:text-5xl lg:text-[4vw] 2xl:text-6xl'>{fact}</dd></div>
    {/each}
  </dl>
</div>
<Catalogue mode='featured' />
<Section tone='panel' label={t('services')} title={t('work')}>
  <div class='grid gap-5 md:grid-cols-3'>
    {#each ['console', 'film', 'cours'] as image, i (i)}
      <a class='group relative flex flex-col gap-4 hover:text-accent' href={resolve((href(i + 1)) as Path)}>
        <figure class='aspect-2/1 max-md:aspect-[3/1]'><Photo class='size-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105' loading='lazy' decoding='async' srcset={photoSet(image)} sizes='(min-width: 768px) min(30vw, 416px), 100vw' src={`/images/${image}.webp`} alt={t(image)} /></figure>
        <div><small class='font-mono text-accent'>{[
          t('rate'),
          `${artists.length} ${t('voiceCount')} · ${artists.flatMap(a => a.clips).length} ${t('samples')}`,
          t('coursesCount'),
        ][i]}</small><h3>{t(`nav${i + 1}`)}</h3><p>{t(`service${i + 1}`)}</p></div>
        <span class='absolute top-0 right-0 bg-base-100 px-3 text-3xl text-accent' aria-hidden='true'>↗</span>
      </a>
    {/each}
  </div>
  <a class='link mt-6 inline-block' href='#spaces'>{t('visit')} ↓</a>
</Section>
<Credits />
<Rooms />
<Section label={t('engineer')} title={t('team')}>
  <div class='grid items-center gap-8 md:grid-cols-2'>
    <figure><Photo loading='lazy' decoding='async' srcset={photoSet('cyril-chateau')} sizes='(min-width: 768px) min(45vw, 624px), 100vw' class='w-full' width='1009' height='412' src='/images/cyril-chateau.webp' alt={t('teamPhoto')} /></figure>
    <div><h3>Cyril Chateau</h3><p class='mt-3 text-secondary'>{t('teamCopy')}</p></div>
  </div>
</Section>
<Section label={t('news')} title={t('life')} tone='panel'>
  <div class='grid gap-8 md:grid-cols-3'>
    <div><h3>{t('nav1')}</h3><p class='my-5'>{t('sessionNews')}</p><a class='link' href={resolve(href(5) as Path)}>{t('seeJournal')} →</a></div>
    <div><h3>{t('ads')}</h3><p class='my-5'>{t('adNews')}</p><a href={resolve((href(2, '#post')) as Path)}>{t('seePost')} ↗</a></div>
    <div><h3>{t('nav3')}</h3><p class='my-5'>{t('coursesCount')}</p><a href={resolve(href(4, '?topic=training') as Path)}>{t('seeSessions')} ↗</a></div>
  </div>
</Section>
