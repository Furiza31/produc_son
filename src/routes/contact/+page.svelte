<script lang='ts'>
  import type { PageProps } from './$types'
  import { enhance } from '$app/forms'
  import { page } from '$app/state'
  import Mail from '@lucide/svelte/icons/mail'
  import { describeRequest, topics } from '#lib/catalog.js'
  import Photo from '#lib/components/Photo.svelte'
  import Section from '#lib/components/Section.svelte'
  import { t } from '#lib/i18n.js'
  import { photoSet } from '#lib/images.js'
  import { recipient } from '#lib/studio.js'

  const { form, data }: PageProps = $props()
  let sending = $state(false)
  let edited = $state(false)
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
  <div class='grid items-start gap-10 lg:grid-cols-[1.3fr_1fr]'>
    <div class='min-w-0'>
      {#if form?.sent}
        <p class='border-l-4 border-success p-5' role='status'>{t('sent')}</p>
      {:else}
        <form method='POST' oninput={() => edited = true} class='grid gap-5 rounded-box bg-base-200 p-5 text-base sm:grid-cols-2 md:p-8' {@attach enhance(() => {
        sending = true
        return async ({ update }) => {
          sending = false
          await update({ reset: false })
          edited = false
        }
      })}>
          <div class='sm:col-span-2'>
            {#if !data.directSend}<p class='mb-3'>{t('draftNote')}</p>{/if}
            {#if body}
              <div class='border-l-2 border-primary pl-4'>
                <strong>{t('chooseProject')}</strong>
                <p class='whitespace-pre-line'>{body}</p>
              </div>
            {/if}
            <p class='mt-2 text-sm text-secondary'>{t('notice')} <a class='link' href='#privacy' onclick={() => document.querySelector('details#privacy')?.setAttribute('open', '')}>{t('privacy')}</a></p>
          </div>
          <input hidden tabindex='-1' autocomplete='off' name='companyUrl' />
          {#each [
            'name',
            'email',
            'tel',
            'date',
            'budget',
          ] as field, i (field)}
            <label class='min-w-0'>{t(`${field}Field`)}{i < 2
              ? ' *'
              : ''}
              <input class='input mt-2 h-12 w-full min-w-0 text-base' type={['text', 'email', 'tel', 'date', 'text'][i]} name={field} autocomplete={(['name', 'email', 'tel', 'off', 'off'] as const)[i]} required={i < 2} maxlength={[100, 254, 40, 10, 80][i]} value={form?.values?.[field] ?? ''} />
            </label>
          {/each}
          <label>{t('topicField')} *
            <select class='select mt-2 h-12 w-full text-base' name='topic' required>
              {#each topics as key (key)}
                <option value={key} selected={key === (form?.values?.topic || (subject ? topic : 'other'))}>{t(key)}</option>
              {/each}
            </select>
          </label>
          <label class='sm:col-span-2'>{t('messageField')} *
            <textarea class='textarea mt-2 w-full text-base' name='message' required maxlength='5000' rows='5' value={form?.values?.message ?? ''}></textarea>
          </label>
          {#if form?.issue}<p role='alert' class='text-error sm:col-span-2'>{t(form.issue)}</p>{/if}
          {#if form?.draft && !edited}
            <div class='space-y-3 sm:col-span-2' role='status'>
              <p>{t('draftReady')}</p>
              <a class='btn btn-outline w-full' href={`mailto:${recipient}${form.draft}`}>{t('openDraft')}</a>
            </div>
          {/if}
          <button class='btn btn-primary min-h-13 sm:col-span-2' disabled={sending}>{t(sending
            ? 'sending'
            : data.directSend ? 'send' : 'draft')}</button>
        </form>
      {/if}
    </div>
    <div class='min-w-0 space-y-6'>
      <h3>{t('direct')}</h3>
      <address class='not-italic'>
        4 rue des Libellules<br />31400 Toulouse, France<br />
        <a class='link link-hover text-secondary' href='tel:+33534315682'>05 34 31 56 82</a>
      </address>
      <a class='inline-flex max-w-full items-center gap-2 wrap-anywhere text-base link' href={`mailto:${recipient}${query}`}>
        <Mail size={18} />{recipient}
      </a>
      <p>{t('metro')}</p>
      <div class='flex flex-wrap gap-5 text-sm [&_a]:hover:text-accent'>
        <a href='https://maps.google.com/maps?ll=43.574535,1.457872&z=15&t=m&mapclient=apiv3' target='_blank'>{t('map')} ↗</a>
        <a href='https://www.google.com/maps/dir/?api=1&destination=4%20Rue%20des%20Libellules%2C%2031400%20Toulouse%2C%20France' target='_blank'>{t('directions')} ↗</a>
      </div>
      <div class='aspect-1868/841 overflow-hidden rounded-box'>
        <Photo class='w-full origin-top-left scale-[1.03]' loading='lazy' decoding='async' width='1920' height='1080' srcset={photoSet('entree')} sizes='(min-width: 1024px) min(40vw, 556px), 100vw' src='/images/entree.webp' alt={t('entree')} />
      </div>
    </div>
  </div>
</Section>
