import { expect, test } from 'bun:test'
import { artists, describeRequest, entries, filterEntries, filterVoices, fold } from '../src/lib/catalog'

test('Recherche et sélection de comédiens', () => {
  expect(filterVoices('', '', false, [])).toHaveLength(74)
  expect(filterVoices('veronique', '', false, [])[0].name).toBe('Véronique')
  expect(filterVoices('', '', true, ['v01'])[0].name).toBe('Raquel')
  const query = new URLSearchParams('voices=v01,inconnu&ref=zzz&language=xx')
  expect(describeRequest(query, key => key)).toBe('selection : Raquel')
})

test('Les accents composés et décomposés donnent la même recherche', () => {
  expect(fold('  VÉRONIQUE  ')).toBe('veronique')
  expect(fold('Ve\u0301ronique')).toBe('veronique')
  expect(fold(' Canal+ ')).toBe('canal+')
})

test('Le catalogue ne contient aucun identifiant ambigu', () => {
  expect(new Set(entries.map(entry => entry.id)).size).toBe(entries.length)
  expect(new Set(artists.map(artist => artist.name)).size).toBe(artists.length)
  for (const artist of artists)
    expect(artist.id).toMatch(/^v\d{2}$/)
})

test('Recherche, langue et favoris se combinent sans élargir les résultats', () => {
  const favorites = ['v01', 'v12']
  expect(filterVoices('li', 'ru', true, favorites).map(item => item.name)).toEqual(['Liya'])
  expect(filterVoices('', 'es', true, favorites).map(item => item.name)).toEqual(['Raquel'])
  expect(filterVoices('li', 'ru', true, ['v01'])).toEqual([])
  expect(filterVoices('', '', true, [])).toEqual([])
})

test('L’accueil propose quatre productions musicales écoutables', () => {
  const featured = filterEntries('featured', '')
  expect(featured).toHaveLength(4)
  expect(featured.every(item => item.category === 'album' && item.src)).toBe(true)
})

test('Chaque démo vocale a une piste, une langue et une durée', () => {
  const clips = artists.flatMap(artist => artist.clips)
  expect(clips).toHaveLength(118)
  for (const clip of clips) {
    expect(clip.src).toBeTruthy()
    expect(clip.language).toBeTruthy()
    expect(clip.duration).toBeGreaterThan(0)
  }
})

test('Le devis distingue un extrait individuel et une liste de voix', () => {
  const params = new URLSearchParams('ref=v14&voices=v37,v37&language=uk&kind=male')
  expect(describeRequest(params, key => key)).toBe('demo — Laura · 14\nselection : Laura · 37\nuk\nmale')
})

test('Les références de formation invalides restent hors du devis', () => {
  for (const ref of ['c0', 'c7', 'custom'])
    expect(describeRequest(new URLSearchParams({ ref }), key => key)).toBe(ref)
  for (const ref of [
    'c8',
    'c00',
    'c1-extra',
    'customized',
    '',
  ])
    expect(describeRequest(new URLSearchParams({ ref }), key => key)).toBe('')
})
