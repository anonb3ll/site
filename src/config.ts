/**
 * Site-wide configuration. Everything a visitor sees about the owner of this
 * site, and every repository the site knows about, is set here.
 */

export interface SocialLink {
  label: string;
  href: string;
}

export interface Project {
  /** Display name. Hand-written release notes match on this (case-insensitive). */
  name: string;
  /** GitHub `owner/repo`. Releases are fetched from here at build time. */
  repo: string;
  /** One-line description shown on project cards. */
  description: string;
}

export const SITE = {
  /** Shown in the header, the <title> suffix and the RSS feed. */
  title: 'anonb3ll',
  handle: 'anonb3ll',
  // TODO(owner): write the real one-sentence site description.
  description: 'Notes on building software in public, and release notes for the tools I make.',
  // TODO(owner): replace with the real domain once it is decided. Used for
  // canonical URLs, the sitemap, robots.txt and absolute links in the feed.
  url: 'https://example.com',
  locale: 'en',
  /** Number of posts listed on the home page. */
  homePostCount: 5,
  /** Number of releases listed on the home page. */
  homeReleaseCount: 5,
} as const;

export const SOCIAL_LINKS: SocialLink[] = [{ label: 'GitHub', href: 'https://github.com/anonb3ll' }];

// TODO(owner): confirm each one-line description (copied from the GitHub repo
// descriptions on 2026-12-14) and the order the projects should appear in.
export const PROJECTS: Project[] = [
  {
    name: 'omaCortex',
    repo: 'anonb3ll/omaCortex',
    description:
      'A private, local memory of your day for Omarchy: windows, media and files you touched, local-model summaries, and an MCP server for your agents.',
  },
  {
    name: 'cropshot',
    repo: 'anonb3ll/cropshot',
    description: 'macOS-style Cmd+Shift+4 cropped screenshots for Omarchy (Hyprland).',
  },
  {
    name: 'exocortex',
    repo: 'anonb3ll/exocortex',
    description:
      'A privacy-first Chrome extension that acts as external working memory: consent-gated dwell capture, on-device embeddings, MCP bridge.',
  },
  {
    name: 'citetrail',
    repo: 'anonb3ll/citetrail',
    description: 'Local, provenance-backed browser capture and recall for AI agents over MCP.',
  },
  {
    name: 'runroom',
    repo: 'anonb3ll/runroom',
    description:
      'Governed handoffs between AI agents and humans: bounded scopes, review gates, append-only audit history.',
  },
  {
    name: 'ua-rust',
    repo: 'anonb3ll/ua-rust',
    description:
      'Agent-operations hub in Rust: governed MCP tool surface, tasks, memory, approvals and a tamper-evident ledger.',
  },
];

/** Repositories whose GitHub releases are pulled into /releases at build time. */
export const RELEASE_REPOS: string[] = PROJECTS.map((p) => p.repo);

export const NAV_LINKS = [
  { label: 'Blog', href: '/blog/' },
  { label: 'Releases', href: '/releases/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Now', href: '/now/' },
  { label: 'About', href: '/about/' },
] as const;
