import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://beispiel-arzt.de',
  trailingSlash: 'always',
  integrations: [sitemap()],
  output: 'static',
  // Leerraum wie bisher behandeln: Der neue Standard "jsx" ließe Wörter neben Links zusammenkleben.
  compressHTML: true,
  // Vite 8 entfernt sonst Vendor-Präfixe, die ältere Browser noch brauchen.
  vite: {
    build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] },
  },
});
