import sources from './data/audio.json'
import tracks from './data/tracks.json'
import voices from './data/voices.json'

export const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036F]/g, '').trim()
export const artists = voices.map(v => ({
  ...v,
  name: voices.filter(other => other.name === v.name).length > 1
    ? `${v.name} · ${v.id.slice(1)}`
    : v.name,
})).sort((a, b) => Number(!!b.photo) - Number(!!a.photo) || fold(a.name).localeCompare(fold(b.name), 'fr'))
export interface Entry {
  id: string
  name: string
  category: string
  photo?: string | null
  language?: string | null
  src: string | null
}
export interface Playback { active: (id: string) => boolean, toggle: (item: Entry) => void }
const audio: Record<string, string> = sources
export const entries: Entry[] = [
  ...artists.map(v => ({ ...v, category: 'voice' })),
  ...tracks,
  { id: 'music', category: 'music', name: 'Studio Produc’son' },
].map(item => ({ ...item, src: audio[item.id] || null }))

export function filterEntries(mode: string, query: string, language: string, only: boolean, favorites: string[]) {
  const keyword = fold(query)
  return entries.filter(item =>
    (mode === 'featured'
      ? ['music', 'phone'].includes(item.category)
      : item.category === mode)
    && fold(item.name).includes(keyword)
    && (!language || (item.language || 'unknown') === language)
    && (!only || favorites.includes(item.id)),
  )
}

export const topics = [
  'recording',
  'mixing',
  'mastering',
  'voice',
  'post',
  'training',
  'other',
]
export const languages = [
  'fr',
  'uk',
  'us',
  'it',
  'de',
  'ru',
  'es',
]
export function describeRequest(search: Pick<URLSearchParams, 'get'>, t: (key: string) => string) {
  const selection = (search.get('voices') || '').split(',')
  const names = artists.filter(a => selection.includes(a.id)).map(a => a.name)
  const ref = search.get('ref') || ''
  const demo = entries.find(a => a.id === ref)
  return [
    demo && `${t('demo')} — ${demo.name}`,
    /^c[0-7]$|^custom$/.test(ref || '') && t(ref),
    names.length && `${t('selection')} : ${names.join(', ')}`,
    languages.includes(search.get('language') || '') && t(search.get('language') || ''),
    ['female', 'male'].includes(search.get('kind') || '') && t(search.get('kind') || ''),
  ].filter(Boolean).join('\n')
}
