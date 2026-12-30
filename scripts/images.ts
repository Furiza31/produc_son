import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { photoPath, photoWidths } from '../src/lib/images'

await mkdir('static/resized', { recursive: true })
for (const [name, widths] of Object.entries(photoWidths)) {
  const original = `static${photoPath(name, widths[widths.length - 1])}`
  const source = Bun.file(original)
  for (const width of widths.slice(0, -1)) {
    const target = `static${photoPath(name, width)}`
    const output = Bun.file(target)
    if (await output.exists() && output.lastModified >= source.lastModified && output.lastModified >= Bun.file(import.meta.path).lastModified)
      continue
    await sharp(original).resize(width).webp({ quality: 90 }).toFile(target)
  }
}
