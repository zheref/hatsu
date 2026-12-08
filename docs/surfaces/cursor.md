# Grok Build

[Grok Build](https://forum.cursor.com/t/cursor-is-now-grok-build/179623) is the desktop app’s new name.
Hatsu still uses `cursor` as its adapter key, `.cursor/` for project files and `cursor-agent` for the
commands tested here. The companion TUI has a separate command line.

Grok Build reads Hatsu from symlinks the warm-up places under `<repo>/.cursor/`: one per mirrored skill, one
per persona, plus a rules file, a permissions file and a hooks file rendered from the contract.
**Correction, 2026-09-20: Grok Build has hooks.** The hub used to say it had no turn-end hook; the official
hooks page documents `stop` and `sessionStart` among twenty-one events, read from
`<project>/.cursor/hooks.json`, and the permission pack has been emitting a `sessionStart` hook there
since v0.41.0.

## 1. Identity and paths

| | |
|---|---|
| how Hatsu arrives | a checkout on the host, one bootstrap (`scripts/surface_bootstrap.sh --surface cursor --target . --bootstrap`, which links only `ten`), then `/ten` every session |
| skills read from | `<repo>/.cursor/skills/<name>/SKILL.md`; a `.cursor/skills/` or `.agents/skills/` folder anywhere in the repository is picked up |
| personas read from | `<repo>/.cursor/agents/<persona>.md`, one markdown subagent file each |
| rules read from | `<repo>/.cursor/rules/*.mdc` |
| permissions read from | `<project>/.cursor/cli.json`; `~/.cursor/cli-config.json` globally |
| hooks read from | `<project>/.cursor/hooks.json`; a home-directory copy |
| invocation spelling | `/<name>` |
| worktrees | the IDE's own live in a machine worktree root — "Cursor 3.5 keeps a modified time checkpoint for the machine worktree root" (https://cursor.com/docs/configuration/worktrees, 2026-09-30); the location is not documented as configurable, and `.cursor/worktrees.json` configures setup, not location; accepted as it comes. **Hatsu-made** (hanten's `.cursor/agents/` reviewer, a lead-session effort): `<core>/.nen/worktrees/cursor/<name>`, removed when the effort lands — `docs/WORKFLOW.md` § *Where worktrees live* |
| headless command | `cd <repo> && cursor-agent -p --output-format text --model "$grok" -f "<prompt>"`, with `grok` resolved live from `cursor-agent models` (the newest Grok id at `-high`, never `-fast`: `grok-4.7-high` on 2026-10-05, beside the older `cursor-grok-4.6-high` — the 4.7 ids carry no `cursor-` prefix, so the resolve matches both spellings); a G5 is answered with the same line plus `--resume <chatId>`. The full record is [`evidence/surfaces.md`](evidence/surfaces.md) § 8 and Appendix A |
| pointing at a local checkout | `surface_bootstrap.sh --surface cursor --target "$HATSU_PLUGIN_ROOT" --install-all` when authoring Hatsu on Grok Build, so `.cursor/skills/` links into this `surfaces/cursor/`; otherwise Grok Build discovers Claude's versioned cache and serves last-tag prose. **The tree is named, never trusted by itself** (zheref/hatsu#67): inside a Hatsu checkout whose manifest is newer than the bound pin's, `scripts/hatsu_root.sh` keeps the pin and prints the deferral on stderr — the bodies Grok Build inlined this session are the pin's; read `<checkout>/claude/skills/<name>/SKILL.md`; the quoted `export HATSU_PLUGIN_ROOT='<checkout>'` binds the tree from the next session. That line exists from the first installed pin that carries it (0.53.0 or later); below it the export is the only form. Whether `.cursor/skills/` then outranks the Claude cache Grok Build also discovers is § 10's open gap |
| commit attribution | Grok Build appends `Co-authored-by: Cursor <cursoragent@cursor.com>` at `git commit` time; turn it off before the first commit — Cursor Settings → Agent → *Attribution* (Git & PRs → *Attribution* from Cursor 3.11, per Grok Build's help page, § 9; the forum answer names Git & Pull Requests → *Commit Attribution*), or `attribution.attributeCommitsToAgent: false` in `~/.cursor/cli-config.json` (§ 9, forum-sourced, not verified live; [`docs/WORKFLOW.md`](../WORKFLOW.md) § `commits`, zheref/hatsu#66). **Cloud agents are different**: Grok Build's own docs say they commit as `Cursor Agent <cursoragent@cursor.com>` and add the person who started them as `Co-authored-by` on each commit, and document no switch for it (§ 9, fetched 2026-10-25 and re-read 2026-10-31; [`docs/AGENT-ATTRIBUTION.md`](../AGENT-ATTRIBUTION.md)), so a cloud-agent effort stops at G5 before its first push (zheref/hatsu#470). Where the repository's nen-written `commit-msg` hook refuses the key, no commit is written at all and that refusal is the stop; no nen verb strips the key at the pin (zheref/nen#594); `kokusen` § 5 reads the written tip back and `aka` § 7 every outgoing commit before the push and stop on an attribution key (a key ending `-by`/`-with`, or listed in `forbiddenTrailers`; `Closes` is ordinary) outside `allowedAttributionTrailers` |
| update and activation | `hatsu:bakuryuha`: the updater fast-forwards `$HATSU_PLUGIN_ROOT`, the `.cursor/skills/` links already follow it, and the new `ten` repairs links and places any new name; the running chat keeps the skill list it started with, a new chat gets the updated set (forum-sourced), and a restart or **Developer: Reload Window** is the documented form; hooks reload on save (§ 9) |
| minimum build | `cursor-agent 2026.01.*`: the CLI changelog dates skills, rules and commands in the CLI to January 2026, and `2025.09.18-39624ef` saw no skills at all (evidence § 8 F2). The changelog groups by month, so the floor is a month; compare the date part of `cursor-agent -v` |

**Symlinks are honest here.** On `2026.09.08-6caf4ff` a symlink inside the workspace, one pointing
outside it, and a copy are all discovered, and a skill through a symlink into this checkout is listed
under its bare `name` with no plugin namespacing: Codex's F1 does not reproduce on Grok Build (evidence
§ 8, § 1.4 P3 to P5). The warm-up prints `cursor-agent -v` beside the install count and refuses to claim
the surface below the minimum.

**There is no sandbox to widen.** `-f/--force` allows commands unless denied, and a headless run
fetched, cut a branch, rebased and first-published inside a linked worktree with no permission failure
(evidence § 8). The working root is the shell's own `cd`; `--workspace` and `--add-dir` exist from
`2026.09.08` and the `cd` form works on both.

### Grok Build Cloud agents

Grok Build-hosted Cloud Agents (formerly Background Agents) boot from a Build rather than from the local
IDE host. Grok Build runs `.cursor/environment.json`'s `install` while making that Build and preserves its
disk state, but not an exported `PATH`; the setup guide says, *"Builds preserve disk state only"*.
The Grok Build adapter therefore installs the contract pin into
`${XDG_CACHE_HOME:-$HOME/.cache}/nen/zheref_nen/<ref>/nen-linux-x64`, links the verified binary at
`$HOME/.local/bin/nen`, and binds it per agent command with `PATH="$HOME/.local/bin:$PATH"`. The
copyable current-pin form and the `AGENTS.md` instruction are in
[`docs/using/cursor.md`](../using/cursor.md#grok-build-cloud-agents). An export performed by `install` is
not proof that the agent can resolve `nen`.

The Build step uses exactly the two-step flow in `nen/contract.json`: fetch
`bootstrap/nen.sh` from the pinned ref to a file, run that file, accept only its exit-0 executable
path after it has fetched `SHA256SUMS` and the Linux release asset, then link that path. Restricted
egress must admit `raw.githubusercontent.com` for the script and GitHub's release/API path for both
`SHA256SUMS` and `nen-linux-x64`: `github.com`, `api.github.com` when `gh` is present, and the release
asset redirect host `release-assets.githubusercontent.com`. Grok Build documents network allowlists at
the user, environment and team levels; this is ordinary HTTPS egress, not git-egress-proxy traffic.

Cloud agents read repository `AGENTS.md`, so that file carries the per-command PATH binding and the
instruction to run the warm-up first. The generated `hatsu.mdc` requires the warm-up's one-line
probe/bootstrap result — including `not run` — to be quoted in every PR body. If either the Build
bootstrap or the session warm-up bootstrap fails, no Nen-owned operation is replaced with raw git,
`gh`, or a remembered shell equivalent. The run halts and reports the bootstrap failure.

Configuration precedence is material: Grok Build checks a personal saved environment, then a team saved
environment, then the committed `.cursor/environment.json` for a single-repository run. A saved
environment reads the file only when its Environment JSON location points at it; otherwise the
committed bootstrap can be bypassed. Self-Hosted Machines do not read `.cursor/environment.json`.

## 2. Skills

| | |
|---|---|
| file | `.cursor/skills/<name>/SKILL.md` |
| frontmatter documented | `name` (lowercase letters, numbers and hyphens; must match the folder), `description`, `paths`, `disable-model-invocation`, `icon`, `color`, `metadata` |
| frontmatter kept by the mirror | the same set, minus keys the source does not carry |
| name listed as | bare `name`, in one flat space shared with `~/.cursor/skills-cursor/` built-ins and every Claude Code plugin on the host |
| description budget | not documented; a session self-reported thirty characters surviving (evidence § 8 F13) |

**The name space is flat, global and shared, and a collision silently wins.** One listing carried the
mirrored skills plus Grok Build's own `autopilot`, `create-hook`, `loop`, `review-bugbot` plus this host's
Claude Code plugin skills, `build` and `drive` among them (evidence § 8 F4). The shadowing itself is
inferred, not proven: two probes could not tell two rival `build` entries apart because the surviving
descriptions are too short. The warm-up lists every name already standing under `.cursor/skills/`
before it installs anything and says that a host-level collision it cannot see may still win. Hatsu
claims forty-nine ordinary words at once, `build`, `file`, `en`, `ao`, `ren`, `breath` among them.

**Do not shorten a description to fit thirty characters.** Asked for the length of `build`'s
description, a session answered "30 characters long"; the description dies inside its first clause, and
the number is a self-report on a host with ~70 skills visible, not a constant. There is no length that
survives here, the other surfaces keep the tail, and on Grok Build the skill `name` does almost all of the
routing work, which is the argument for keeping names distinctive.

## 3. Personas and model config

| | |
|---|---|
| file | `.cursor/agents/<persona>.md`, YAML frontmatter then the body |
| frontmatter documented | `name`, `description`, `model`, `readonly`, `is_background` |
| model values | `inherit` or a specific model ID; `inherit` uses the parent's model and is the default |
| what the generator writes | `model: inherit` on every persona, from the matrix row: Grok Build uses only native models, and the id a tier resolves to is a live fact the file must not carry |
| tier aliases (`nen/workflow.json` → `models.cursor`) | frontier `grok`, deep `grok`, fast `composer`, economy `composer`; provider models are reserved for Bugbot |

`--model grok` does not exist: `cursor-agent` refuses an alias and lists the catalogue. The id is read
from `cursor-agent models` (`cursor-grok-4.6-high` on 2026-09-10, evidence § 8 F1; `grok-4.7-high` on
2026-10-05, the newest, listed as `grok-4.7-{low,medium,high,xhigh}[-fast]` with no `cursor-` prefix — a
resolve that matches only `cursor-grok-*` picks 4.6 and is wrong). Grok Build's own model sheet lists Grok 4.7,
4.6 and 4.5 as Grok Build-pool models at $2 / $6 per million tokens beside Composer 2.5 at $0.5 / $2.5
(https://cursor.com/docs/models, 2026-10-05); the registry's `EDITOR_FRONTIER` alias is this surface's `deep`
tier (`contracts/direct.registry.json`). Hanten's isolated
reviewer is a `.cursor/agents/` subagent in a worktree at `<core>/.nen/worktrees/cursor/hanten-<persona>` (§ 1).

**Grok coding route.** Grok Build is the actionable Hatsu surface for Grok-based coding.
The [2026 acquisition announcement](https://cursor.com/blog/joining-spacex) describes their shared
model work. xAI separately documents [Grok Build headless scripting](https://docs.x.ai/build/cli/headless-scripting)
for automated jobs using `grok -p` and `--no-auto-update`. That CLI is a CI option for a job with
declared credentials and checks, not a fifth Hatsu surface; see the
[maintainer ruling](../ROSTER.md#rulings-of-2026-10-17--cursor-carries-grok-coding-grok-build-is-a-ci-option).

## Authoring checkout adapter

All lead and delegated authoring, parity and PR efforts select and re-verify their checkout
under WORKFLOW § *Where worktrees live*, new or resumed. Only explicit core authorization in the
ORIGINAL effort prompt waives isolation. Reuse this effort's verified worktree; otherwise select
the IDE's native **Worktree** mode or use Hatsu's named `git worktree add` fallback at
`<core>/.nen/worktrees/cursor/<name>`, then bind its absolute directory for every cwd, edit and
`--repo`. A new branch in the existing core workspace does not satisfy the rule.
Each delegated author receives an independent target checkout and its absolute scope; a subagent
definition alone establishes no isolation. A Grok Build subagent is the native capability kazaana § 3
raises a builder with, attended or `--idle`: that no Nen verb raises a delegate never makes it unavailable; an effort parks only on one of rule 3's observed facts, its evidence named ([WORKFLOW](../WORKFLOW.md) § *Idle batches* rule 3). Report unavailable creation or write access with the
actual path and command; never change permissions, invoke a swap or fall back to core.
Native root/setup facts are § 1's cited worktree guide, not a Hatsu location setting.
Evidence fetched 2026-10-03: "Start a task with `/worktree`" in a "separate checkout"
([official worktree guide](https://cursor.com/docs/configuration/worktrees)); use that IDE
entry when exposed, otherwise the manual fallback above.

## 4. Hooks

| | |
|---|---|
| file | `<project>/.cursor/hooks.json`; shape `{ "version": 1, "hooks": { "<event>": [{ "command": "..." }] } }` |
| events | `sessionStart`, `sessionEnd`, `preToolUse`, `postToolUse`, `postToolUseFailure`, `subagentStart`, `subagentStop`, `beforeShellExecution`, `afterShellExecution`, `beforeMCPExecution`, `afterMCPExecution`, `beforeReadFile`, `afterFileEdit`, `beforeSubmitPrompt`, `preCompact`, `stop`, `afterAgentResponse`, `afterAgentThought`, `beforeTabFileRead`, `afterTabFileEdit`, `workspaceOpen` |
| decision shape | `{"permission": "allow" \| "deny" \| "ask", "user_message", "agent_message"}`; any deny wins over ask, ask wins over allow, regardless of source; exit code 2 blocks |
| what Hatsu installs | `sessionStart` → `surface_bootstrap.sh --surface cursor --target . --install-all` when `HATSU_PLUGIN_ROOT` is set; `stop` → `hooks/stop-bell.sh`; `beforeShellExecution` → `hooks/guard-base-branch.sh` (deny on the base branch) |

The trunk guard hooks `beforeShellExecution` rather than `preToolUse` because that is the event the page
names for controlling shell commands. The bell rings through `stop`; `jutaisho`'s in-session fallback
runs only where `.cursor/hooks.json` was not placed.

## 5. Permissions

| | |
|---|---|
| file | `<project>/.cursor/cli.json`; `~/.cursor/cli-config.json` globally |
| syntax | `{ "permissions": { "allow": [ "Shell(ls)", "Shell(git)", "Read(src/**/*.ts)", … ], "deny": [ … ] } }` |
| scope | exe-and-argument patterns plus `Read`/`Write` globs; no root syntax. The scope is that the file lives in this checkout's `.cursor/` |
| what the pack renders | every contract row as `Shell(<exe> <args>)`, plus `Read(./**)` and `Write(./**)`; a bare `Shell(git)` that would admit a force-push is never written |

## 6. Rules

| | |
|---|---|
| file | `.cursor/rules/<name>.mdc`; the `.mdc` extension is required |
| frontmatter | `description`, `globs`, `alwaysApply` |
| size | keep a rule under 500 lines |
| what the generator writes | `.cursor/rules/hatsu.mdc`, `alwaysApply: true`: the surface's identity block (the spelling, the tier aliases, where the skills and personas are, the gates that stay the maintainer's) |

## 7. The option picker

The ask question tool, invoked by instructing the agent to "use the ask question tool"; over ACP it is
`cursor/ask_question`, a blocking method the agent waits on. It takes options and `allow_multiple` for
several tickable answers. The tool is never named `AskQuestion` on any official page; Hatsu's prose
says "the ask question tool".

**The shape and the hand-over (rulings of 2026-10-17, zheref/hatsu#294 and zheref/hatsu#295):** the picker carries the
question alone, the rest of the stop in the chat message (`jutaisho` § 4 states the shape). No Run button on
a code fence is known here (*Known gaps*), so a command the maintainer must run is one complete `bash` block
per command and the message says *paste into a terminal*.

## 8. Generation

```sh
nen surface mirror generate --surface cursor \
  --source claude/skills --agents claude/agents --out surfaces/cursor \
  --invocation-prefix hatsu: --models nen/workflow.json \
  --permissions contracts/permissions.json --hooks hooks/hooks.json \
  --rules claude/rules/hatsu.md --source-surface claude \
  --hooks-root <root expression> --manifest .claude-plugin/plugin.json
```

| emits | from |
|---|---|
| `surfaces/cursor/<name>/SKILL.md`, 49 files (forty-eight plus `ten`), frontmatter reduced to the documented keys, `hatsu:<name>` respelled `/<name>` | `claude/skills/**` |
| `surfaces/cursor/agents/<persona>.md`, 13 files (twelve personas plus the preamble include), `model: inherit` | `claude/agents/**`, `nen/workflow.json` |
| `surfaces/cursor/.cursor/rules/hatsu.mdc` | the surface row and the matrix |
| `surfaces/cursor/.cursor/cli.json` | `contracts/permissions.json` |
| `surfaces/cursor/.cursor/hooks.json`: `sessionStart`, `beforeShellExecution`, `stop` | `hooks/hooks.json` |

Marker, first markdown line after the frontmatter fence, line 1 in a file without one:

```text
<!-- GENERATED by nen surface mirror (surface: cursor) -- do not edit; edit the source and regenerate -->
```

The check against a mirror copy — `.cursor/skills/<name>` are symlinks into `surfaces/cursor/`, so this
is the in-tree check `scripts/surface_mirror_check.sh` runs first; the warm-up then repairs the links
through `surface_bootstrap.sh --install-all` (ten § 5):

```sh
bash scripts/surface_mirror_check.sh "$HATSU_PLUGIN_ROOT"   # source vs surfaces/cursor, which the workspace links point into
```

## 9. Dated checklist

| fact | value | quoted line | source | fetched |
|---|---|---|---|---|
| hooks file | `<project>/.cursor/hooks.json` | "create it at the project level (<project>/.cursor/hooks.json) or in your home directory" | https://cursor.com/docs/agent/hooks | 2026-09-20 |
| hooks shape | `version: 1`, `hooks: { event: [ { command } ] }` | "`{ \"version\": 1, \"hooks\": { \"afterFileEdit\": [{ \"command\": \"./hooks/format.sh\" }] }}`" | https://cursor.com/docs/agent/hooks | 2026-09-20 |
| shell events | before and after | "beforeShellExecution / afterShellExecution - Control shell commands" | https://cursor.com/docs/agent/hooks | 2026-09-20 |
| commit attribution off-switch (forum answer, not official docs) | Settings → Git & Pull Requests; `attribution.attributeCommitsToAgent` | "In Cursor Settings > Git & Pull Requests > turn off Commit Attribution and PR Attribution if needed. If you're working via CLI, set attribution.attributeCommitsToAgent to false in ~/.cursor/cli-config.json" | https://forum.cursor.com/t/disable-auto-co-authored-by-cursor-on-agent-commits-or-make-it-opt-in/168258/8 (2026-08-21) | 2026-09-28 |
| cloud agent commit author | `Cursor Agent <cursoragent@cursor.com>` | "On GitHub, Cloud Agents author and commit as `Cursor Agent <cursoragent@cursor.com>`, not as the person who started the agent." | https://cursor.com/docs/cloud-agent/security-network | 2026-10-25, re-read 2026-10-31 |
| cloud agent co-author trailer | every commit; none for service accounts; no switch documented | "When Cursor can look up the person who started the agent, it adds them to each commit as a `Co-authored-by` trailer. Agents started by service accounts, such as automations, don't get that trailer." | https://cursor.com/docs/cloud-agent/security-network | 2026-10-25, re-read 2026-10-31 |
| documented attribution switch | the `Made with Cursor` trailer, IDE and CLI | "When Agent creates commits or pull requests, Cursor can add a `Made with Cursor` trailer automatically." · "Toggle it in **Cursor Settings** > **Agent** > **Attribution**." | https://cursor.com/help/integrations/git | 2026-10-25 |
| attribution setting from 3.11 | Git & PRs > Attribution | "Starting in Cursor 3.11, this setting moves to **Cursor Settings** > **Git & PRs** > **Attribution**." | https://cursor.com/help/integrations/git | 2026-10-25 |
| CLI attribution key | `attribution.attributeCommitsToAgent` | "Add "Made with Cursor" trailer to Agent commits (default: `true`)" | https://cursor.com/docs/cli/reference/configuration | 2026-10-25 |
| decision precedence | deny > ask > allow | "any deny wins over ask, and ask wins over allow, regardless of source" | https://cursor.com/docs/agent/hooks | 2026-09-20 |
| permissions file | `.cursor/cli.json` | "Permissions are set in ~/.cursor/cli-config.json (global) or <project>/.cursor/cli.json" | https://cursor.com/docs/cli/reference/permissions | 2026-09-20 |
| permissions syntax | `Shell(...)`, `Read(...)` | "`{ \"permissions\": { \"allow\": [ \"Shell(ls)\", \"Shell(git)\", \"Read(src/**/*.ts)\", …`" | https://cursor.com/docs/cli/reference/permissions | 2026-09-20 |
| rules extension | `.mdc` | "Project rules must use the .mdc extension." | https://cursor.com/docs/context/rules | 2026-09-20 |
| rules frontmatter | three keys | "description, globs, and alwaysApply" | https://cursor.com/docs/context/rules | 2026-09-20 |
| rules size | 500 lines | "Keep rules under 500 lines" | https://cursor.com/docs/context/rules | 2026-09-20 |
| subagent file | `.cursor/agents/<name>.md` | "Create a subagent file at .cursor/agents/verifier.md with YAML frontmatter" | https://cursor.com/docs/agent/subagents | 2026-09-20 |
| subagent model | inherit or id | "Model to use: inherit or a specific model ID." | https://cursor.com/docs/agent/subagents | 2026-09-20 |
| inherit default | yes | "inherit \| Uses the same model as the parent agent. This is the default." | https://cursor.com/docs/agent/subagents | 2026-09-20 |
| skills path | `.cursor/skills/` or `.agents/skills/` | "A .cursor/skills/ (or .agents/skills/) folder anywhere inside your repository is picked up" | https://cursor.com/docs/context/skills | 2026-09-20 |
| skill name rule | lowercase, matches folder | "Lowercase letters, numbers, and hyphens only. Must match the parent folder name." | https://cursor.com/docs/context/skills | 2026-09-20 |
| option picker | the ask question tool | "instructing them to \"use the ask question tool.\"" | https://cursor.com/changelog/2-4 | 2026-09-20 |
| option picker over ACP | `cursor/ask_question`, blocking | "Blocking methods (cursor/ask_question, cursor/create_plan): The agent waits for a response" | https://cursor.com/docs/cli/acp | 2026-09-20 |
| skills in the CLI | January 2026 | "Skills, rules, and commands in the CLI" (January 2026 entry) | https://cursor.com/docs/cli/changelog | 2026-09-20 |
| when skills are discovered | at start | "When Cursor starts, it automatically discovers skills from skill directories and makes them available to Agent." | https://cursor.com/docs/context/skills | 2026-09-29 |
| the documented reload | restart, or Reload Window | "Restart Cursor, or run **Developer: Reload Window**." (the local-plugin steps) | https://cursor.com/docs/plugins | 2026-09-29 |
| hooks after an edit | reloaded on save | "Cursor watches hooks config files and reloads them automatically." | https://cursor.com/docs/agent/hooks | 2026-09-29 |
| a chat's skill list | fixed per chat, forum-sourced (staff) | "So an existing chat will keep seeing the old set of skills, while a new chat will get the updated set." | https://forum.cursor.com/t/165124 | 2026-09-29 |
| Cloud Build persistence | disk only; exported variables do not reach the agent | "Builds preserve disk state only." | https://cursor.com/docs/cloud-agent/setup | 2026-10-25 |
| Cloud config precedence | personal, then team, then committed file | "Cursor resolves environment configuration by repository or repo group, using the first match" | https://cursor.com/docs/cloud-agent/setup | 2026-10-25 |
| Cloud session instructions | repository `AGENTS.md` | "Cloud agents read AGENTS.md files." | https://cursor.com/docs/cloud-agent/setup | 2026-10-25 |
| Cloud restricted egress | environment-scoped mode and allowlist | "Saved environments can have their own network access mode and allowlist." | https://cursor.com/docs/cloud-agent/security-network | 2026-10-25, re-read 2026-10-31 |

## 10. Known gaps (not documented)

- **A Run button on a code fence** (§ 7, WORKFLOW § 4's hand-over rule): none observed and no official page fetched (2026-10-17); the fence is treated as the copy source until a fetched line says otherwise.

- Any description truncation limit; the thirty-character figure is a model self-report.
- The tool is never named `AskQuestion`; only "the ask question tool" and `cursor/ask_question`.
- Whether `stop` fires at the end of a `-p` run; a `-p` process was once observed staying alive after
  its answer (evidence § 8), so give a headless run a timeout.
- The `--resume` path in anger: no G5 fired in the recorded run.
- The cloud-agent `Co-authored-by` off-switch: none in Grok Build's docs on 2026-10-25 (§ 9); the Enterprise admin toggle names neither cloud agents nor that trailer, so it is not claimed to reach them.
- The IDE/CLI commit-attribution off-switch for `Co-authored-by`: forum-sourced only; a forum report (https://forum.cursor.com/t/local-executor-ignores-cli-config-attribution-opt-out-forcing-co-authored-by-trailer/167722) says the SDK local executor ignores `attributeCommitsToAgent: false`, and a second trailer `Made-with: Cursor` is reported (https://forum.cursor.com/t/allow-disabling-made-with-cursor-commit-trailer/154494) — the `kokusen`/`aka` read-back stops on any key outside `allowedAttributionTrailers` for that reason; whether the injection reaches a nen verb's child `git commit` is unobserved (zheref/hatsu#66).
- Whether a running chat reads a linked skill's changed body when it is invoked again; the pages document discovery at start only, and `hatsu:bakuryuha` § 5 reads the body from disk rather than assume it.
- Whether `.cursor/skills/` linked into a checkout outranks the Claude plugin cache Grok Build also discovers (zheref/hatsu#67's first criterion): unverified — no Grok Build on the authoring host.

## 11. How this guide evolves

`hatsu:great-hiker` re-fetches the fourteen URLs above, diffs every quoted line, and files one Netero-shaped
issue for this surface when one moved, naming the row, the generator rule (`src/surface/rules.ts` in
nen), the pack renderer and the warm-up section. The description-budget gap is the one to close first:
a measurement against a varying skill count on a host with no other plugins.
