<script lang='ts'>
  import Button from '#lib/components/Button.svelte'
  import Section from '#lib/components/Section.svelte'
  import { quote, t } from '#lib/i18n.js'

  const rates = [
    'Unknown',
    'Std',
    'Unknown',
    'Std',
    'Std',
    'Voice',
    'Home',
    'Plugin',
  ]
  let expanded = $state(rates.map(() => false))
</script>
<Section id='courses' label={t('catalogue')} title={t('courses')}>
  <p>{t('courseInfo')}</p>
  <button class='btn btn-outline my-7' onclick={() => expanded = rates.map(() => !expanded.every(Boolean))}>
    {t(expanded.every(Boolean)
      ? 'collapse'
      : 'compare')}
  </button>
  {#each rates as key, i (i)}
    <details class='collapse collapse-plus rounded-none border-t border-base-content/20' bind:open={expanded[i]}>
      <summary class='collapse-title flex flex-wrap items-center justify-between gap-3 py-6 pl-0 font-display text-xl font-medium md:text-2xl'>{t(`c${i}`)}<small class='font-sans text-sm text-secondary'>{t(`rate${key}`)}</small></summary>
      <div class='collapse-content px-0'>
        <p class='mb-6'>{t(`d${i}`)}</p>
        <div class='pb-8'><Button to={quote('training', `c${i}`)} label={t('info')} /></div>
      </div>
    </details>
  {/each}
</Section>
<Section label={t('training')} title={t('custom')} tone='panel'>
  <div class='grid md:grid-cols-2 gap-10 items-center'>
    <figure><img loading='lazy' src='/images/mix.webp' alt={t('mix')} /></figure>
    <div><p class='mb-6'>{t('customCopy')}</p><Button to={quote('training', 'custom')} label={t('info')} /></div>
  </div>
</Section>
<Section label={t('training')} title={t('fund')}><p>{t('fundCopy')}</p></Section>
