import { expect, test } from 'bun:test'
import { entries } from '../src/lib/catalog'
import audio from '../src/lib/data/audio.json'

test('Chaque portrait référencé correspond à une image WebP locale', async () => {
  for (const { photo } of entries) {
    if (!photo)
      continue
    const file = Bun.file(new URL(`../static/images/${photo}.webp`, import.meta.url))
    expect(await file.exists(), photo).toBe(true)
    expect(await file.slice(8, 12).text(), photo).toBe('WEBP')
  }
})

test('Les extraits configurés correspondent à une entrée et un fichier local non vide', async () => {
  const ids = new Set(entries.map(item => item.id))
  for (const [id, path] of Object.entries<string>(audio)) {
    expect(ids.has(id), id).toBe(true)
    expect(path).toStartWith('/audio/')
    const file = Bun.file(new URL(`../static${path}`, import.meta.url))
    expect(file.size, path).toBeGreaterThan(0)
  }
  expect(entries.filter(entry => entry.src)).toHaveLength(Object.keys(audio).length)
})
