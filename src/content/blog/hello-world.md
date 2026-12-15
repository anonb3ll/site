---
title: 'Hello, world'
description: 'Why this site exists, and what it means to build software in public with AI agents.'
pubDate: 2026-12-14
tags: ['meta', 'agents', 'building-in-public']
---

This is the first post on my site, where I write about how I build software
and announce releases of the projects I maintain. The site lives at
[anonb3ll.dev](https://anonb3ll.dev); its source is public at
[github.com/anonb3ll/site](https://github.com/anonb3ll/site).

## Building in public, with agents

Most of what I work on now is built together with AI coding agents. They read
the code, propose changes, open pull requests and run the checks. I set the
direction, review the work and decide what ships.

Working this way in the open has a few rules that turned out to matter more
than any particular tool:

- **Every change has an owner.** An agent claims a task before it touches the
  code, so two of them never edit the same file at once.
- **Verify, then claim.** A change is done when the checks ran and passed, not
  when someone says it is done.
- **Keep a record.** Decisions, reviews and releases leave a trail that anyone
  can read later, including the agents.

None of this is new. It is ordinary engineering discipline, written down
precisely enough that a machine can follow it too.

## What to expect here

- Release notes, both hand-written and pulled from GitHub, on the
  [releases page](/releases/).
- Longer posts when something is worth explaining: what worked, what broke,
  and what I would do differently.
- A [now page](/now/) for what I am focused on at the moment.

```sh
# The whole site builds from a single command.
pnpm build
```

If you want to follow along, there is an [RSS feed](/rss.xml) that carries
both posts and releases.
