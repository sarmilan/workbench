# Safe use

The files in `docs/safe-use/` are a **starting point, not a guarantee**. `grok.config.toml`, `grok.user.toml` and `grok.sandbox.toml` are a starting point, not a guarantee. Copying one does not put your Mac in a container, and it does not make a Workbench session safe to leave alone with your keys.

Workbench runs on the host Mac. The plugin and the agent share that machine.

## What the plugin can reach

`bin/pane.mjs` talks to iTerm2 with AppleScript. It can fill the window, split panes, focus a session, open a window, and type a line into a pane and submit it. After you approve a brief, the plugin types the go-ahead into that session. macOS asks you to allow control of iTerm2. That permission is the plugin's reach.

Grok's sandbox is off until you select a profile. On macOS its child-network limit is a no-op, and the built-in profiles do not hide `~/.ssh`. `~/.grok/` stays writable so the session can be saved.

[OpenHands](https://docs.openhands.dev/openhands/usage/sandboxes/overview) runs the agent in a Docker sandbox by default. Workbench does not. An unattended loop wants a machine you can throw away and credentials that are not your real ones. This plugin is your Mac, your terminal, and your login.

## Leave the prompt on

Start Grok with `permission_mode = "ask"`.

The starter keeps that mode. Grok's `auto_allow_bash` stays false. The starter does not set Grok's `always-approve`, `auto`, or the legacy `yolo = true`.

Approve a brief for a checkout you mean the agent to edit. The brief gate is a plugin check. It is not an operating-system sandbox.

## The brief gate and shell writes

The gate covers `write`, `write_file`, `search_replace`, and `Delete`, and a shell command that creates, overwrites, moves, or deletes a file in the checkout. `bin/shellwrite.mjs` is that check, for Grok's `run_terminal_command` and `run_terminal_cmd`. `git log`, tests, and commits still run. `gh pr merge` stays on the review gate. The brief file can still be written, and its approval file cannot. A command whose path is not a literal is treated as a write, so you run it yourself. A path from `~`, `$HOME` or `${HOME}` resolves against HOME. On main or master, `git pull` and `git merge --ff-only` run, and git's lock files can be cleared on any branch. The denial uses the same brief reason, the rail shows Held, and the pet keeps its `?`.

That check still runs inside the plugin. A command that writes outside the checkout is outside it.

## Grok

Grok's host default is ask mode, with the sandbox off. Merge [`grok.config.toml`](safe-use/grok.config.toml) into the repo's `.grok/config.toml` for the deny and ask rules. Merge [`grok.user.toml`](safe-use/grok.user.toml) into `~/.grok/config.toml` so the mode stays `ask`, the profile is `workbench`, and `auto_allow_bash` stays false. Put [`grok.sandbox.toml`](safe-use/grok.sandbox.toml) in `~/.grok/sandbox.toml` or the project's `.grok/sandbox.toml`. The sample deny paths use `$HOME`.

A project `.grok/config.toml` may set `[permission]`, MCP servers, and plugins. `permission_mode` and `[sandbox]` belong in user config. Evaluation order is deny, then ask, then allow.

A remembered "always allow" still prompts for dangerous patterns such as `rm` and `git push`. An explicit allow rule auto-approves them. Under always-approve they run unless a deny matches. The starter denies `rm -rf` and tells you to stay on ask.

The `workbench` profile extends `workspace`: writes stay in the working directory, `~/.grok/`, and temp. `restrict_network = true` applies on Linux. On macOS a sandboxed command can still open a connection. Add absolute `deny` entries for credential directories. A glob deny (`**/.env`, `**/*.pem`) is kernel-enforced when the sandbox can be applied. On Linux a read deny needs bubblewrap.

Official pages: [Permissions](https://docs.x.ai/build/features/permissions), [Sandbox](https://docs.x.ai/build/features/sandbox), [Settings](https://docs.x.ai/build/settings).

## What the plugin sets on its own

Workbench does not change your permission mode and does not pass `--always-approve` to your session.

The approach review is a separate headless process. Grok's review uses `--always-approve` with the write, shell, and web tools removed (`--disallowed-tools write,search_replace,run_terminal_command,web_search,web_fetch`). That process is not your iTerm session.

The review gate still refuses the agent's `gh pr merge` until the code review and the final approach review are in. You can merge yourself. The starter's ask rule for `gh pr merge` is a prompt in front of that gate.

## Check it

Read the TOML before you merge it into a settings file you already have. Keep hosts and allow rules you still want. Then start a session and ask for something the deny list names, such as `curl https://example.com` or a read of `~/.ssh`. You should see a refusal. In Grok, the status should say ask.
