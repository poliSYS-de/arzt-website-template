// Mobiles Menü: Knopf schaltet um und meldet den Zustand, Escape schließt und gibt den Fokus an den Knopf zurück.
// Verlässt der Fokus per Tab den Kopfbereich, schließt das Menü, damit es die fokussierte Stelle nicht verdeckt.

export function menueBedienung(kopf: HTMLElement, knopf: HTMLElement, menue: HTMLElement): void {
  const offen = () => !menue.classList.contains('hidden');

  const umschalten = () => {
    const zu = menue.classList.toggle('hidden');
    knopf.setAttribute('aria-expanded', String(!zu));
    knopf.setAttribute('aria-label', zu ? 'Menü öffnen' : 'Menü schließen');
  };

  knopf.addEventListener('click', umschalten);

  kopf.ownerDocument.addEventListener('keydown', (ereignis) => {
    if (ereignis.key !== 'Escape' || !offen()) return;
    umschalten();
    knopf.focus();
  });

  kopf.addEventListener('focusout', (ereignis) => {
    // Ohne Ziel (Klick ins Leere, Fensterwechsel) bleibt das Menü.
    const ziel = ereignis.relatedTarget as Node | null;
    if (ziel && !kopf.contains(ziel) && offen()) umschalten();
  });
}
