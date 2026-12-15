# anonb3ll — personal site

A small static site for blog posts and software release notes. Built with
[Astro](https://astro.build), TypeScript and plain CSS. No UI framework, no
tracking, no cookies.

## Run it locally

You need Node 26 (see `.nvmrc`; anything that satisfies `engines.node` in
`package.json` works) and pnpm (the version is pinned in `packageManager`).

```sh
pnpm install
pnpm dev          # http://localhost:4321, drafts included
pnpm check        # astro check: types and .astro diagnostics
pnpm build        # static output in dist/, drafts excluded
pnpm preview      # serve dist/ locally
```

## Where things live

| Path | What it is |
|---|---|
| `src/config.ts` | Site title, handle, description, base URL, social links, projects and the repos whose GitHub releases are pulled in. |
| `src/content/blog/` | Blog posts (`.md` or `.mdx`). |
| `src/content/releases/` | Hand-written release notes (`.md` or `.mdx`). |
| `src/content.config.ts` | Frontmatter schemas for both collections. |
| `src/lib/github.ts` | Build-time GitHub release fetch. |
| `src/lib/releases.ts` | Merges hand-written notes with GitHub releases. |
| `src/styles/global.css` | All global styles, including the light and dark palettes. |
| `src/pages/` | Routes: `/`, `/blog`, `/blog/<slug>`, `/tags`, `/tags/<tag>`, `/releases`, `/projects`, `/now`, `/about`, `/rss.xml`, `/robots.txt`, 404. |
| `public/` | Static files copied as-is: `favicon.svg` and the 1200x630 social card `og.png`. |
| `vercel.json` | Vercel settings: Astro framework and immutable caching for hashed `/_astro/*` assets. |

## Write a post

Create `src/content/blog/<slug>.md` (or `.mdx` to use components). The file
name becomes the URL: `src/content/blog/my-post.md` is served at
`/blog/my-post/`. Files whose name starts with `_` are ignored.

```md
---
title: 'My post'
description: 'One sentence, used in lists, the feed and link previews.'
pubDate: 2026-12-14
updatedDate: 2026-12-20   # optional
tags: ['agents', 'rust']  # optional, each tag gets a /tags/<tag>/ page
draft: true               # optional; drafts show in `pnpm dev` only
---

Write Markdown here.
```

Remove `draft: true` (or set it to `false`) to publish. The home page shows the
five newest posts; change `SITE.homePostCount` in `src/config.ts` to adjust.

## Add a release

Releases on `/releases` come from two places, merged and sorted newest first:

1. **GitHub releases**, fetched at build time from every repo in `PROJECTS`
   in `src/config.ts`. Drafts are skipped; pre-releases are labelled. Only a
   short plain-text summary of the GitHub release body is shown, with a link
   to the full release on GitHub.
2. **Hand-written notes** in `src/content/releases/<project>-<version>.md`:

   ```md
   ---
   project: omaCortex          # must match a `name` in PROJECTS to link the repo
   version: 0.3.3              # "v" prefix optional
   date: 2026-11-21
   url: https://github.com/anonb3ll/omaCortex/releases/tag/v0.3.3   # optional
   summary: 'One line shown in lists and the feed.'
   ---

   The full note, in Markdown, shown on /releases.
   ```

When a hand-written note and a GitHub release have the same project and
version, they become one entry: the note's text, linked to the GitHub release.

To add a project, add an entry to `PROJECTS` in `src/config.ts`. It then shows
on `/projects`, on the home page strip, and in the release fetch.

### Build-time environment

All optional. Set them in the shell (or the host's build settings); the site
reads them from the process environment, not from a `.env` file.

| Variable | Effect |
|---|---|
| `GITHUB_TOKEN` | Raises the GitHub API rate limit (60 requests/hour without it). Any token that can read public repos works. It is sent only as a request header and never logged. |
| `GITHUB_API_BASE` | API base URL. Defaults to `https://api.github.com`. |
| `SKIP_GITHUB_RELEASES=1` | Skip the fetch, for offline builds. |

If the fetch fails for any repo (network down, rate limit, timeout after 10
seconds), the build still succeeds: it logs a `[releases]` warning and shows
the hand-written notes plus whatever did load. To try that path:

```sh
GITHUB_API_BASE=http://127.0.0.1:9 pnpm build   # unreachable API
SKIP_GITHUB_RELEASES=1 pnpm build               # no fetch at all
```

Because releases are fetched at build time, a new GitHub release appears on
the site at the next build.

## Feed, sitemap and SEO

- `/rss.xml` carries posts and releases in one feed.
- `@astrojs/sitemap` writes `sitemap-index.xml`; `/robots.txt` points to it.
- Every page has a canonical URL, a description and Open Graph tags.

These all use `SITE.url` from `src/config.ts` (`https://anonb3ll.dev`). Every
page also carries a 1200x630 social card, `public/og.png`.

## Continuous integration

`.github/workflows/ci.yml` runs on pushes to `main` and on pull requests:
`pnpm install --frozen-lockfile`, `pnpm astro check`, `pnpm build`.

## Deploy

The site is a static Astro build hosted on **Vercel** at
[anonb3ll.dev](https://anonb3ll.dev). The domain is registered and managed in
the same Vercel account, and the public repository `anonb3ll/site` is connected
to the Vercel project.

- **Production:** pushing to `main` triggers a Vercel build (`pnpm build`,
  output `dist/`, framework Astro) and deploys it to `anonb3ll.dev`. There is
  no separate deploy script to run locally; `git push` is the deploy.
- **Previews:** pull requests get a Vercel preview deployment with its own URL.
- **CI:** GitHub Actions runs `pnpm install --frozen-lockfile`,
  `pnpm astro check` and `pnpm build` on every push and pull request
  (`.github/workflows/ci.yml`).
- **Caching:** `vercel.json` marks hashed `/_astro/*` assets immutable for a
  year; HTML stays revalidated so content changes appear immediately.
- **GitHub releases:** `/releases` is fetched at build time, so a new GitHub
  release appears after the next deployment. Redeploy from the Vercel dashboard
  (or push a commit) after cutting a release.
- **Rate limit:** optionally add `GITHUB_TOKEN` (any token that can read public
  repos) to the Vercel project's environment variables to raise the GitHub API
  limit; the build works without it.
- **Domain:** `anonb3ll.dev` is attached to the project with Vercel's DNS and
  certificate. Also add `www.anonb3ll.dev` under the project's Domains and set
  it to redirect to the apex, otherwise `https://www.anonb3ll.dev` fails TLS.
  Vercel's CLI (`vercel domains`) can also manage domains when logged in.
- **Local check before pushing:** `pnpm check && pnpm build`.
