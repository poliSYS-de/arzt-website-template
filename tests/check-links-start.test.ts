import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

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

  // Port 1 ist geschlossen, der Lauf endet ohne Netz mit Fehler
  const expectCrawl = (script: string) => {
    const run = spawnSync(process.execPath, [script], {
      env: { ...process.env, SITE_URL: 'http://127.0.0.1:1' },
      encoding: 'utf-8',
    })
    expect(run.stdout).toContain('1 Links geprüft, 1 Fehler')
    expect(run.status).toBe(1)
  }

  it('crawlt beim direkten Aufruf', () => {
    expectCrawl('scripts/check-links.mjs')
  })

  it('crawlt auch beim Aufruf über einen Symlink', () => {
    const link = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-')), 'link.mjs')
    fs.symlinkSync(path.resolve('scripts/check-links.mjs'), link)
    expectCrawl(link)
  })
})
