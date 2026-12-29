<script lang='ts'>
  import { t } from '#lib/i18n.js'
  import Section from './Section.svelte'
</script>
<Section label={t('credits')} title={t('recorded')}>
  <div class='grid gap-10 lg:grid-cols-2 items-center'>
    <div class='flex gap-4'>
      {#each [
        ['barber', 'Will Barber — Alone'],
        ['bonnin', 'Séverine Bonnin'],
      ] as cover (cover[0])}
        <img class='w-2/5 max-w-56 aspect-square object-cover' loading='lazy' src={`/images/${cover[0]}.webp`} alt={cover[1]} />
      {/each}
    </div>
    <div><h3>{t('nav1')}</h3><p class='my-4'>Will Barber, Thierry Gomar, Troubadours Art Ensemble, Patrick Sébastien, Muriel Batbie-Castell.</p>
      <h3>{t('image')}</h3><p class='mt-4'>Bouygues Telecom, Suez, Walibi, Midi Olympique, Pierre Fabre.</p></div>
  </div>
</Section>
