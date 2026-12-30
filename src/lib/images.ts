const standard = [432, 720, 1009]
export const photoWidths: Record<string, number[]> = {
  'console': standard,
  'film': standard,
  'cours': standard,
  'mix': standard,
  'cyril-chateau': standard,
  'studioA': standard,
  'studioB': [432, 720, 1163],
  'regie': standard,
  'batterie': standard,
  'entree': [400, 576, 900, 1152, 1920],
  'CyP434yIWuH-0': [192, 384, 468],
  'DZDW_lxjK1k-0': [192, 384, 1440],
  'DaNpiI9sPv_-0': [192, 384, 1179],
}

// The last width is the unmodified original.
export function photoPath(name: string, width: number) {
  if (width !== photoWidths[name].at(-1))
    return `/resized/${name}-${width}.webp`
  return `/${name.endsWith('-0')
    ? 'instagram'
    : 'images'}/${name}.webp`
}

export function photoSet(name: string) {
  return photoWidths[name]?.map(width => `${photoPath(name, width)} ${width}w`).join(', ')
}
