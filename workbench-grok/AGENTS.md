# AGENTS.md

Short map for a fresh Grok session in this repo. Read this for layout, install, and how to test. Deeper hook and architecture notes are in [CLAUDE.md](CLAUDE.md). The overview, workflow, gates and configuration are in [README.md](README.md). Pane behaviour, keys and compaction are in [docs/reference.md](docs/reference.md), the Stop gate in [docs/stop-gate.md](docs/stop-gate.md), and the pets in [docs/pets.md](docs/pets.md). Keep the brief flow and the pets as those docs describe them.

## Layout

Plain Node 18+ ESM in `bin/`. Zero npm dependencies.

- `bin/rail.mjs` draws the rail. `bin/desk.mjs` draws Plan, Diff, Review, and Devbox. `bin/devbox.mjs` holds the devbox dispatch status rules.
- `bin/stop-hook.mjs` is the Stop test gate. The rules are in `bin/stopgate.mjs`. It skips the default branch and a branch with nothing changed.
- `bin/grok-hook.mjs` is Grok's command hook. `bin/grok-watch.mjs` types `/start`, `/compact`, and the go-ahead when Grok runs in iTerm2.
- `commands/rail.md` and `commands/desk.md` are `/rail` and `/desk`. `commands/approve-brief.md` is `/approve-brief`. `commands/review.md` is `/review`. A chat message that is exactly `approved` does the same. `commands/schedule.md` is `/schedule`.

The rest of the file map is in CLAUDE.md.

## Install

From this folder.

Grok copies it: `grok plugin marketplace add <this folder>` then `grok plugin install <this folder> --trust`. Start a new `grok`. Interactive plugin hooks wait until the folder is trusted: pass `--trust` or run `/hooks-trust`. Refresh with `grok plugin uninstall session-rail --confirm` and the install again.

## Tests

Asked how to test this project, run the fence below. The Stop hook runs that same command, unless this checkout sets `session-rail.json` (`testCommand`) or `.git/session-rail/tests.json` (`command`).

```test
grok plugin validate .
node --test tests/*.test.mjs
node bin/rail.mjs --frame 42 40 --host grok
node bin/rail.mjs --frame 42 40 --tab git --host grok
node bin/desk.mjs --frame 80 40 --tab diff --host grok
```

One command per line. The hook joins them with `&&`.

## Rules

- macOS and iTerm2 for the panes. Elsewhere the plugin stays quiet.
- `pane.mjs` must never launch iTerm2, and it stops at the nearest `grok` process.
- Sanitize text drawn from task output, diffs, plans, or review findings (`clean()` in `bin/term.mjs`).
