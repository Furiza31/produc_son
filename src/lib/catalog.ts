import sources from './data/audio.json'
import albums from './data/music.json'
import tracks from './data/tracks.json'
import voices from './data/voices.json'

export const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036F]/g, '').trim()

export interface Entry {
  id: string
  name: string
  category: string
  photo?: string | null
  src: string | null
  duration?: number
  label?: string
  language?: string
}
export interface Playback {
  active: (id: string) => boolean
  current: (id: string) => boolean
  toggle: (item: Entry, queue: Entry[]) => void
}

const audio: Record<string, string> = sources
// The original catalogue groups the French demos by voice type.
// The multilingual gallery and unlabelled profiles have no such classification.
const female = new Set('16 61 55 54 44 09 62 38 10 56 13 08 63 06 20 49 57 50 42 46 64 65 45 27 24 23'.split(' '))
const male = new Set('66 67 68 48 40 69 70 33 28 71 35 60 26 04 05 53 72 25'.split(' '))
export const artists = voices.map((voice) => {
  const name = voices.some(other => other.name === voice.name && other.id !== voice.id)
    ? `${voice.name} · ${voice.id.slice(1)}`
    : voice.name
  return {
    ...voice,
    kind: female.has(voice.id.slice(1))
      ? 'female'
      : male.has(voice.id.slice(1))
        ? 'male'
        : 'unclassified',
    name,
    category: 'voice',
    src: audio[voice.id] ?? null,
    clips: voice.clips.map(clip => ({
      ...clip,
      name,
      category: 'voice',
      photo: voice.photo,
      src: audio[clip.id],
    })),
  }
}).sort((a, b) => Number(!!b.src) - Number(!!a.src) || a.name.localeCompare(b.name, 'fr'))

export const releases = albums.map(item => ({
  ...item,
  category: 'album',
  label: item.genre,
  src: audio[item.id] ?? null,
})).sort((a, b) => Number(!!b.src) - Number(!!a.src))

const references = tracks.map(track => ({ ...track, src: audio[track.id] ?? null }))
export const entries: Entry[] = [
  ...artists.flatMap<Entry>(artist => artist.clips.length
    ? artist.clips
    : [artist]),
  ...releases,
  ...references,
]

export function filterEntries(mode: 'featured' | 'library' | 'phone', query: string): Entry[] {
  if (mode === 'featured')
    return releases.filter(item => item.src).slice(0, 4)
  const keyword = fold(query)
  return references.filter(item => item.category === mode && fold(item.name).includes(keyword))
}

export function filterVoices(query: string, language: string, only: boolean, favorites: string[]) {
  const keyword = fold(query)
  return artists.filter(artist => fold(artist.name).includes(keyword)
    && (!language || (language === 'unknown'
      ? !artist.clips.length
      : artist.clips.some(clip => clip.language === language)))
    && (!only || favorites.includes(artist.id)))
}

export const voiceLanguages = [
  ...new Set(artists.flatMap(artist => artist.clips.map(clip => clip.language))),
]
export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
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
  'pl',
  'ar',
  'pt',
  'br',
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
