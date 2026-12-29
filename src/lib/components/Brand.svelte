<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { href } from '#lib/i18n.js'
</script>
<a class='inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-2xl leading-none font-bold tracking-tighter lg:text-3xl' href={resolve((href(0)) as Path)}>
  <img class='w-7 max-[360px]:hidden md:w-9' src='/mark.svg' width='36' height='36' alt="" />
  <span><small class='block font-mono text-[10px] leading-snug font-medium uppercase tracking-[0.45em]'>Studio</small>Produc’son</span>
</a>
