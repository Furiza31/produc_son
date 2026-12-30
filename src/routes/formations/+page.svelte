<script lang='ts'>
  import Button from '#lib/components/Button.svelte'
  import Photo from '#lib/components/Photo.svelte'
  import Section from '#lib/components/Section.svelte'
  import { quote, t } from '#lib/i18n.js'
  import { photoSet } from '#lib/images.js'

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
  {#if expanded.every(Boolean)}
    <table class='table table-zebra mb-8 w-full table-fixed text-sm sm:text-base'>
      <thead><tr><th class='w-2/5'>{t('courseName')}</th><th>{t('options')}</th></tr></thead>
      <tbody>
        {#each rates as rate, i (i)}
          <tr><th class='wrap-anywhere'>{t(`c${i}`)}</th><td>{#each t(`rate${rate}`).split(' / ') as option (option)}<div>{option}</div>{/each}</td></tr>
        {/each}
      </tbody>
    </table>
  {/if}
  {#each rates as key, i (i)}
    <details class='collapse collapse-plus rounded-none border-t border-base-content/20' bind:open={expanded[i]}>
      <summary class='collapse-title flex flex-wrap items-center justify-between gap-3 py-6 pl-0 font-display text-xl font-medium md:text-2xl'>{t(`c${i}`)}<small class='flex flex-wrap gap-x-5 gap-y-1 font-sans text-sm text-secondary'>{#each t(`rate${key}`).split(' / ') as option (option)}<span>{option}</span>{/each}</small></summary>
      <div class='collapse-content px-0'>
        <h4 class='font-bold'>{t('goals')}</h4>
        <p class='my-3'>{t(`d${i}`)}</p>
        <p class='mb-6 text-secondary'>{t('courseAsk')}</p>
        <div class='pb-8'><Button to={quote('training', `c${i}`)} label={t('info')} /></div>
      </div>
    </details>
  {/each}
</Section>
<Section label={t('training')} title={t('custom')} tone='panel'>
  <div class='grid md:grid-cols-2 gap-10 items-center'>
    <figure><Photo width='1009' height='412' loading='lazy' decoding='async' srcset={photoSet('mix')} sizes='(min-width: 768px) min(45vw, 620px), 100vw' src='/images/mix.webp' alt={t('mix')} /></figure>
    <div><p class='mb-6'>{t('customCopy')}</p><Button to={quote('training', 'custom')} label={t('info')} /></div>
  </div>
</Section>
<Section label={t('training')} title={t('fund')}><p class='mb-6'>{t('fundCopy')}</p><Button to={quote('training')} label={t('seeSessions')} /></Section>
