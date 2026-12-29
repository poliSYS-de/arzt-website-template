import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { getOgPages } from '../src/og/pages'

const slugs = async (dir?: string) => (await getOgPages(dir)).map((page) => page.slug)

// Alle Astro-Seiten ohne Parameter, Schreibweise wie in Layout.astro
const staticPages = fs
  .readdirSync('src/pages', { recursive: true, encoding: 'utf-8' })
  .filter((file) => file.endsWith('.astro') && !file.includes('['))
  .map((file) => file.replace(/\.astro$/, '').replace(/\/index$/, ''))

describe('getOgPages', () => {
  it('liefert für jede statische Seite ein OG-Bild', async () => {
    expect(await slugs()).toEqual(expect.arrayContaining(staticPages))
  })

  it('liefert für jeden Schwerpunkt ein OG-Bild', async () => {
    const expected = fs
      .readdirSync('src/content/schwerpunkte')
      .map((file) => `schwerpunkte/${file.replace(/\.md$/, '')}`)
    expect(await slugs()).toEqual(expect.arrayContaining(expected))
  })

  it('bildet Slugs wie Astro und bricht bei fehlendem Titel ab', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-pages-'))
    const file = path.join(dir, 'Neue Sprechstunde.md')
    fs.writeFileSync(file, '---\ntitle: T\ndescription: D\n---\n')
    expect(await slugs(dir)).toContain('schwerpunkte/neue-sprechstunde')

    fs.writeFileSync(file, '---\ndescription: D\n---\n')
    await expect(getOgPages(dir)).rejects.toThrow('title oder description fehlt')
  })
})
