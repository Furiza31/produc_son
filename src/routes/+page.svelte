<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { reveal } from '#lib/animations/reveal.js'
  import Catalogue from '#lib/components/Catalogue.svelte'
  import Credits from '#lib/components/Credits.svelte'
  import Rooms from '#lib/components/Rooms.svelte'
  import Section from '#lib/components/Section.svelte'
  import { href, t } from '#lib/i18n.js'
</script>
<div class='bg-base-200'>
  <dl class='stats mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] grid grid-flow-row grid-cols-2 gap-y-8 py-10 lg:grid-cols-4 lg:py-12'>
    {#each [
      t('years'),
      '100 m²',
      '3',
      '10 min',
    ] as fact, i (i)}
      <div class='stat flex min-w-0 flex-col-reverse justify-end gap-3 border-base-content/20 px-0 py-0 max-lg:even:border-e-0 even:pl-5 lg:not-first:pl-12'><dt class='stat-title font-mono text-[10px] whitespace-normal uppercase tracking-wide text-secondary sm:text-xs'>{t(`fact${i}`)}</dt><dd class='stat-value font-display text-[clamp(1.75rem,8vw,3.75rem)] font-semibold tracking-tighter md:text-5xl lg:text-[4vw] 2xl:text-6xl'>{fact}</dd></div>
    {/each}
  </dl>
</div>
<Section label={t('services')} title={t('work')}>
  {#each ['console', 'film', 'cours'] as image, i (i)}
    <a class='group relative grid items-center gap-5 border-t border-base-300 py-7 hover:text-primary md:grid-cols-[34%_1fr_auto] md:gap-12' href={resolve((href(i + 1)) as Path)} {@attach reveal}>
      <figure class='aspect-2/1'><img class='size-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105' loading='lazy' src={`/images/${image}.webp`} alt={t(image)} /></figure>
      <div><small class='font-mono text-primary'>0{i + 1}</small><h3>{t(`nav${i + 1}`)}</h3><p>{t(`service${i + 1}`)}</p></div>
      <span class='text-3xl text-primary max-md:absolute max-md:top-7 max-md:right-0 max-md:bg-base-100 max-md:px-3' aria-hidden='true'>↗</span>
    </a>
  {/each}
</Section>
<Rooms />
<Catalogue mode='featured' />
<Credits />
<Section label={t('news')} title={t('life')} tone='panel'>
  <div class='grid gap-10 md:grid-cols-2'>
    <div><h3>{t('nav1')}</h3><p class='my-5'>{t('sessionNews')}</p><a href='https://www.instagram.com/producsonstudio/'>Instagram ↗</a></div>
    <div><h3>{t('ads')}</h3><p class='my-5'>{t('adNews')}</p><a href={resolve((href(3)) as Path)}>{t('dates')} ↗</a></div>
  </div>
</Section>
