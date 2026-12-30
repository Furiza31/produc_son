<script lang='ts'>
  import Button from '#lib/components/Button.svelte'
  import Inventory from '#lib/components/Inventory.svelte'
  import Photo from '#lib/components/Photo.svelte'
  import Releases from '#lib/components/Releases.svelte'
  import Rooms from '#lib/components/Rooms.svelte'
  import Section from '#lib/components/Section.svelte'
  import ShowcaseHero from '#lib/components/ShowcaseHero.svelte'
  import { quote, t } from '#lib/i18n.js'
  import { photoSet } from '#lib/images.js'

  let dialog: HTMLDialogElement
  let photo = $state('')
</script>
<ShowcaseHero voice={false} />
<div class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] flex flex-wrap gap-x-6 gap-y-2 py-5 text-sm font-medium [&_a]:hover:text-accent'>
  {#each [
    'rates',
    'servicesMusic',
    'spaces',
    'gallery',
    'gear',
  ] as id (id)}
    <a href={`#${id}`}>{t(id)} ↓</a>
  {/each}
</div>
<Releases />
<Section label={t('rates')} title={t('rate')} tone='ivory' id='rates'>
  <div class='flex flex-wrap items-center gap-4'><p class='grow'>{t('extra')}</p><Button to={quote('recording')} label={t('estimate')} /></div>
</Section>
<Section id='servicesMusic' label='Production' title={t('stages')}>
  {#each ['recording', 'mixing', 'mastering'] as name, i (i)}
    <div class='grid gap-4 border-t border-base-300 py-7 md:grid-cols-[2fr_3fr]'><h3><em class='mr-3 font-mono text-sm text-accent not-italic'>0{i + 1}</em> {t(name)}</h3><p>{t(`stage${i}`)}</p></div>
  {/each}
  <p class='mt-8'>{t('rent')}</p>
</Section>
<Rooms />

<Section id='gallery' label='Studio Produc’son' title={t('gallery')}>
  <div class='grid grid-cols-2 gap-3 md:grid-cols-4'>
    {#each [
      'piano',
      'clavier',
      'faders',
      'cordes',
      'rack',
      'batterie',
    ] as n (n)}
      <button class='group h-[clamp(150px,18vw,260px)] cursor-pointer overflow-hidden rounded-box first:col-span-2 last:col-span-2' onclick={() => {
        photo = n
        dialog.showModal()
      }}><Photo class='size-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105' loading='lazy' decoding='async' srcset={photoSet(n)} sizes='(min-width: 768px) min(45vw, 640px), 100vw' src={`/images/${n}.webp`} alt={t(n)} /></button>
    {/each}
  </div>
</Section>
<dialog class='modal' bind:this={dialog} onclose={() => photo = ''} aria-label={photo
  ? t(photo)
  : t('gallery')}>
  <div class='modal-box max-w-4xl bg-base-200 p-3'>
    <button class='btn btn-ghost mb-2 ml-auto flex' onclick={() => dialog.close()}>{t('close')} ×</button>
    {#if photo}<Photo class='max-h-[75vh] w-full object-contain' src={`/images/${photo}.webp`} alt={t(photo)} />{/if}
  </div>
  <form method='dialog' class='modal-backdrop'><button>{t('close')}</button></form>
</dialog>
<Inventory />
