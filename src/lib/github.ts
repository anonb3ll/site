/**
 * GitHub releases, fetched once per build from the public REST API.
 *
 * Environment (all optional):
 *   GITHUB_TOKEN          Raises the API rate limit. Sent as a bearer token,
 *                         never logged.
 *   GITHUB_API_BASE       API base URL. Defaults to https://api.github.com.
 *   SKIP_GITHUB_RELEASES  Set to 1 to skip the fetch (offline builds).
 *
 * A failed fetch never fails the build: the repo is skipped with a warning
 * and /releases shows whatever else is available.
 */

import { RELEASE_REPOS } from '../config';

export interface GithubRelease {
  repo: string;
  tag: string;
  name: string;
  url: string;
  date: Date;
  body: string;
  prerelease: boolean;
}

interface ApiRelease {
  tag_name: string;
  name: string | null;
  html_url: string;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  created_at: string;
}

const DEFAULT_API_BASE = 'https://api.github.com';
const TIMEOUT_MS = 10_000;
const PER_PAGE = 30;

function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== '' ? value.trim() : undefined;
}

function warn(message: string): void {
  console.warn(`[releases] ${message}`);
}

async function fetchRepo(repo: string, apiBase: string, token: string | undefined): Promise<GithubRelease[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'static-site-build',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const url = `${apiBase.replace(/\/+$/, '')}/repos/${repo}/releases?per_page=${PER_PAGE}`;
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
  }
  const data = (await response.json()) as unknown;
  if (!Array.isArray(data)) {
    throw new Error('unexpected response shape (not an array)');
  }

  return (data as ApiRelease[])
    .filter((r) => !r.draft)
    .map((r) => ({
      repo,
      tag: r.tag_name,
      name: r.name?.trim() || r.tag_name,
      url: r.html_url,
      date: new Date(r.published_at ?? r.created_at),
      body: r.body ?? '',
      prerelease: r.prerelease,
    }));
}

async function fetchAll(): Promise<GithubRelease[]> {
  if (env('SKIP_GITHUB_RELEASES') === '1') {
    warn('SKIP_GITHUB_RELEASES=1: not fetching GitHub releases; using hand-written notes only.');
    return [];
  }

  const apiBase = env('GITHUB_API_BASE') ?? DEFAULT_API_BASE;
  const token = env('GITHUB_TOKEN');

  const results = await Promise.allSettled(RELEASE_REPOS.map((repo) => fetchRepo(repo, apiBase, token)));
  const releases: GithubRelease[] = [];
  let failed = 0;
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      releases.push(...result.value);
    } else {
      failed += 1;
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      warn(`could not fetch releases for ${RELEASE_REPOS[i]}: ${reason}`);
    }
  });
  if (failed > 0) {
    warn(`${failed}/${RELEASE_REPOS.length} repos failed; the build continues without them.`);
  }
  return releases;
}

let cached: Promise<GithubRelease[]> | undefined;

/** All non-draft GitHub releases for RELEASE_REPOS. Fetched once per build. */
export function getGithubReleases(): Promise<GithubRelease[]> {
  cached ??= fetchAll().catch((error: unknown) => {
    warn(`GitHub release fetch failed: ${error instanceof Error ? error.message : String(error)}`);
    return [];
  });
  return cached;
}
