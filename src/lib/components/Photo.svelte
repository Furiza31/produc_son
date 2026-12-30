<script lang='ts'>
  import type { HTMLImgAttributes } from 'svelte/elements'

  const { class: classes, alt, ...attributes }: HTMLImgAttributes & { alt: string } = $props()
  let loading = $state(true)

  function observe(image: HTMLImageElement) {
    function finish() {
      loading = false
    }

    // A cached or preloaded image can finish before hydration.
    if (image.complete) {
      finish()
      return
    }

    image.addEventListener('load', finish)
    image.addEventListener('error', finish)
    return () => {
      image.removeEventListener('load', finish)
      image.removeEventListener('error', finish)
    }
  }
</script>

<img {...attributes} {alt} {@attach observe} class={[classes, loading && 'skeleton motion-reduce:animate-none']} />
