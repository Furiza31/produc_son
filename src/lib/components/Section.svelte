<script lang='ts'>
  import { reveal } from '#lib/animations/reveal.js'

  const { id = undefined, compact = false, label, title, primary = false, tone = '', children }: { id?: string, compact?: boolean, label: string, title: string, primary?: boolean, tone?: 'panel' | 'ivory' | '', children: import('svelte').Snippet } = $props()
</script>
<section {id} class={[
  compact ? 'pt-5 pb-12' : 'py-16 lg:py-24',
  { 'bg-base-200': tone === 'panel', 'bg-base-content text-base-100': tone === 'ivory' },
]}>
  <div class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%]'>
    <div {@attach reveal}>
      {#if !compact}<p class={[
        'mb-5 flex items-center gap-3 font-mono text-xs tracking-widest uppercase before:h-0.5 before:w-7 before:bg-primary',
        tone === 'ivory'
          ? 'text-base-100'
          : 'text-primary',
      ]}>{label}</p>{/if}
      {#if primary}
        <h1 class='mb-10 font-display text-4xl leading-tight font-bold tracking-tighter md:text-6xl lg:text-7xl'>{title}</h1>
      {:else}
        <h2 class={[
          'text-balance font-display leading-tight font-bold tracking-tighter',
          compact ? 'mb-5 text-3xl lg:text-5xl' : 'mb-8 text-4xl lg:text-6xl',
        ]}>{title}</h2>
      {/if}
    </div>
    {@render children()}
  </div>
</section>
