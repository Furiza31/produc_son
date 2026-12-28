<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right'
  import AudioLines from '@lucide/svelte/icons/audio-lines'
  import Languages from '@lucide/svelte/icons/languages'
  import { reveal } from '#lib/animations/reveal.js'
  import { m } from '#lib/paraglide/messages.js'
  import { getLocale, localizeHref } from '#lib/paraglide/runtime.js'

  const locale = getLocale() === 'fr'
    ? 'en'
    : 'fr'
  const otherLanguage = $derived(localizeHref(page.url.pathname + page.url.search, { locale }))
</script>

<svelte:head>
  <title>Studio Produc’son — {m.studio()}</title>
  <meta name='description' content={m.services()} />
</svelte:head>

<div class='mx-auto max-w-[96rem] px-6 md:px-12'>
  <header class='flex items-center justify-between py-6'>
    <div class='flex items-center gap-2 font-display text-xl font-bold'>
      <AudioLines class='text-primary' size={32} aria-hidden='true' />
      Produc’son
    </div>
    <a class='btn btn-ghost' data-sveltekit-reload href={resolve(otherLanguage as Path)} lang={locale} hreflang={locale}>
      <Languages size={18} aria-hidden='true' /> {m.language()}
    </a>
  </header>
  <main class='grid items-center gap-10 py-8 lg:min-h-[80svh] lg:grid-cols-2'>
    <div {@attach reveal}>
      <p class='font-mono text-sm text-primary'>{m.studio()}</p>
      <h1 class='my-6 font-display text-[clamp(3rem,9vw,7.75rem)] font-bold leading-[0.94] tracking-[-0.07em]'>
        Studio<br />Produc’son<span class='text-secondary'>.</span>
      </h1>
      <p class='mb-9 text-lg'>{m.services()}</p>
      <a class='btn btn-primary btn-lg' href='mailto:studioproducson@gmail.com'>
        {m.contact()} <ArrowUpRight size={20} aria-hidden='true' />
      </a>
    </div>
    <enhanced:img src='../lib/assets/regie.webp' alt={m.photo()} class='aspect-[5/4] w-full rounded-box object-cover lg:aspect-[4/5]' sizes='(min-width: 1024px) 48vw, 100vw' />
  </main>
</div>
