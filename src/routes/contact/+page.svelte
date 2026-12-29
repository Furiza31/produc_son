<script lang='ts'>
  import { page } from '$app/state'
  import Mail from '@lucide/svelte/icons/mail'
  import { describeRequest, topics } from '#lib/catalog.js'
  import Section from '#lib/components/Section.svelte'
  import { t } from '#lib/i18n.js'
  import { recipient } from '#lib/studio.js'

  const topic = $derived(page.url.searchParams.get('topic') ?? '')
  const subject = $derived(topics.includes(topic)
    ? t(topic)
    : '')
  const body = $derived(describeRequest(page.url.searchParams, t))
  const query = $derived(subject || body
    ? `?subject=${encodeURIComponent(subject || t('project'))}&body=${encodeURIComponent(body)}`
    : '')
</script>

<Section primary label={`${t('nav4')} / Toulouse`} title={t('talk')}>
  <div class='grid items-center gap-10 lg:grid-cols-2'>
    <div class='space-y-6'>
      <h3>Studio Produc’son</h3>
      <address class='not-italic'>
        4 rue des Libellules<br />31400 Toulouse, France<br />
        <a class='link link-hover text-secondary' href='tel:+33534315682'>05 34 31 56 82</a>
      </address>
      {#if subject || body}
        <div class='border-l-2 border-primary pl-4'>
          <strong>{subject}</strong>
          <p class='whitespace-pre-line'>{body}</p>
        </div>
      {/if}
      <a class='btn btn-primary min-h-13 max-sm:w-full' href={`mailto:${recipient}${query}`}>
        <Mail size={18} />{recipient}
      </a>
      <p>{t('metro')}</p>
      <div class='flex flex-wrap gap-5 text-sm [&_a]:hover:text-accent'>
        <a href='https://maps.google.com/maps?ll=43.574535,1.457872&z=15&t=m&mapclient=apiv3' target='_blank'>{t('map')} ↗</a>
        <a href='https://www.google.com/maps/dir/?api=1&destination=4%20Rue%20des%20Libellules%2C%2031400%20Toulouse%2C%20France' target='_blank'>{t('directions')} ↗</a>
      </div>
    </div>
    <div class='aspect-1868/841 overflow-hidden rounded-box'>
      <img class='w-full origin-top-left scale-[1.03]' src='/images/entree.webp' alt={t('entree')} />
    </div>
  </div>
</Section>
