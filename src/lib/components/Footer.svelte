<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { href, t } from '#lib/i18n.js'
  import { recipient } from '#lib/studio.js'
  import Brand from './Brand.svelte'
  import Button from './Button.svelte'
  import Section from './Section.svelte'

  const { index }: { index: number } = $props()
</script>
{#if index > 0 && index < 4}
  <Section label={t(`nav${index}`)} title={t('faq')}>
    {#each [index, index + 3] as n (n)}
      <details class='collapse collapse-plus rounded-none border-t border-base-300'>
        <summary class='collapse-title pl-0 font-semibold'>{t(`q${n}`)}</summary>
        <p class='collapse-content px-0 text-secondary'>{t(n === 1
          ? 'stage0'
          : `a${n}`)}</p>
      </details>
    {/each}
  </Section>
{/if}
{#if index !== 4}
  <Section label='Studio Produc’son' title={t('cta')} tone='ivory'>
    <div class='flex flex-wrap justify-between gap-6 items-center'><p>{t('ctaCopy')}</p><Button to={href(4)} label={t('contact')} /></div>
  </Section>
{/if}
<footer class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] border-t border-base-300 py-16 text-sm leading-7'>
  <div class='footer gap-10 pb-12 md:grid-cols-[1.4fr_1fr_1fr] [&_a]:hover:text-accent'>
    <div><Brand /><p class='my-5'>{t('footer')}</p>
      <div class='flex gap-5'><a href='https://www.instagram.com/producsonstudio/'>Instagram ↗</a><a href='https://www.youtube.com/@MrProducson'>YouTube ↗</a></div>
    </div>
    <div class='flex flex-col items-start'>{#each [0, 1, 2, 3, 5, 4] as n (n)}<a href={resolve((href(n)) as Path)}>{t(`nav${n}`)}</a>{/each}</div>
    <address class='block not-italic wrap-anywhere'>4 rue des Libellules<br />31400 Toulouse, France<br />
      <a href='tel:+33534315682'>05 34 31 56 82</a><br />
      <a href={`mailto:${recipient}`}>{recipient}</a>
    </address>
  </div>
  {#each ['legal', 'privacy'] as item (item)}
    <details class='collapse collapse-plus rounded-none border-t border-base-300' id={item}><summary class='collapse-title px-0 font-medium'>{t(item)}</summary><p class='collapse-content px-0'>{t(`${item}Copy`)}</p></details>
  {/each}
  <p class='mt-8 text-sm'>© {new Date().getFullYear()} Studio Produc’son</p>
</footer>
