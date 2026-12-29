import { expect, test } from 'bun:test'
import { artists, describeRequest, entries, filterEntries, fold } from '../src/lib/catalog'

test('Recherche et sélection de comédiens', () => {
  expect(filterEntries('voice', '', '', false, [])).toHaveLength(60)
  expect(filterEntries('voice', 'veronique', '', false, [])[0].name).toBe('Véronique')
  expect(filterEntries('voice', '', '', true, ['v01'])[0].name).toBe('Raquel')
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
  expect(filterEntries('voice', 'li', 'ru', true, favorites).map(item => item.name)).toEqual(['Liya'])
  expect(filterEntries('voice', '', 'unknown', true, favorites).map(item => item.name)).toEqual(['Raquel'])
  expect(filterEntries('voice', 'li', 'ru', true, ['v01'])).toEqual([])
  expect(filterEntries('voice', '', '', true, [])).toEqual([])
})

test('Les productions mises en avant excluent les voix et la bibliothèque', () => {
  const featured = filterEntries('featured', '', '', false, [])
  expect(featured.map(item => item.name)).toContain('Canal+')
  expect(featured.map(item => item.id)).toContain('music')
  expect(featured.every(item => ['phone', 'music'].includes(item.category))).toBe(true)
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
