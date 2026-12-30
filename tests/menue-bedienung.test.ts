import fs from 'node:fs'
import { menueBedienung } from '../src/scripts/menue-bedienung'

// Ohne DOM: Attrappen mit genau den Teilen, die das Skript anfasst
function aufbau() {
  const klassen = new Set(['hidden'])
  const menue = {
    classList: {
      contains: (k: string) => klassen.has(k),
      toggle: (k: string) => (klassen.delete(k) ? false : (klassen.add(k), true)),
    },
  }
  const attribute: Record<string, string> = {}
  const knopf = Object.assign(new EventTarget(), {
    setAttribute: (name: string, wert: string) => (attribute[name] = wert),
    focus: vi.fn(),
  })
  const dokument = new EventTarget()
  const innen = {}
  const kopf = Object.assign(new EventTarget(), {
    ownerDocument: dokument,
    contains: (ziel: unknown) => ziel === innen,
  })
  menueBedienung(kopf as never, knopf as never, menue as never)

  const sende = (ziel: EventTarget, art: string, felder: object) =>
    ziel.dispatchEvent(Object.assign(new Event(art), felder))

  return {
    attribute,
    knopf,
    innen,
    offen: () => !klassen.has('hidden'),
    klick: () => sende(knopf, 'click', {}),
    taste: (key: string) => sende(dokument, 'keydown', { key }),
    fokusNach: (relatedTarget: unknown) => sende(kopf, 'focusout', { relatedTarget }),
  }
}

describe('mobiles Menü', () => {
  it('meldet den Zustand am Knopf', () => {
    const m = aufbau()
    m.klick()
    expect(m.attribute).toEqual({ 'aria-expanded': 'true', 'aria-label': 'Menü schließen' })
    m.klick()
    expect(m.attribute).toEqual({ 'aria-expanded': 'false', 'aria-label': 'Menü öffnen' })
  })

  it('schließt mit Escape und gibt den Fokus an den Knopf zurück', () => {
    const m = aufbau()
    m.taste('Escape')
    expect(m.offen()).toBe(false)
    expect(m.knopf.focus).not.toHaveBeenCalled()

    m.klick()
    m.taste('a')
    expect(m.offen()).toBe(true)
    m.taste('Escape')
    expect(m.offen()).toBe(false)
    expect(m.knopf.focus).toHaveBeenCalledOnce()
  })

  it('schließt erst, wenn der Fokus den Kopfbereich verlässt', () => {
    const m = aufbau()
    m.klick()
    m.fokusNach(m.innen)
    m.fokusNach(null)
    expect(m.offen()).toBe(true)
    m.fokusNach({})
    expect(m.offen()).toBe(false)
  })

  it('ist in Navigation und Stylesheet eingebaut', () => {
    const navigation = fs.readFileSync('src/components/Navigation.astro', 'utf-8')
    expect(navigation).toContain('aria-expanded="false"')
    expect(navigation).toContain('aria-controls="mobile-menu"')
    expect(navigation).toContain('menueBedienung(kopf, btn, menu)')
    expect(fs.readFileSync('src/styles/global.css', 'utf-8')).toMatch(
      /header:has\(#mobile-menu:not\(\.hidden\)\)\s*\{[^}]*max-height: 100dvh;[^}]*overflow-y: auto;/
    )
  })
})

describe('Kontakt-Eintrag im mobilen Menü', () => {
  it('bekommt keine graue oder dunkle Schriftfarbe neben dem blauen Knopf', () => {
    const navigation = fs.readFileSync('src/components/Navigation.astro', 'utf-8')
    const mobil = navigation.slice(navigation.indexOf('id="mobile-menu"'), navigation.indexOf('</header>'))
    // Die Knopf-Klasse steht in einem eigenen Zweig, die Textfarben nur im anderen
    expect(mobil).toMatch(/item\.isCTA\s*\?\s*'btn-primary text-center mt-2'\s*:/)
  })
})
