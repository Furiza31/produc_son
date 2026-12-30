import { m } from '#lib/paraglide/messages.js'
import { getLocale, localizeHref } from '#lib/paraglide/runtime.js'

export const lang = getLocale
export const paths = [
  '/',
  '/musique',
  '/voix-off-postproduction',
  '/formations',
  '/contact',
  '/instagram',
]
export function urlFor(locale: 'fr' | 'en', index: number) {
  return localizeHref(paths[index], { locale }).replace(/\/$/, '')
}
export const href = (index: number, query = '') => urlFor(lang(), index) + query
export const quote = (topic: string, ref = '') => href(4, `?${new URLSearchParams({ topic, ref })}`)
export function t(key: string): string {
  const message = m[key as keyof typeof m]
  return message?.() ?? key
}
