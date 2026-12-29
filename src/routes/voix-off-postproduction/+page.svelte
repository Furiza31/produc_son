<script lang='ts'>
  import Button from '#lib/components/Button.svelte'
  import Catalogue from '#lib/components/Catalogue.svelte'
  import Section from '#lib/components/Section.svelte'
  import ShowcaseHero from '#lib/components/ShowcaseHero.svelte'
  import Voices from '#lib/components/Voices.svelte'
  import { quote, t } from '#lib/i18n.js'
</script>
<Voices>
  {#snippet intro(link)}
    <ShowcaseHero voice {link} />
    <div class='mx-auto w-[calc(100%-2.5rem)] max-w-7xl md:w-[89%] flex flex-wrap gap-x-6 gap-y-2 py-5 text-sm font-medium [&_a]:hover:text-accent'>
      {#each ['voices', 'post', 'phone', 'library'] as id (id)}
        <a href={`#${id}`}>{t(id === 'voices'
          ? 'casting'
          : id)} ↓</a>
      {/each}
    </div>
  {/snippet}
</Voices>
<Section id='post' label={t('post')} title={t('broadcast')} tone='panel'>
  <div class='grid gap-4 border-t border-base-300 py-7 md:grid-cols-[2fr_3fr]'><h3>{t('dub')}</h3><p>{t('dubCopy')}</p></div>
  <div class='grid gap-4 border-t border-base-300 py-7 md:grid-cols-[2fr_3fr]'><h3>{t('ads')}</h3><p>{t('adsCopy')}</p></div>
  <div class='grid gap-4 border-t border-base-300 py-7 md:grid-cols-[2fr_3fr]'><h3>{t('credits')}</h3><div class='flex flex-wrap gap-x-6 gap-y-3 font-display font-semibold text-secondary'>
    {#each [
      'Colosse aux pieds d’argile',
      'Suez Biodéchets',
      'Vitesco Technologie',
      'Midi Olympique',
      'GDF Suez',
      'Galénic',
      'School Online',
      'Bouygues Telecom',
      'Cité de l’espace',
      'Lesaffre',
      'Pierre Fabre',
      'Walibi',
    ] as name (name)}<span>{name}</span>{/each}
  </div></div>
  <Button to={quote('post')} label={t('postQuote')} />
</Section>
<Catalogue mode='phone' />
<Catalogue mode='library' />
