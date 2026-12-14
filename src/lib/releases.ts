import { type CollectionEntry, getCollection } from 'astro:content';
import { PROJECTS } from '../config';
import { slugify } from './format';
import { type GithubRelease, getGithubReleases } from './github';

export interface Release {
  /** Stable anchor id on /releases, e.g. "omacortex-0-3-3". */
  id: string;
  project: string;
  repo?: string;
  version: string;
  date: Date;
  /** Plain-text summary. Never HTML. */
  summary: string;
  /** External link: the GitHub release page, or the note's own `url`. */
  url?: string;
  source: 'notes' | 'github';
  prerelease: boolean;
  /** Present for hand-written notes, so the page can render the body. */
  entry?: CollectionEntry<'releases'>;
}

const SUMMARY_MAX = 220;

function normalizeVersion(version: string): string {
  return version.trim().replace(/^v(?=\d)/i, '').toLowerCase();
}

function key(project: string, version: string): string {
  return `${project.trim().toLowerCase()}@${normalizeVersion(version)}`;
}

function anchor(project: string, version: string): string {
  return `${slugify(project)}-${slugify(normalizeVersion(version))}`;
}

function projectForRepo(repo: string): { name: string; repo: string } {
  const match = PROJECTS.find((p) => p.repo.toLowerCase() === repo.toLowerCase());
  return { name: match?.name ?? repo.split('/').pop() ?? repo, repo };
}

function repoForProject(project: string): string | undefined {
  return PROJECTS.find((p) => p.name.toLowerCase() === project.trim().toLowerCase())?.repo;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s;,.:-]+$/, '')}…`;
}

/**
 * Turn a GitHub release body (Markdown, untrusted) into a short plain-text
 * summary. The body is never rendered as HTML.
 */
export function summarizeReleaseBody(body: string): string {
  const parts = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .filter((line) => !/^#{1,6}\s/.test(line)) // headings
    .filter((line) => !/^\*\*full changelog\*\*/i.test(line))
    .filter((line) => !/made their first contribution/i.test(line)) // "New Contributors" list
    .filter((line) => !/^(<!--|-->)/.test(line))
    .map((line) =>
      line
        .replace(/^[-*+]\s+|^\d+\.\s+/, '') // list markers
        .replace(/\s+by @[\w-]+ in https?:\/\/\S+$/i, '') // GitHub's auto-generated attribution
        .replace(/<[^>]+>/g, '') // inline HTML
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links -> text
        .replace(/https?:\/\/\S+/g, '') // bare URLs
        .replace(/[*_`>~]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((line) => line !== '');
  return truncate(parts.join('; '), SUMMARY_MAX);
}

function fromGithub(release: GithubRelease): Release {
  const { name, repo } = projectForRepo(release.repo);
  return {
    id: anchor(name, release.tag),
    project: name,
    repo,
    version: release.tag,
    date: release.date,
    summary: summarizeReleaseBody(release.body) || release.name,
    url: release.url,
    source: 'github',
    prerelease: release.prerelease,
  };
}

function fromNote(entry: CollectionEntry<'releases'>): Release {
  const { project, version, date, url, summary } = entry.data;
  return {
    id: anchor(project, version),
    project,
    repo: repoForProject(project),
    version,
    date,
    summary,
    url,
    source: 'notes',
    prerelease: false,
    entry,
  };
}

/**
 * Hand-written notes and GitHub releases, merged and sorted newest first.
 * A note and a GitHub release for the same project and version become one
 * entry: the note's text, linked to the GitHub release page.
 */
export async function getReleases(): Promise<Release[]> {
  const [notes, github] = await Promise.all([getCollection('releases'), getGithubReleases()]);

  const byKey = new Map<string, Release>();
  for (const entry of notes) {
    byKey.set(key(entry.data.project, entry.data.version), fromNote(entry));
  }
  for (const gh of github) {
    const release = fromGithub(gh);
    const k = key(release.project, release.version);
    const existing = byKey.get(k);
    if (existing) {
      existing.url ??= release.url;
      existing.prerelease ||= release.prerelease;
    } else {
      byKey.set(k, release);
    }
  }

  return [...byKey.values()].sort(
    (a, b) => b.date.valueOf() - a.date.valueOf() || a.project.localeCompare(b.project),
  );
}

/** "0.3.3" -> "v0.3.3"; anything not starting with a digit is left alone. */
export function displayVersion(version: string): string {
  return /^\d/.test(version.trim()) ? `v${version.trim()}` : version.trim();
}

export function releaseUrl(release: Release): string {
  return `/releases/#${release.id}`;
}
