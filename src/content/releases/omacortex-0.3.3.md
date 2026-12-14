---
# TODO(owner): example hand-written note. Check the wording against what actually shipped.
project: omaCortex
version: 0.3.3
date: 2026-11-21
url: https://github.com/anonb3ll/omaCortex/releases/tag/v0.3.3
summary: 'A privacy fix: window capture now stays paused when Hyprland reconnects.'
---

A small release with one fix that matters for privacy.

- **Capture stays paused across Hyprland reconnects.** If you paused window
  capture and Hyprland restarted or its socket reconnected, capture could
  resume on its own. It now stays paused until you turn it back on.
- **CI checks commit identities.** Commits pushed to `main` are scanned so
  retired identities cannot slip back into the history.

Upgrade through your usual install path; no configuration changes are needed.
