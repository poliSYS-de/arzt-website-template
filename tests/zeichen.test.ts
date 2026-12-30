import fs from 'node:fs'
import path from 'node:path'
import { kuerze } from '../src/lib/og-image'

// Pfeile, Auslassungszeichen und Häkchen, als Zeichen, HTML-Entität, Nummer oder Escape
const forbidden = /[\u2026\u2190-\u21ff\u2713\u2714]/
const names: Record<string, string> = {
  larr: '\u2190', rarr: '\u2192', uarr: '\u2191', darr: '\u2193', harr: '\u2194',
  lArr: '\u21d0', rArr: '\u21d2', hellip: '\u2026', check: '\u2713',
}
const decode = (text: string) =>
  text
    .replace(/&#x([0-9a-f]+);|\\u\{?([0-9a-f]{4})\}?/gi, (_, a, b) => String.fromCodePoint(parseInt(a ?? b, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(\w+);/g, (all, name) => names[name] ?? all)

describe('nur Tastaturzeichen', () => {
  it('erkennt jede Schreibweise', () => {
    const samples = ['&rarr;', '&rArr;', '&#8594;', '&#x2026;', '&#10003;', '\\u2026', '\u21d2']
    expect(samples.filter((sample) => !forbidden.test(decode(sample)))).toEqual([])
    expect(forbidden.test(decode('&amp; &#8364; ...'))).toBe(false)
  })

  it('src enthält keine Pfeile, Häkchen oder Auslassungszeichen', () => {
    const hits = fs
      .readdirSync('src', { recursive: true, encoding: 'utf-8' })
      .filter((file) => /\.(astro|ts|js|mjs|md|mdx|css|html|json)$/.test(file))
      .filter((file) => forbidden.test(decode(fs.readFileSync(path.join('src', file), 'utf-8'))))
    expect(hits).toEqual([])
  })

  it('kürzt OG-Texte mit drei Punkten auf die Höchstlänge', () => {
    expect(kuerze('a'.repeat(60), 60)).toBe('a'.repeat(60))
    expect(kuerze('a'.repeat(61), 60)).toBe('a'.repeat(57) + '...')
  })
})
