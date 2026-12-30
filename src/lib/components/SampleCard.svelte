<script lang='ts'>
  import type { Path } from '$app/types'
  import type { Entry, Playback } from '#lib/catalog.js'
  import { resolve } from '$app/paths'
  import Disc from '@lucide/svelte/icons/disc-3'
  import Heart from '@lucide/svelte/icons/heart'
  import { getContext } from 'svelte'
  import { formatTime } from '#lib/catalog.js'
  import Photo from '#lib/components/Photo.svelte'
  import { quote, t } from '#lib/i18n.js'
  import PlayButton from './PlayButton.svelte'

  const { item, clips, queue, favorite = false, onFavorite }: { item: Entry, clips: Entry[], queue: Entry[], favorite?: boolean, onFavorite?: () => void } = $props()
  const player = getContext<Playback>('player')
  let sample = $derived(clips.find(clip => player.current(clip.id)) ?? clips[0])
  const current = $derived(clips.some(clip => player.current(clip.id)))
  function label(clip: Entry) {
    return [clip.language && t(clip.language), clip.label && t(clip.label)].filter(Boolean).join(' · ')
  }
</script>

<article class={['card group min-w-0 gap-3', current && 'text-accent']}>
  <div class={[
    'relative overflow-hidden rounded-box bg-base-300',
    onFavorite ? 'aspect-[1.32]' : 'aspect-square',
    current && 'ring-2 ring-primary',
  ]}>
    {#if item.photo}
      <Photo class='size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105' src={`/images/${item.photo}.webp`} loading='lazy' alt={item.name} />
    {:else}
      <Disc class='m-auto size-full p-5 text-secondary/60' strokeWidth={0.7} />
    {/if}
    <div class='absolute inset-0 bg-linear-to-t from-black/75 via-transparent to-transparent'></div>
    {#if onFavorite}
      <button class='btn btn-circle btn-sm absolute top-2 right-2 size-9 border-0 bg-black/65 text-white hover:bg-black aria-pressed:text-accent' aria-label={`${t('choose')} · ${item.name}`} aria-pressed={favorite} onclick={onFavorite}>
        <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
      </button>
    {/if}
    {#if sample?.src}
      <div class='absolute right-2 bottom-2'><PlayButton item={sample} {queue} /></div>
      {#if sample.duration}<span class='absolute bottom-3 left-3 font-mono text-xs text-white'>{formatTime(sample.duration)}</span>{/if}
    {:else}
      <a class='absolute inset-x-0 bottom-0 flex min-h-11 items-center justify-between bg-black/60 px-3 text-xs text-white hover:text-accent' href={resolve(quote(onFavorite ? 'voice' : 'recording', item.id) as Path)}>{t('onRequest')} ↗</a>
    {/if}
  </div>
  <div class='min-w-0'>
    <strong class='block truncate font-display text-base font-bold tracking-tight md:text-lg' title={item.name}>{item.name}</strong>
    {#if clips.length > 1}
      <select class='select select-ghost select-sm -ml-1 w-full min-w-0 truncate pr-7 pl-1 text-xs text-secondary' aria-label={`${t('chooseClip')} · ${item.name}`} value={sample.id} onchange={event => sample = clips[event.currentTarget.selectedIndex]}>
        {#each clips as clip, i (clip.id)}<option value={clip.id}>{i + 1}. {label(clip)}</option>{/each}
      </select>
    {:else if sample}
      <span class='block truncate text-sm text-muted' title={label(sample)}>{label(sample)}</span>
    {/if}
  </div>
</article>
