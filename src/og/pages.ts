// Gemeinsame Liste aller OG-Bilder, gelesen vom Prebuild-Skript und den Tests.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { siteConfig } from "../site.config";

export interface OgPage {
  slug: string;
  title: string;
  description: string;
}

// js-yaml und github-slugger bringt Astro selbst mit. So liest das Skript
// Frontmatter und Slugs wie die Content Collection, ohne eigene Abhängigkeit.
const astroRequire = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const yaml = astroRequire("js-yaml") as { load(source: string): unknown };

async function loadSchwerpunkte(dir: string): Promise<OgPage[]> {
  const { slug: slugify } = await import(astroRequire.resolve("github-slugger"));
  const files = fs
    .readdirSync(dir, { recursive: true, encoding: "utf-8" })
    .filter((file) => /\.mdx?$/.test(file))
    .filter((file) => !file.split(path.sep).some((part) => part.startsWith("_")))
    .sort();

  return files.map((file) => {
    const source = fs.readFileSync(path.join(dir, file), "utf-8");
    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const data = (frontmatter ? yaml.load(frontmatter[1]) : null) as Record<string, unknown> | null;
    if (typeof data?.title !== "string" || typeof data?.description !== "string") {
      throw new Error(`OG-Bild: title oder description fehlt in ${file}`);
    }
    const fileSlug = file
      .replace(/\.mdx?$/, "")
      .split(path.sep)
      .map((part) => slugify(part) as string)
      .join("/")
      .replace(/\/index$/, "");
    const slug = typeof data.slug === "string" ? data.slug : fileSlug;

    return { slug: `schwerpunkte/${slug}`, title: data.title, description: data.description };
  });
}

export async function getOgPages(
  contentDir = path.resolve("src/content/schwerpunkte"),
): Promise<OgPage[]> {
  const pages: OgPage[] = [
    {
      slug: "index",
      title: siteConfig.owner.name,
      description: `${siteConfig.owner.role} in ${siteConfig.owner.location}`,
    },
    {
      slug: "ueber-mich",
      title: "Über mich",
      description: `${siteConfig.owner.name} - ${siteConfig.owner.role}`,
    },
    {
      slug: "kontakt",
      title: "Kontakt",
      description: `${siteConfig.owner.name} - ${siteConfig.owner.role} in ${siteConfig.owner.location}`,
    },
    {
      slug: "schwerpunkte",
      title: "Schwerpunkte",
      description: `Behandlungsschwerpunkte von ${siteConfig.owner.name}`,
    },
    {
      slug: "impressum",
      title: "Impressum",
      description: siteConfig.domain.replace("https://", ""),
    },
    {
      slug: "datenschutz",
      title: "Datenschutz",
      description: siteConfig.domain.replace("https://", ""),
    },
  ];

  if (siteConfig.features.schwerpunkte) {
    pages.push(...(await loadSchwerpunkte(contentDir)));
  }

  return pages;
}
