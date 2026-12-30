import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schwerpunkte = defineCollection({
  loader: glob({ pattern: ['**/*.{md,mdx}', '!**/_*', '!**/_*/**'], base: './src/content/schwerpunkte' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    image: z.string(),
    image_alt: z.string(),
    icon: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = {
  schwerpunkte,
};
