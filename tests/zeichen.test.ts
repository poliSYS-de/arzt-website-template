import fs from 'node:fs'
import path from 'node:path'
import { kuerze } from '../src/lib/og-image'

// Pfeile und Auslassungszeichen, als Zeichen, HTML-Entität oder Escape
const forbidden = /[\u2190-\u2193\u2026]|&(larr|rarr|uarr|darr|hellip);|\\u(219[0-3]|2026)/i

describe('nur Tastaturzeichen', () => {
  it('src enthält weder Pfeile noch das Auslassungszeichen', () => {
    const hits = fs
      .readdirSync('src', { recursive: true, encoding: 'utf-8' })
      .filter((file) => /\.(astro|ts|md)$/.test(file))
      .filter((file) => forbidden.test(fs.readFileSync(path.join('src', file), 'utf-8')))
    expect(hits).toEqual([])
  })

  it('kürzt OG-Texte mit drei Punkten auf die Höchstlänge', () => {
    expect(kuerze('a'.repeat(60), 60)).toBe('a'.repeat(60))
    expect(kuerze('a'.repeat(61), 60)).toBe('a'.repeat(57) + '...')
  })
})
