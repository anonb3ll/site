import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../config';
import { getPosts, postUrl } from '../lib/posts';
import { displayVersion, getReleases, releaseUrl } from '../lib/releases';

/** One feed for both posts and releases, newest first. */
export async function GET(context: APIContext) {
  const site = context.site ?? new URL(SITE.url);
  const [posts, releases] = await Promise.all([getPosts(), getReleases()]);

  const postItems = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    pubDate: post.data.pubDate,
    link: postUrl(post),
    categories: ['post', ...post.data.tags],
  }));

  const releaseItems = releases.map((release) => ({
    title: `${release.project} ${displayVersion(release.version)}`,
    description: release.summary,
    pubDate: release.date,
    // Notes link to their anchor on /releases; GitHub-only releases link to GitHub.
    // The anchor link is absolute so the feed does not append a slash after "#id".
    link: release.source === 'notes' || !release.url ? new URL(releaseUrl(release), site).href : release.url,
    categories: ['release', release.project],
  }));

  const items = [...postItems, ...releaseItems].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: SITE.title,
    description: SITE.description,
    site,
    items,
    customData: `<language>${SITE.locale}</language>`,
  });
}
