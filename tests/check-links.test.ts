import { extractInternalLinks, getSiteUrl } from '../scripts/check-links.mjs'

const BASE = 'https://beispiel-arzt.de'
const links = (html: string) => [...extractInternalLinks(html, BASE)]

describe('extractInternalLinks', () => {
  it('macht relative Links absolut und ergänzt den Trailing Slash', () => {
    expect(links('<a href="/kontakt">K</a>')).toEqual([`${BASE}/kontakt/`])
  })

  it('entfernt Query und Fragment und führt Dubletten zusammen', () => {
    const html = `<a href="/ueber-mich/?a=1">A</a><a href="${BASE}/ueber-mich/">B</a>`
    expect(links(html)).toEqual([`${BASE}/ueber-mich/`])
  })

  it('überspringt externe Ziele, Protokoll-Links und Assets', () => {
    const html = [
      'https://example.org/seite/',
      'mailto:kontakt@beispiel-arzt.de',
      'tel:+490000000',
      'javascript:void(0)',
      '/favicon.svg',
      '/fonts/inter-400.woff2',
      '/${slug}/',
    ]
      .map((href) => `<a href="${href}">x</a>`)
      .join('')
    expect(links(html)).toEqual([])
  })
})

describe('getSiteUrl', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('nimmt SITE_URL zuerst und entfernt Slashes am Ende', () => {
    vi.stubEnv('SITE_URL', 'https://staging.example.test//')
    expect(getSiteUrl()).toBe('https://staging.example.test')
  })

  it('liest ohne SITE_URL die Domain aus astro.config.mjs', () => {
    vi.stubEnv('SITE_URL', '')
    expect(getSiteUrl()).toBe(BASE)
  })
})
