import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadSource } from './load-source.mjs'

const { parseLostMissoulaSources } = loadSource('src/lib/parse-lost-missoula-sources.ts')

test('one pasted list preserves source titles and complete URLs, including page anchors and query strings', () => {
  const lines = [
    'Northwest Chess — Peter Lapiken profile | https://nwchess.com/articles/people/Lapiken.pdf#page=10',
    'The Missoulian | https://oldmissoula.com/whither-witchy-ice-cream-by-donna-syvertson/',
    'ChessBase | https://share.chessbase.com/SharedGames/game/?p=lBKIFqTx4akwtF8ytXvKxIIKm6OxtvAST1jIaaBk5YCbQcsGJm66%2FwZ+fFy1hizf',
  ]
  const result = parseLostMissoulaSources(['', ...lines, lines[0], ''].join('\r\n'))
  assert.deepEqual(result.errors, [])
  assert.equal(result.sources.length, 3)
  assert.equal(result.sources[0].title, 'Northwest Chess — Peter Lapiken profile')
  assert.equal(result.sources[2].url, lines[2].split(' | ')[1])
})

test('invalid or unsafe rows prevent partial import; blank input never clears old entries', () => {
  for (const invalid of ['', 'No separator', 'Title | javascript:alert(1)', 'Title | https://example.com/a b', ' | https://example.com', 'Title | https://user:pass@example.com']) {
    const result = parseLostMissoulaSources(invalid)
    assert.equal(result.sources.length, 0)
    assert.ok(result.errors.length)
  }
  const mixed = parseLostMissoulaSources('Good | https://example.com\nBroken')
  assert.deepEqual(mixed.sources, [])
  assert.match(mixed.errors[0], /Line 2/)
})
