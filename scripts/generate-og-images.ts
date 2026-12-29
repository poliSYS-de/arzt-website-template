// Erzeugt die OG-Bilder vor dem Astro-Build nach public/og/ (ASTRO-OG-001).
import fs from "node:fs";
import path from "node:path";
import { generateOgImage } from "../src/lib/og-image";
import { getOgPages } from "../src/og/pages";

async function main() {
  const pages = await getOgPages();
  for (const { slug, title, description } of pages) {
    const file = path.resolve("public/og", `${slug}.png`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, await generateOgImage({ title, description }));
  }
  console.log(`${pages.length} OG-Bilder nach public/og/ geschrieben.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
