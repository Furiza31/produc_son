<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import { href } from '#lib/i18n.js'
</script>
<a class='block w-[min(48vw,12rem)] min-w-0 md:w-60' href={resolve((href(0)) as Path)}>
  <img class='-ml-[11%] w-[123%] max-w-none' src='/images/producson.png' width='313' height='85' alt='Studio Produc’son' />
</a>
