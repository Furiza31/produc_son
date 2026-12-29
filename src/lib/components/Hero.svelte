<script lang='ts'>
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import ArrowRight from '@lucide/svelte/icons/arrow-right'
  import { reveal } from '#lib/animations/reveal.js'
  import { href, quote, t } from '#lib/i18n.js'
  import Button from './Button.svelte'

  const { index }: { index: number } = $props()
  const slides = ['micro', 'console', 'session', 'regie']
  let slide = $state(0)
  const photo = $derived(index === 0
    ? slides[slide]
    : ['', 'console', 'film', 'cours'][index])
</script>
<section class={[
  'hero relative isolate overflow-hidden bg-neutral text-base-content',
  index === 0
    ? 'min-h-[clamp(600px,72svh,790px)]'
    : 'min-h-[480px]',
]}>
  {#key photo}
    <img class='absolute inset-0 -z-20 size-full object-cover object-[68%_center] md:object-center' src={`/images/${photo}.webp`} alt={t(photo)} fetchpriority='high' />
  {/key}
  <div class='hero-overlay absolute inset-0 -z-10 bg-transparent bg-linear-to-t from-black/95 via-black/60 to-black/15 md:bg-linear-to-r md:from-black/95 md:via-black/55 md:to-black/10'></div>
  <div class={[
    'hero-content mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] justify-start px-0',
    index === 0
      ? 'pt-44 pb-28 md:pt-24'
      : 'pt-40 pb-14 md:py-22',
  ]}>
    <div {@attach reveal}>
      <p class='mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-widest'><span class='ml-1 size-2 rounded-full bg-primary ring-5 ring-primary/15'></span>Toulouse, France</p>
      <h1 class={[
        'font-display leading-[1.04] font-bold tracking-tighter',
        index === 0
          ? 'text-[clamp(1.8125rem,10vw,6rem)] md:text-[clamp(3.375rem,6.42vw,6rem)]'
          : 'text-[clamp(1.875rem,9vw,4.75rem)] md:text-[clamp(3rem,5vw,4.75rem)]',
      ]}>{#if !index}<span class='sr-only'>Studio Produc’son — </span>{/if}
        {#if !index}{t('intro')}<br />{t('signature')}{:else if index === 2}{t('voice')} &<br />{t('post')}{:else}{t(`nav${index}`)}{/if}<em class='text-primary not-italic'>.</em>
      </h1>
      <p class='mt-6 mb-8 max-w-lg text-base-content/90 md:text-lg'>{t(`desc${index}`)}</p>
      <div class='flex flex-wrap gap-4'>
        {#if index === 0}
          <Button to={href(4)} label={t('project')} />
          <Button to='#spaces' label={t('visit')} secondary down />
        {:else if index === 1}
          <Button to={quote('recording')} label={t('estimate')} />
          <Button to='#rates' label={t('pricing')} secondary down />
        {:else if index === 2}
          <Button to='#voices' label={t('cast')} down />
          <Button to={quote('voice')} label={t('estimate')} secondary />
        {:else}
          <Button to='#courses' label={t('seeCourses')} down />
          <Button to={quote('training')} label={t('info')} secondary />
        {/if}
      </div>
    </div>
  </div>
  {#if !index}
    <div class='absolute inset-x-0 bottom-7 mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] flex items-center justify-end gap-3'>
      <div class='mr-auto flex items-center gap-3 font-mono text-xs md:mr-3' aria-live='polite'><strong>0{slide + 1}</strong><progress aria-hidden='true' class='progress progress-primary h-0.5 w-16 bg-base-content/40 sm:w-24' value={slide + 1} max={slides.length}></progress>0{slides.length}</div>
      <button class='btn btn-circle btn-outline btn-lg border-base-content/60 bg-base-100/40 hover:bg-base-content hover:text-base-100' aria-label={t('prev')} onclick={() => slide = (slide + slides.length - 1) % slides.length}><ArrowLeft size={21} /></button>
      <button class='btn btn-circle btn-outline btn-lg border-base-content/60 bg-base-100/40 hover:bg-base-content hover:text-base-100' aria-label={t('next')} onclick={() => slide = (slide + 1) % slides.length}><ArrowRight size={21} /></button>
    </div>
  {/if}
</section>
