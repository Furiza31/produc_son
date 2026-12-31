<script lang='ts'>
  import { artists, releases } from '#lib/catalog.js'
  import { quote, t } from '#lib/i18n.js'
  import Button from './Button.svelte'
  import Hero from './Hero.svelte'

  const { voice, link }: { voice: boolean, link?: string } = $props()
</script>
<Hero index={voice ? 2 : 1}>
  <div class='max-w-xl'>
    <h1 class='font-display text-[clamp(2rem,7vw,4rem)] leading-none font-bold tracking-tighter'>
      {#if voice}{t('voicePitch')}{:else}{t('nav1')}{/if}<span class='text-accent'>.</span>
    </h1>
    <p class='mt-4 text-base text-base-content/90'>{voice
      ? t('nav2')
      : t('service1')}</p>
    <p class='mt-2 font-display text-lg font-semibold'>
      {#if voice}{artists.length} {t('voiceCount')} · {artists.flatMap(a => a.clips).length} {t('samples')}
      {:else}<a href='#rates' class='link link-hover text-accent'>{t('rate')}</a> · {releases.filter(r => r.src).length} {t('samples')}{/if}
    </p>
    <div class='mt-5 flex flex-wrap gap-3 max-sm:[&_a]:w-auto max-sm:[&_a]:px-3 max-sm:[&_a]:gap-1 max-sm:[&_a]:text-xs max-sm:[&_a]:min-h-11 max-sm:[&_svg]:hidden'>
      <Button to={voice ? '#voices' : '#featured'} label={t(voice ? 'cast' : 'listenMusic')} down />
      <Button to={link ?? quote('recording')} label={t('estimate')} secondary />
    </div>
  </div>
</Hero>
