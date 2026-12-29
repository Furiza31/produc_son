<script lang='ts'>
  import type { Snippet } from 'svelte'
  import type { Entry, Playback } from '#lib/catalog.js'
  import SkipBack from '@lucide/svelte/icons/skip-back'
  import SkipForward from '@lucide/svelte/icons/skip-forward'
  import X from '@lucide/svelte/icons/x'
  import { setContext } from 'svelte'
  import { t } from '#lib/i18n.js'

  const { children }: { children: Snippet } = $props()
  let element: HTMLAudioElement
  let queue = $state.raw<Entry[]>([])
  let track = $state.raw<Entry | null>(null)
  let playing = $state(false)
  let failed = $state(false)

  async function play(item: Entry) {
    if (!item.src)
      return
    failed = false
    if (track?.id !== item.id || element.error) {
      element.src = item.src
      track = item
    }
    try {
      await element.play()
    }
    catch (error) {
      if (track?.id === item.id && !(error instanceof DOMException && error.name === 'AbortError'))
        failed = true
    }
  }

  function skip(step: number) {
    const index = queue.findIndex(item => item.id === track?.id)
    play(queue[(index + step + queue.length) % queue.length])
  }
  function close() {
    element.pause()
    element.removeAttribute('src')
    element.load()
    track = null
    queue = []
  }
  setContext<Playback>('player', {
    current: id => track?.id === id,
    active: id => playing && track?.id === id,
    toggle(item, items) {
      if (playing && item.id === track?.id) {
        element.pause()
        return
      }
      queue = items.filter(entry => entry.src)
      play(item)
    },
  })
</script>
{@render children()}
{#if track}<div class='h-36 md:h-24'></div>{/if}
<aside class='fixed inset-x-0 bottom-0 z-40 border-t border-primary/60 bg-base-200/95 shadow-xl backdrop-blur-xl' hidden={!track} aria-label={t('listen')}>
  <div class='mx-auto flex w-[92%] max-w-7xl flex-wrap items-center gap-2 py-3 md:flex-nowrap md:gap-4'>
    {#if track?.photo}<img class='size-12 rounded-box object-cover' src={`/images/${track.photo}.webp`} alt="" />{/if}
    <div class='min-w-0 flex-1' aria-live='polite'>
      <strong class='block truncate font-display'>{track?.name}</strong>
      {#if track?.label}<span class='block truncate text-xs text-secondary'>{track.language
        ? `${t(track.language)} · `
        : ''}{t(track.label)}</span>{/if}
    </div>
    {#if queue.length > 1}
      <button class='btn btn-ghost btn-circle' aria-label={t('prevTrack')} onclick={() => skip(-1)}><SkipBack size={18} /></button>
      <button class='btn btn-ghost btn-circle' aria-label={t('nextTrack')} onclick={() => skip(1)}><SkipForward size={18} /></button>
    {/if}
    <audio class='max-md:order-last max-md:w-full md:w-1/2' bind:this={element} controls preload='none' onplay={() => playing = true} onpause={() => playing = false} onended={() => playing = false} onerror={() => failed = !!track}></audio>
    <button class='btn btn-ghost btn-circle' aria-label={t('close')} onclick={close}><X size={20} /></button>
  </div>
  {#if failed && track}<p role='alert' class='pb-2 text-center text-sm text-error'>{t('audioError')}</p>{/if}
</aside>
