import { expect, test } from 'bun:test'
import en from '../messages/en.json'
import fr from '../messages/fr.json'

test('Toutes les traductions sont disponibles', () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort())
  for (const value of [
    ...Object.values(fr),
    ...Object.values(en),
  ])
    expect(value.trim()).not.toBe('')
})
