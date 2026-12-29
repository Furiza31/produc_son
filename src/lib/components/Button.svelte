<script lang='ts'>
  import type { Path } from '$app/types'
  import { resolve } from '$app/paths'
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right'

  const { to, label, secondary = false, down = false }: { to: string, label: string, secondary?: boolean, down?: boolean } = $props()
</script>
<a class={[
  'btn h-auto min-h-13 gap-4 px-5 py-3 text-center text-[15px] motion-reduce:transition-none max-sm:w-full',
  secondary ? 'btn-outline border-base-content/60 bg-base-100/40 text-base-content hover:bg-base-content hover:text-base-100' : 'btn-primary',
]} href={to.startsWith('#')
  ? `#${to.slice(1)}`
  : resolve(to as Path)}>
  {label}
  {#if down}<ArrowDown class='shrink-0' size={20} />{:else}<ArrowUpRight class='shrink-0' size={20} />{/if}
</a>
