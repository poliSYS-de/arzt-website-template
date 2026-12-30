> **Template-Asset (Repo-Hygiene-Block, 2026-06-29)**
>
> Astro-Arzt-Website-Template (Praxis-Grundgerüst: SEO, Favicon-Set, OG-Image-Generator).
> Das Template wird absichtlich nicht ausgeliefert: beispiel-arzt.de ist eine Platzhalter-Domain, der
> Workflow (deploy.yml) baut und testet nur.
> Secret-Scan 2026-06-29: clean - als öffentliches Showcase freigegeben (Max, 2026-06-29).
> Erfasst durch Session T800-DevOps_GitHubRepoOrdnung_A_06-25.

## Lokal arbeiten

Node 22.23.4 oder neuer aus der 22er-Linie, wie im Workflow.

```bash
npm ci
npm run build   # erzeugt zuerst die OG-Bilder nach public/og/, dann dist/
npm test
npm run dev     # OG-Bilder dort nur nach vorherigem "npm run og:images"
```

Die OG-Bilder liegen nicht in Git. Ihre Liste steht in `src/og/pages.ts`; eine neue Seite braucht
dort einen Eintrag, Schwerpunkte kommen automatisch dazu. Die Schrift Inter liegt samt Lizenz (OFL)
unter `src/og/fonts/`; der Build lädt keine externen Schriften.

## Deploy im Klon

Ein Klon mit eigener Domain ergänzt in `.github/workflows/deploy.yml` nach dem Test-Schritt:

1. Die Domain in `astro.config.mjs` und `src/site.config.ts` eintragen.
2. `dist/` hochladen, zum Beispiel mit `lftp mirror --reverse --parallel=10`. Zugangsdaten
   ausschließlich als GitHub-Secrets hinterlegen.
3. Danach den Link-Check ausführen: `node scripts/check-links.mjs`.
