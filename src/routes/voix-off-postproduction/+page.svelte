<script lang='ts'>
  import Catalogue from '#lib/components/Catalogue.svelte'
  import Section from '#lib/components/Section.svelte'
  import Voices from '#lib/components/Voices.svelte'
  import { t } from '#lib/i18n.js'
</script>
<div class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] flex flex-wrap gap-x-6 gap-y-2 py-5 text-sm font-medium [&_a]:hover:text-primary'>
  {#each ['voices', 'post', 'phone', 'library'] as id (id)}
    <a href={`#${id}`}>{t(id === 'voices'
      ? 'directory'
      : id)} ↓</a>
  {/each}
</div>
<Voices />
<Section id='post' label={t('post')} title={t('broadcast')} tone='panel'>
  <div class='grid gap-4 border-t border-base-300 py-7 md:grid-cols-[2fr_3fr]'><h3>{t('dub')}</h3><p>{t('dubCopy')}</p></div>
  <div class='grid gap-4 border-t border-base-300 py-7 md:grid-cols-[2fr_3fr]'><h3>{t('ads')}</h3><p>{t('adsCopy')}</p></div>
  <div class='grid gap-4 border-t border-base-300 py-7 md:grid-cols-[2fr_3fr]'><h3>{t('credits')}</h3><p>Colosse aux pieds d’argile, Suez Biodéchets, Vitesco Technologie, Midi Olympique, GDF Suez, Galénic, School Online, Bouygues Telecom, Cité de l’espace, Lesaffre, Pierre Fabre, Walibi.</p></div>
</Section>
<Catalogue mode='phone' />
<Catalogue mode='library' />
