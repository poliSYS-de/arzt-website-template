import fs from 'node:fs'
import { generateOgImage } from '../src/lib/og-image'

const sources = ['src/lib/og-image.ts', 'src/og/pages.ts', 'scripts/generate-og-images.ts']
const externalFont = /fonts\.(googleapis|gstatic|bunny)|fontshare|typekit|https?:\/\/[^\s"'`)]+\.(ttf|otf|woff2?)|\bfetch\s*\(/i

describe('OG-Generator ohne externe Schriften', () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each(sources)('%s enthält keine externe Schrift-URL und keinen Abruf', (file) => {
    expect(fs.readFileSync(file, 'utf-8')).not.toMatch(externalFont)
  })

  it('erzeugt ein PNG, ohne das Netz anzufassen', async () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('Netz im Test gesperrt')))
    vi.stubGlobal('fetch', fetchSpy)

    const png = await generateOgImage({ title: 'Über mich', description: 'Ärztliche Versorgung' })

    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
