import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Blog posts: src/content/blog/<slug>.md or .mdx. The file name is the URL slug. */
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().optional(),
  }),
});

/**
 * Hand-written release notes: src/content/releases/<project>-<version>.md.
 * They are merged with GitHub releases on /releases. When both exist for the
 * same project and version, the hand-written note wins.
 */
const releases = defineCollection({
  loader: glob({ base: './src/content/releases', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z.object({
    project: z.string(),
    version: z.string(),
    date: z.coerce.date(),
    url: z.url().optional(),
    summary: z.string(),
  }),
});

export const collections = { blog, releases };
