import { type CollectionEntry, getCollection } from 'astro:content';
import { slugify } from './format';

export type Post = CollectionEntry<'blog'>;

/**
 * All published posts, newest first. Drafts (`draft: true`) are visible in
 * `astro dev` and left out of production builds.
 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => (import.meta.env.PROD ? data.draft !== true : true));
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

/** Every tag used by a published post, with its post count, sorted by name. */
export async function getTags(): Promise<TagSummary[]> {
  const counts = new Map<string, TagSummary>();
  for (const post of await getPosts()) {
    for (const name of post.data.tags) {
      const slug = slugify(name);
      const entry = counts.get(slug) ?? { name, slug, count: 0 };
      entry.count += 1;
      counts.set(slug, entry);
    }
  }
  return [...counts.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function postUrl(post: Post): string {
  return `/blog/${post.id}/`;
}

export function tagUrl(tag: string): string {
  return `/tags/${slugify(tag)}/`;
}
