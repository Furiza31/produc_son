<script lang='ts'>
  import type { Entry, Playback } from '#lib/catalog.js'
  import Pause from '@lucide/svelte/icons/pause'
  import Play from '@lucide/svelte/icons/play'
  import { getContext } from 'svelte'
  import { t } from '#lib/i18n.js'

  const { item, queue }: { item: Entry, queue: Entry[] } = $props()
  const player = getContext<Playback>('player')
  const playing = $derived(player.active(item.id))
</script>
<button class='btn btn-circle btn-primary size-11 border-0 shadow-md motion-safe:transition-transform motion-safe:hover:scale-110' aria-label={`${t(playing ? 'pause' : 'play')} · ${item.name}`} onclick={() => player.toggle(item, queue)}>
  {#if playing}<Pause size={17} fill='currentColor' />{:else}<Play size={17} fill='currentColor' />{/if}
</button>
