<script lang='ts'>
  import { t } from '#lib/i18n.js'

  let { track = $bindable(), playing = $bindable(), element = $bindable() }: { track: import('#lib/catalog.js').Entry | null, playing: boolean, element: HTMLAudioElement } = $props()
</script>
<aside class='fixed inset-x-0 bottom-0 z-40 bg-base-200 shadow-xl' hidden={!track} aria-label={t('listen')}>
  <div class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] flex items-center flex-wrap gap-4 py-3'>
    <strong class='grow'>{track?.name}</strong>
    <audio class='max-md:order-last max-md:w-full md:w-1/2' bind:this={element} controls preload='none' onplay={() => playing = true}
           onpause={() => playing = false} onended={() => playing = false}></audio>
    <button class='btn btn-circle btn-ghost text-2xl' aria-label={t('close')} onclick={() => {
      element.pause()
      track = null
    }}>×</button>
  </div>
</aside>
