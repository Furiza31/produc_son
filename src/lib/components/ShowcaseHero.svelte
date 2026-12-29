<script lang='ts'>
  import { reveal } from '#lib/animations/reveal.js'
  import { quote, t } from '#lib/i18n.js'
  import Button from './Button.svelte'

  const { voice }: { voice: boolean } = $props()
  const mosaic = $derived(voice
    ? [
      1,
      18,
      8,
      2,
      4,
      50,
      21,
      28,
      40,
      44,
      55,
      49,
    ]
    : [
      16,
      41,
      3,
      26,
      2,
      1,
      42,
      13,
      35,
      20,
      9,
      15,
    ])
</script>
<section class='relative isolate overflow-hidden border-b border-base-300 bg-base-200'>
  <div aria-hidden='true' class='absolute top-1/2 -right-8 -z-20 grid w-[115%] -translate-y-1/2 -rotate-9 grid-cols-4 gap-2 opacity-70 sm:w-[85%] lg:w-[61%] lg:opacity-95'>
    {#each mosaic as id (id)}
      <img alt="" class='aspect-square size-full rounded-box object-cover' src={`/images/${voice ? 'portrait' : 'album'}-${id}.webp`} />
    {/each}
  </div>
  <div class='absolute inset-0 -z-10 bg-linear-to-r from-base-100 via-base-100/85 to-base-100/40 md:via-base-100/75 md:to-transparent'></div>
  <div class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl py-8 md:w-[89%] md:py-10'>
    <div class='max-w-xl' {@attach reveal}>
      <p class='mb-3 flex items-center gap-3 font-mono text-xs tracking-widest uppercase'><span class='size-2 rounded-full bg-primary ring-4 ring-primary/15'></span>Studio Produc’son · Toulouse</p>
      <h1 class='font-display text-[clamp(2rem,7vw,4rem)] leading-none font-bold tracking-tighter'>
        {#if voice}{t('voice')} &<br />{t('post')}{:else}{t('nav1')}{/if}<span class='text-primary'>.</span>
      </h1>
      <div class='mt-5 flex flex-wrap gap-3 max-sm:[&_a]:w-auto max-sm:[&_a]:px-3 max-sm:[&_a]:gap-1 max-sm:[&_a]:text-xs max-sm:[&_a]:min-h-11 max-sm:[&_svg]:hidden'>
        <Button to={voice ? '#voices' : '#featured'} label={t(voice ? 'cast' : 'listenMusic')} down />
        <Button to={voice
          ? quote('voice')
          : '#rates'} label={t(voice ? 'estimate' : 'pricing')} secondary down={!voice} />
      </div>
    </div>
  </div>
</section>
