import { spawnSync } from 'node:child_process'

// Eigene Datei ohne statischen Import: Nur so ist der Import selbst messbar.
describe('Startschutz in check-links.mjs', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('crawlt beim Import nicht', async () => {
    const fetchSpy = vi.fn(() => Promise.resolve(new Response('', { status: 200 })))
    vi.stubGlobal('fetch', fetchSpy)
    vi.stubEnv('SITE_URL', 'https://import.example.test')
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.resetModules()

    await import('../scripts/check-links.mjs')

    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('crawlt beim direkten Aufruf', () => {
    // Port 1 ist geschlossen, der Lauf endet ohne Netz mit Fehler
    const run = spawnSync(process.execPath, ['scripts/check-links.mjs'], {
      env: { ...process.env, SITE_URL: 'http://127.0.0.1:1' },
      encoding: 'utf-8',
    })
    expect(run.stdout).toContain('1 Links geprüft, 1 Fehler')
    expect(run.status).toBe(1)
  })
})
