<script lang='ts'>
  import Photo from '#lib/components/Photo.svelte'
  import { t } from '#lib/i18n.js'
  import { photoSet } from '#lib/images.js'
  import Section from './Section.svelte'

  const rooms = [
    ['studioA', 64],
    ['studioB', 25],
    ['micro', 10],
    ['regie', 25],
  ] as const
  let selected = $state(0)
</script>
<Section id='spaces' label={t('tour')} title={t('spaces')} tone='panel'>
  <p class='mb-7 max-w-3xl text-secondary'>{t('studioVisit')}</p>
  <div class='grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-16 items-center'>
    <figure class='aspect-[1.55]'>{#key selected}<Photo class='size-full object-cover' loading='lazy' decoding='async' srcset={photoSet(rooms[selected][0])} sizes='(min-width: 1024px) min(82vw, 1120px), 160vw' src={`/images/${rooms[selected][0]}.webp`} alt={t(rooms[selected][0])} />{/key}</figure>
    <div>
      {#each rooms as room, i (i)}
        <button class='btn btn-ghost h-auto w-full justify-between rounded-none border-x-0 border-t border-b-0 border-base-content/20 px-0 py-5 font-display text-xl tracking-tight hover:text-accent aria-pressed:text-accent lg:text-2xl' aria-pressed={i === selected} onclick={() => selected = i}>
          {[
            'Studio A',
            'Studio B',
            t('booth'),
            t('regie'),
          ][i]}<small class='font-mono text-sm'>{room[1]} m²</small>
        </button>
      {/each}
      <p class='mt-6 min-h-20' aria-live='polite'>{t(`room${selected}`)}</p>
    </div>
  </div>
</Section>
