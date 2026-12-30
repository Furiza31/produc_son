<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import Menu from '@lucide/svelte/icons/menu'
  import X from '@lucide/svelte/icons/x'
  import { href, lang, t, urlFor } from '#lib/i18n.js'
  import Brand from './Brand.svelte'
  import Button from './Button.svelte'

  const { index }: { index: number } = $props()
  let open = $state(false)
  let menuButton: HTMLButtonElement
  const other = $derived(lang() === 'fr'
    ? 'en'
    : 'fr')
  function close() {
    open = false
    menuButton?.focus()
  }
</script>
<svelte:window onkeydown={(e) => {
  if (open && e.key === 'Escape')
    close()
}} />
<a class='btn btn-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50' href='#main'>{t('skip')}</a>
<header class='sticky top-0 z-30 border-b border-base-300 bg-base-100'>
  <div class='navbar mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] min-h-18 justify-between gap-2 px-0 lg:min-h-22'>
    <Brand />
    <nav class={[
      'absolute inset-x-0 top-full bg-base-100 shadow-xl xl:static xl:block xl:shadow-none xl:shrink-0',
      open ? 'block' : 'hidden',
    ]} id='nav' aria-label={t('menu')}>
      <ul class='menu w-full px-5 py-4 text-[15px] font-medium xl:menu-horizontal xl:flex-nowrap xl:p-0 xl:text-sm'>
        {#each [0, 1, 2, 3, 5, 4] as n (n)}
          <li><a class='min-h-11 xl:px-2 2xl:px-3 hover:text-accent aria-[current=page]:text-accent' href={resolve((href(n)) as Path)} aria-current={index === n
            ? 'page'
            : undefined} onclick={() => open = false}>{t(`nav${n}`)}</a></li>
        {/each}
      </ul>
    </nav>
    <div class='flex items-center gap-2 md:gap-3'>
      <a class='inline-flex min-h-11 items-center font-mono text-xs tracking-wider text-secondary uppercase hover:text-accent' lang={other} hreflang={other} aria-label={t('language')}
         data-sveltekit-reload href={resolve((urlFor(other, index) + page.url.search + page.url.hash) as Path)}
      >
        {t('language')}
      </a>
      <div class='hidden md:block md:whitespace-nowrap'><Button to={href(4)} label={t('project')} /></div>
      <button bind:this={menuButton} class='btn btn-ghost gap-1 px-1 xl:hidden' aria-expanded={open} aria-controls='nav' onclick={() => open = !open}>
        {open
          ? t('close')
          : t('menu')} {#if open}<X size={18} />{:else}<Menu size={18} />{/if}
      </button>
    </div>
  </div>
</header>
