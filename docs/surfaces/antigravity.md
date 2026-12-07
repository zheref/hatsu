# Antigravity

Antigravity reads Hatsu either as a global plugin or from `.agents/` inside the repository. From v0.43.0
its mirror comes from the same generator as the other two; the second generator
(`scripts/antigravity_mirror_sync.sh`, with its own marker, its own tier remap and an unanchored
`gsub(/hatsu:/, "/")`) is retired. **Corrections, 2026-09-20:** the workspace paths are `.agents/…`
(`.agent/…` is back-compatibility only); the global plugin path is `~/.gemini/config/plugins/<name>`;
a rules file is limited to 12,000 characters, so the personas cannot ride in one rules document;
workflows are deprecated and retire on 2026-11-01, so nothing here emits a workflow.

## 1. Identity and paths

| | |
|---|---|
| how Hatsu arrives | **the global plugin, first-party and in place**: `~/.gemini/config/plugins/hatsu` is a link to `<checkout>/surfaces/antigravity`, the generated plugin (`scripts/hatsu_surface_link.sh --surface antigravity`); the IDE reads it, and `agy` 1.0.6 installs into the same directory (evidence § 10 F8). `agy plugin install` **copies**, so it is never run over the link. Legacy form: `scripts/surface_bootstrap.sh --surface antigravity --target . --bootstrap`, then `/ten` placing `.agents/` copies |
| plugin layout | `plugin.json` (required), `hooks.json`, `mcp_config.json`, `skills/`, `agents/`, `rules/`; the mirror follows it: `skills/<name>/SKILL.md` plus `agents/`, `rules/hatsu.md`, `hooks.json`, `plugin.json` |
| skills read from | plugin `skills/<name>/SKILL.md` as the plugins page lays it out; workspace `<repo>/.agents/skills/<name>/SKILL.md`; global `~/.gemini/config/skills/` (IDE) or `~/.gemini/antigravity-cli/skills/` (CLI). The mirror is `surfaces/antigravity/skills/<name>/SKILL.md`, the documented layout, and the warm-up copies each `skills/<name>/` into `.agents/skills/` |
| personas read from | plugin `agents/<persona>.md`; workspace `<repo>/.agents/agents/<name>.md` or `.agents/agents/<name>/agent.md`; global `~/.gemini/config/agents/` |
| rules read from | plugin `rules/`; workspace `<repo>/.agents/rules/`; each file at most 12,000 characters |
| hooks read from | plugin `hooks.json`; workspace `<repo>/.agents/hooks.json`; global `~/.gemini/config/hooks.json` |
| invocation spelling | `/<name>` |
| worktrees | the IDE's own: "New worktree mode: The agent operates in an isolated Git worktree." (https://antigravity.google/docs/getting-started, 2026-09-30); the location is undocumented, and `invoke_subagent` `Workspace: "branch"` is accepted where the IDE puts it. **Hatsu-made** (the lead's direct work, § 11.1): `git worktree add .nen/worktrees/antigravity/<name> -b <branch>` from the core checkout, removed when the effort lands — `docs/WORKFLOW.md` § *Where worktrees live* |
| headless command | Select the configured Google lead explicitly: `agy --model gemini-4-carbon --effort high --print "<prompt>"` (frontier), `agy --model gemini-pro-orchestrator-neon --print "<prompt>"` (deep; it takes no `--effort`), `agy --model gemini-4-hydrogen --print "<prompt>"` (fast). Verified on this machine with `--print /model` on agy 1.5.14, 2026-11-21: each exits 0, as `gemini-4-carbon-high`, `gemini-pro-orchestrator-neon` and `gemini-4-hydrogen-medium`. `pro` and `flash` are persona tier keys, not CLI selections: the bare `flash` exits 1 (unrecognized model), as `pro` did on 1.4.2. [Headless reference](https://antigravity.google/docs/cli/headless/) documents `agy models` and explicit model slugs; re-read 2026-11-21 |
| pointing at a local checkout | the global link names the checkout's `surfaces/antigravity`; a commit there is served from the next conversation, no copy to refresh |
| update and activation | `hatsu:bakuryuha`: § 3 makes the link where `.agents/` copies stood, § 4 fast-forwards the checkout the link names, and `agy plugin validate` reads the plugin back; a new conversation lists the updated skills, and the CLI's `/skills reload` (from v1.2.4, typed) reloads them in the running one (§ 9); the IDE documents no reload, so personas, rules and hooks there are claimed on restart only |
| back-compatibility | `.agent/rules` and `.agent/skills` are still read; Hatsu writes only `.agents/` |
| artifacts written to | `<appDataDir>/brain/<conversation-id>/` (supplied in agent context), tool `write_to_file` with `TargetFile`, `Overwrite` (true to overwrite an existing file; the tool errors on an existing `TargetFile` without it; third-party, unverified on any `agy` here (last read on a host: 1.0.6), § 9) and `ArtifactMetadata` (`Summary`, `UserFacing`, `RequestFeedback`); markdown (`.md`) format with GFM tables, alerts (`> [!NOTE]`), and Mermaid. **A report's body is a template's fill** — *Reports* below |
| transcripts log | `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (and `transcript_full.jsonl`) |
| generative UI | `<agent-embed src="file:///<artifact_path>/widget.html"></agent-embed>` inline in conversation, or standalone in side pane |

In workspace mode the warm-up places `.agents/skills/`, `.agents/agents/`, `.agents/rules/hatsu.md`,
`.agents/hooks.json` and `.agents/hooks/`, all excluded through `info/exclude`. In global plugin mode
nothing is written into a target repository; the plugin's own `hooks.json` resolves its scripts through
`${GEMINI_CONFIG_DIR:-$HOME/.gemini}/config/plugins/hatsu/hooks/`.

Antigravity supports native **Artifacts**: structured deliverables (such as Implementation Plans,
walkthroughs, diagrams, and turn reports) that communicate progress and thinking asynchronously.
Artifacts reside in the session conversation store `<appDataDir>/brain/<conversation-id>/` and are
registered via the `write_to_file` tool by supplying the `ArtifactMetadata` object
(`{ Summary: string, UserFacing: boolean, RequestFeedback: boolean }`). `ArtifactMetadata` is reserved
for managed artifacts and is never passed when writing regular project source files to the workspace.
Native artifacts are authored in GitHub Flavored Markdown (`.md`) with GFM tables, alert callouts
(`> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, etc.), and Mermaid diagrams (````mermaid ... ````).
Interactive HTML widgets (Generative UI) can also be created as `.html` artifacts and embedded inline
into chat via `<agent-embed src="file:///<artifact_path>/widget.html"></agent-embed>`. Conversation
transcripts are captured per step in `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`.

**Reports — the render path and its provenance** (zheref/hatsu#215). A report artifact is never composed
on this surface: its body is `nen report render`'s fill of
[`templates/spiritual-message.md`](../../templates/spiritual-message.md) (`turn`, `turn-fast`, `landing`) or
[`templates/rikugan.md`](../../templates/rikugan.md) (`final`, `register`), from the same data document and the
same `reports.sections.<variant>.blocks` as the HTML templates on Claude Code and Codex. The rule is
[`PROCESS.md`](../PROCESS.md) § *The Markdown report*; on this surface its three steps are:

1. `nen report render --variant <v> --template "$hatsu_root/templates/<spiritual-message|rikugan>.md" --data
   <the document> --graph <file> --out <reports.dir>/current.md --repo <path>`, with an empty graph document
   where the scope has no shape.
2. `write_to_file` with `TargetFile` `<appDataDir>/brain/<conversation-id>/<report-name>.md`, `Overwrite: true`
   once it exists, the `ArtifactMetadata` PROCESS § *Publishing a report* states, and the content of
   `<reports.dir>/current.md` verbatim.
3. `cmp <reports.dir>/current.md <TargetFile>`. A difference is written once more; a second difference puts
   `artifact differs from render` in the chat line and the turn yields unpublished.

Provenance of each step:

- **The render goes through the repository, not straight to the brain directory**, because `--out` "Must
  resolve INSIDE --repo (symlinks resolved); anywhere else is refused at exit 2" (`nen report render --help`,
  nen `0.21.0`, read 2026-10-13). A render to stdout or to a named outside path would retire the copy; nen
  has neither today.
- **The Markdown is GFM that shows escaped values correctly**: the renderer escapes `&`, `<`, `>`, `"` and
  `'`; GitHub's renderer (`gh api markdown -f mode=gfm`, 2026-10-13) shows those entities decoded in text,
  table cells and `<pre>`, and renders the alerts, `<details>` and the tables of
  `templates/report-examples/`. Markdown stays live in every value outside `<pre>` and a fence, `<code>`
  included, so commands render in `<pre>`; render-time Markdown escaping is owed to nen (PROCESS
  § *Residue and owned dependencies*). It drops the `id` attribute; jutaisho's `g5-blocker` check reads the
  rendered file, never a viewer's rendering of it.
- **Held by** the `report-markdown-guard` lane, which renders every variant from its sample document in both
  formats and compares each to its checked example.
- **What predates it**: HA-PR-#189 (zheref/hatsu#145) fixed where the artifact goes and that it is
  overwritten once per conversation; until zheref/hatsu#215 its body was hand-authored from a description, and its
  structure drifted from turn to turn.

## 2. Skills

| | |
|---|---|
| file | `skills/<name>/SKILL.md` (plugin) or `.agents/skills/<name>/SKILL.md` (workspace) |
| frontmatter documented | `name` (optional), `description` (required): the triggering criteria |
| frontmatter kept by the mirror | `name`, `description` |
| name listed as | `/<name>` |
| size limit | none documented for a skill; 12,000 characters applies to rules files only |

## 3. Personas and model config

| | |
|---|---|
| file | `agents/<persona>.md` (plugin) or `.agents/agents/<name>.md` (workspace) |
| frontmatter documented | `name`, `description` (required); `tools[]`, `mainAgent`, `subagent`, `model`, `commandExecutionPolicy`, `mcpServers`, `skills`, `plugins` |
| model values | "inherit", "flash", or "pro" (https://antigravity.google/docs/subagents, re-read 2026-11-21: "Model tier used when invoked (`inherit`, `flash`, or `pro`)"); the page names no model id or slug for a persona, and says nothing of what `pro` or `flash` resolve to |
| command policy | `commandExecutionPolicy`: `off`, `auto`, `eager`, `sandbox` (default `sandbox`) |
| tier aliases (`nen/workflow.json` → `models.antigravity`) | Hatsu frontier `gemini-4-carbon` (lead only, at most `high`), deep `gemini-pro-orchestrator-neon` (Orchestrator (Neon); effort not adjustable), fast `gemini-4-hydrogen`, economy `flash`, by the rulings of 2026-11-21 ([ROSTER](../ROSTER.md) HR-409 to HR-421). Each CLI value was verified with `--print /model` on agy 1.5.14. The documented persona key admits only `inherit`, `flash` and `pro`; that is a host constraint, not Gemini 3.1 Pro in the matrix (HR-414). Consumers adopting the map must update their own `models.antigravity` after checking their own served availability; Carbon is offered on Ultra and Enterprise only |
| what the generator writes | `model` from the persona's own Claude alias read back to its tier (`--source-surface claude`) and mapped to this row's alias (`opus` → `gemini-pro-orchestrator-neon`, `sonnet` → `gemini-4-hydrogen`, `haiku` → `flash`); an alias outside `inherit`, `flash`, `pro` is emitted and named under `undocumentedAliases`, which is what the deep and fast personas now carry ([HR-421](../ROSTER.md#hr-421)); on agy 1.5.23 the loader skips those 15 personas, `Invalid model tier`, 3 of 18 agents loading (`agy plugin validate`, 2026-12-06, [HR-423](../ROSTER.md#hr-423)), until zheref/nen#741 gives personas a key apart from the tier map; `commandExecutionPolicy` left at the default, because a persona-wide `auto` would approve arbitrary commands rather than the declared set; `tools[]` translated name by name from nen 0.28 (Read → `view_file`, Bash → `run_command`; a Claude tool with no name both Antigravity pages give is dropped, zheref/nen#505 OQ-1), where the pre-0.28 comma string (`tools: Read, Grep, …`) made agy 1.4.3 skip every persona at load and the list form loads all 17 (measured on the 0.143.0 and 0.144.0 mirrors, 2026-10-25, HA-PR-#462) |

The three typable Google rows are Carbon, Orchestrator (Neon) and Hydrogen
([ROSTER](../ROSTER.md), the rulings of 2026-11-21). Gemini 3.1 Pro and the typable `pro` are retired,
and Argon is no longer routed: agy 1.5.14 still lists `gemini-4-argon-{low,medium,high}` and
`gemini-pro-orchestrator-argon`, which are inventory only, never typed or recommended. Carbon's availability
substitute is Gemini 4 Neon. For focused coding (implementation, bug-fix, refactor, scoped tests),
standalone `gemini-4-neon-high` is the documented mode, one model at every step. The maintainer
selects it on the lead; it is never a `models` value. `gemini-pro-orchestrator` is Orchestrator (Carbon), a
manual Ultra/Enterprise mode, never a pick. The Orchestrator (Neon) refuses `--effort` (agy 1.5.14,
2026-11-21: `--effort is not supported for model "gemini-pro-orchestrator-neon"`), so Extra High is
not settable on it. Keep the provider choice explicit instead of inheriting a partner-model default.

In-session delegation is
`invoke_subagent` — the native capability kazaana § 3 raises a builder with, attended or `--idle`: that no Nen verb raises a delegate never makes it unavailable; an effort parks only on one of rule 3's observed facts, its evidence named ([WORKFLOW](../WORKFLOW.md) § *Idle batches* rule 3). It is called with `Workspace` `branch` (isolated worktree — mandatory for all autonomous feature authoring, parity implementations, and Hanten reviewers), `inherit` (read-only long watch e.g. `en · illumi`, or in-context reporting e.g. Third-Hand's Netero), or `share`. All Hatsu-specific development efforts on Antigravity run in separate worktrees (`Workspace: "branch"`) unless explicitly instructed otherwise by the maintainer; the core checkout is reserved for the primary IDE, `ren`-deferred core launches, and explicit `/amaterasu` core launches (`amaterasu` § 3b runs explicit maintainer previews directly in the selected worktree with 0 swaps).


## 4. Hooks

| | |
|---|---|
| file | `hooks.json` (plugin); `<repo>/.agents/hooks.json` (workspace); `~/.gemini/config/hooks.json` (global) |
| format | a mapping of **named hook definitions**, each name to an object keyed by event, the native shape Google's [hooks page](https://antigravity.google/docs/hooks?tab=cli) documents (*"The `hooks.json` file maps hook names to their event configurations"*, fetched 2026-11-09). nen generates it from `v0.29.0` (zheref/nen#543): Hatsu's one definition is the generator's ownership marker, its three events beneath it |
| events | `SessionStart`, `PreToolUse`, `PostToolUse`, `PreInvocation`, `PostInvocation`, `Stop`; `PreToolUse` and `PostToolUse` take a `matcher`, the other four a list of handlers directly under the event key |
| session start | `SessionStart`, documented to fire *"once when a new conversation session starts, before the first model invocation"* (fetched 2026-11-09). **Unverified on a host:** `agy` 1.4.7 accepts the file (below) and no live session here has been observed firing it |
| validation | `agy plugin validate surfaces/antigravity` at nen `v0.30.0`'s mirror: *"✔ Validation passed with 21 warnings"* (`agy` 1.4.7, 2026-11-09; 21 warnings: 20 skill-size lines and one unknown-field line for the mirror stamp `$generated`). The `v0.28.0` shape, a `hooks` wrapper beside a string-valued marker, fails the same validator and the loader skips the whole file (zheref/nen#543, `agy` 1.4.3, 2026-10-25) |
| decision shape | top-level `decision`: `allow`, `deny`, `ask`, `force_ask`, `deny_unless_prior_grant`, with `reason` and `permissionOverrides[]`; `ask` respects "Always Allow" |
| what Hatsu installs | `SessionStart` → `hooks/session-start.sh` (the nen binding, then, on an adopted workspace with `HATSU_PLUGIN_ROOT` set and a marker under `.agents/`, `surface_bootstrap.sh --surface antigravity --target . --install-all`); `PreToolUse` on `run_command` → `hooks/guard-base-branch.sh` (`deny` on the base branch); `Stop` → `hooks/stop-bell.sh` |

The hook commands resolve their scripts through one expression, the `--hooks-root` the generator was
given: `${HATSU_PLUGIN_ROOT:-${GEMINI_CONFIG_DIR:-$HOME/.gemini}/config/plugins/hatsu}/hooks/`, so an
explicit `HATSU_PLUGIN_ROOT` wins and the global plugin path is the fallback. That is the TRACKED
mirror and the global-plugin install. A WORKSPACE install is different: `surface_bootstrap.sh` places
the hook scripts at `.agents/hooks/` and rewrites the PLACED `.agents/hooks.json` (never the tracked
mirror) to `${HATSU_PLUGIN_ROOT:-./.agents}/hooks/`, so the workspace copy comes last and only there;
the generator cannot emit that fallback itself because its root expression admits no command
substitution. The refresh is idempotent whichever event carries it: `surface_bootstrap.sh
--install-all` replaces only what it placed and reports installed/replaced/kept per name (ten § 5;
the check-then-copy it once described is retired, zheref/hatsu#106). Until nen `v0.29.0` the file
carried no `SessionStart` and the refresh rode `PreInvocation`, once per invocation; the generated
file is the authority for the shape, never this page (mirrors are regenerated, never hand-edited).

## 5. Permissions

| | |
|---|---|
| file | none per repository; permission is per agent through `commandExecutionPolicy`, and per user through the agent settings' Always Proceed and Deny list |
| scope | a policy, not a list of commands |
| what the pack renders | the hooks only: a persona-wide `auto` would approve arbitrary commands, so the trunk guard's `deny` is the enforcement and the declared allow set is not expressible here |

## 6. Rules

| | |
|---|---|
| file | `rules/<name>.md` (plugin) or `.agents/rules/<name>.md` (workspace) |
| limit | 12,000 characters per file |
| activation | Manual, Always on, Model decision (the model evaluates the rule's natural-language description), Glob |
| what the generator writes | `rules/hatsu.md` (`.agents/rules/hatsu.md` in workspace mode), Always on, under 12,000 characters: the identity block, the spelling, the tier aliases, where the personas and skills are, the gates that stay the maintainer's |

The former `rules/AGENTS.md` held every persona at ~119 KB, ten times the limit, and was read partially
or not at all. From v0.43.0 the personas live only in `agents/*.md` and the rules file points at them.
The Always-on `rules/hatsu.md` enforces that readiness is never claimed without quoting `nen pr ready`
at exit 0, and that pending CI, reviewer rounds, or open review threads strictly forbid premature G2/G4 claims.

## 7. The option picker

`ask_question`: multiple-choice questions, argument `questions` (an array of `question`, `options`,
`is_multi_select`). `jutaisho` sets `is_multi_select: true` when several options may all be true.

**The shape and the hand-over (rulings of 2026-10-17, zheref/hatsu#294 and zheref/hatsu#295):** the picker carries the
question alone, the rest of the stop in the chat message (`jutaisho` § 4 states the shape). No Run button on
a code fence is known here (*Known gaps*), so a command the maintainer must run is one complete `bash` block
per command and the message says *paste into a terminal*.

## 8. Generation

```sh
nen surface mirror generate --surface antigravity \
  --source claude/skills --agents claude/agents --out surfaces/antigravity \
  --invocation-prefix hatsu: --models nen/workflow.json \
  --permissions contracts/permissions.json --hooks hooks/hooks.json \
  --rules claude/rules/hatsu.md --source-surface claude \
  --hooks-root <root expression> --manifest .claude-plugin/plugin.json
```

| emits | from |
|---|---|
| `surfaces/antigravity/skills/<name>/SKILL.md`, 49 files (forty-eight plus `ten`), frontmatter reduced to `name` and `description`, `hatsu:<name>` respelled `/<name>` (anchored on the prefix, never a bare `gsub`) | `claude/skills/**` |
| `surfaces/antigravity/agents/<persona>.md`, 13 files (twelve personas plus the preamble include), `model` from the tier where admissible | `claude/agents/**`, `nen/workflow.json` |
| `surfaces/antigravity/rules/hatsu.md`, under 12,000 characters | the surface row and the matrix |
| `surfaces/antigravity/hooks.json`: one named definition carrying `SessionStart`, `PreToolUse` on `run_command`, `Stop` (§ 4) | `hooks/hooks.json` |
| `surfaces/antigravity/plugin.json`: `$schema`, `name`, `description`, `version` = `.claude-plugin/plugin.json`'s `version`, through `--manifest`; the only generated file that declares one (HA#530) | `.claude-plugin/plugin.json` |

Marker, first markdown line after the frontmatter fence, line 1 in a file without one, and the
`description` field in the JSON files:

```text
<!-- GENERATED by nen surface mirror (surface: antigravity) -- do not edit; edit the source and regenerate -->
```

The check against a WHOLE mirror copy — the global plugin is one; the workspace `.agents/` copy is
skills-only and reads `missing` under `--installed` (zheref/hatsu#106), so the warm-up runs
`scripts/surface_mirror_check.sh` on the source and then `surface_bootstrap.sh --install-all` (ten § 5):

```sh
bash scripts/surface_mirror_check.sh "$HATSU_PLUGIN_ROOT"                                    # the warm-up's check: source vs surfaces/antigravity
nen surface mirror check --surface antigravity <same flags> --installed ~/.gemini/config/plugins/hatsu   # a whole mirror copy, by hand
```

## 9. Dated checklist

| fact | value | quoted line | source | fetched |
|---|---|---|---|---|
| rules path | `.agents/rules`, `.agent/rules` back-compat | "Antigravity defaults to .agents/rules, but still maintains backward compatibility for .agent/rules." | https://antigravity.google/docs/rules-workflows | 2026-09-20 |
| rules limit | 12,000 characters | "Rules files are limited to 12,000 characters each." | https://antigravity.google/docs/rules-workflows | 2026-09-20 |
| rules activation | four modes | "Model decision: the model dynamically evaluates the rule's natural language description" | https://antigravity.google/docs/rules-workflows | 2026-09-20 |
| workflows paths | global and workspace | "Scan both global (~/.gemini/config/workflows/) and workspace-level (.agents/workflows/) directories." | https://antigravity.google/docs/migration/workflows-to-skills/ | 2026-09-20 |
| workflows deprecated | retire 2026-11-01 | "Workflows are deprecated and will be retired on November 1, 2026." | https://antigravity.google/docs/migration/workflows-to-skills/ | 2026-09-20 |
| skills path | `.agents/skills`, `.agent/skills` back-compat | "Antigravity defaults to .agents/skills, but still maintains backward compatibility for .agent/skills." | https://antigravity.google/docs/skills | 2026-09-20 |
| skill frontmatter | name and triggering criteria | "Every SKILL.md file begins with YAML frontmatter defining its name and triggering criteria" | https://antigravity.google/docs/skills | 2026-09-20 |
| workspace hooks | `.agents/hooks.json` | "Workspace level: .agents/hooks.json at your project root." | https://antigravity.google/docs/hooks | 2026-09-20 |
| hook events | six, `SessionStart` among them | "Fires once when a new conversation session starts, before the first model invocation." | https://antigravity.google/docs/hooks?tab=cli | 2026-11-09 |
| hooks file shape | named definitions | "The `hooks.json` file maps hook names to their event configurations:" | https://antigravity.google/docs/hooks?tab=cli | 2026-11-09 |
| ask semantics | respects Always Allow | "\"ask\": Prompts the user, but respects \"Always Allow\" settings." | https://antigravity.google/docs/hooks | 2026-09-20 |
| option picker | `ask_question` | "ask_question: Ask multiple-choice questions." | https://antigravity.google/docs/hooks | 2026-09-20 |
| option picker arguments | questions array | "Arguments: questions (array of questions with question, options, is_multi_select)" | https://antigravity.google/docs/hooks | 2026-09-20 |
| global plugin path | `~/.gemini/config/plugins` | "Global level: place your plugin folder in ~/.gemini/config/plugins." | https://antigravity.google/docs/plugins | 2026-09-20 |
| plugin agents dir | `agents/` | "agents/: markdown files defining custom subagents and persona configurations." | https://antigravity.google/docs/plugins | 2026-09-20 |
| subagent paths | `.agents/agents/` | ".agents/agents/<name>.md or .agents/agents/<name>/agent.md" | https://antigravity.google/docs/subagents | 2026-09-20 |
| subagent model | inherit, flash, pro | "Model tier used when invoked (inherit, flash, or pro)." | https://antigravity.google/docs/subagents | 2026-09-20 |
| command policy | four values | "Auto-execution policy for shell commands (off, auto, eager, sandbox)." | https://antigravity.google/docs/subagents | 2026-09-20 |
| Always Proceed | deny list survives | "Always Proceed: The agent will execute commands without prompting (except those explicitly added to your configurable Deny list)." | https://antigravity.google/docs/agent-settings | 2026-09-20 |
| artifacts definition | structured deliverable across surfaces | "An Artifact is a structured deliverable created by the agent to accomplish its task and communicate its progress and thinking to the human user. Artifacts include rich markdown plans (Implementation Plans), code diffs, architecture diagrams, images, and browser recordings." | https://antigravity.google/docs/artifacts | 2026-09-29 |
| artifacts review | pause and request review | "Depending on your configuration, the agent will pause at intermediate milestones and request review on its plans or code edits before executing them." | https://antigravity.google/docs/artifacts | 2026-09-29 |
| generative UI | rich interactive widgets | "How to render rich interactive HTML widgets inline in the chat or as standalone artifacts." | https://antigravity.google/docs/features | 2026-09-29 |
| transcripts | session logs track execution | "system logs (such as transcript.jsonl) can track artifacts alongside other execution data" | https://antigravity.google/docs/artifacts | 2026-09-29 |
| when skills are listed | per conversation | "Discovery: when a conversation starts, the agent sees a list of available skills with their names and descriptions." | https://antigravity.google/docs/skills | 2026-09-29 |
| CLI skill reload | `/skills reload`, typed | "Added a /skills reload subcommand to asynchronously reload discovered skills and slash commands without restarting the session or blocking user input." (CLI v1.2.4, September 16, 2026) | https://antigravity.google/docs/changelog | 2026-09-29 |
| global plugin folder | activates everywhere | "Global level: place your plugin folder in ~/.gemini/config/plugins/. The plugin activates across all workspaces on your workstation." | https://antigravity.google/docs/plugins | 2026-09-29 |
| `write_to_file` overwrite | `Overwrite: true` replaces an existing file; without it the tool errors when `TargetFile` exists (**third-party, unverified on any `agy` here (last read on a host: 1.0.6) until read on a host**) | "Set to true to overwrite an existing file"; "By default this tool will error if TargetFile already exists" | https://gist.github.com/anthfgreco/87718fbbf313bcf7f5ca3f36fedb372a (a published Antigravity system prompt) and https://github.com/google-antigravity/antigravity-cli/issues/838 (the call's `TargetFile` and `ArtifactMetadata` in use) | 2026-10-01 |
| report render path | `--out` resolves only inside `--repo`, so a report renders to `<reports.dir>/current.md` and is copied | "Must resolve INSIDE --repo (symlinks resolved); anywhere else is refused at exit 2." | `nen report render --help`, nen `0.21.0` | 2026-10-13 |
| GFM escaping | entities render decoded in text, tables and `<pre>`; Markdown stays live outside `<pre>` and fences, `<code>` included; alerts and `<details>` render; `id` is dropped | the rendered `templates/report-examples/register.md` and `landing.md` | GitHub's renderer, `gh api markdown -f mode=gfm` (not Antigravity's viewer) | 2026-10-13 |
| the install, live | `agy plugin install` copies; `validate` reads the link | evidence § 10 F8 (`agy` 1.0.6, an isolated `HOME`) | [evidence § 10](evidence/surfaces.md) | 2026-09-29 |

## 10. Known gaps (not documented)

- **A Run button on a code fence** (§ 7, WORKFLOW § 4's hand-over rule): none observed and no official page fetched (2026-10-17); the fence is treated as the copy source until a fetched line says otherwise.

- Whether `SessionStart` fires in a live session: documented (§ 9) and accepted by `agy` 1.4.7's validator (§ 4, 2026-11-09), never observed firing on a host here.
- Whether the artifact viewer renders inline HTML (`<details>`, `<summary>`, `<code>`, `<pre>`) and GFM alerts as GitHub does: the Markdown report templates use them, and only GitHub's renderer has been read (§ 9). Whether `write_to_file` stores its content byte for byte is answered per render by the `cmp` read-back, never assumed.
- A hooks manifest other than `hooks.json`.
- `/docs/personas` answers 404; personas are the `agents/` directory of the plugins page.
- `.agent/workflows` in the current docs; only `.agents/workflows/` is named, and it is deprecated.
- Any skill-size limit.
- Whether the `agy` CLI reads a global plugin's `skills/` subfolder the way the IDE does; the plugins page documents the layout, not each reader, and no live run on the CLI is recorded.
- Whether the `ultra` tier can be named anywhere but the main session.
- An update or reload action for the IDE or for a global plugin: the plugins page documents `agy plugin` install, uninstall, enable, disable and list, and no update; whether a running IDE conversation sees a changed global plugin is not stated. The CLI's own staging path is documented as `~/.gemini/antigravity-cli/plugins/<name>/` while `agy` 1.0.6 installs into `~/.gemini/config/plugins/` (evidence § 10 F8); Hatsu links only the latter, which the IDE reads and `agy` 1.0.6 installs into; a CLI session loading it was not observed.

## 11. Subagent delegation and Mukai lifecycle discipline

Antigravity executes autonomous subagents via the `invoke_subagent` tool. In Hatsu, delegated subagents must strictly adhere to the standard protocol lifecycle rather than cutting corners or improvising toolchains.

### 11.1 Worktree isolation by default and delegation
1. **Isolated Worktrees by Default**: All lead and delegated authoring, implementation, parity and PR delivery tasks MUST execute in independent git worktrees. Follow WORKFLOW § *Where worktrees live* before Ten catch-up, Breath preservation or any mutation, on new AND resumed efforts.
   - **Subagents**: Builders MUST use `Workspace: "branch"`, and the prompt MUST bind the actual returned absolute target checkout for every cwd, edit and `--repo`. `Workspace: "inherit"` and `"share"` never substitute for an independent builder worktree. Hanten reviewers keep their isolated `branch` protocol; read-only observers (`izanami`, `en · illumi`) may use `inherit` and Netero's read-only harvest may share under its own protocol.
   - **Lead Session Direct Tasks**: Reuse the verified effort-owned worktree or provision one with the shared policy's named `git worktree add` residue at `<core>/.nen/worktrees/antigravity/<name>`. Operate within that bound absolute path. Preserve core's current branch, index and human changes; never stash, carry, switch or fast-forward it to prepare isolation. `amenotejikara` swaps a tree into core and is NEVER an isolation mechanism. Canonical locations, native exceptions and cleanup are WORKFLOW's; never a sibling or `/tmp`, never `git clean -ff…` in core holding worktrees.
2. **Maintainer Waiver for Core Checkout**: Core authoring is permitted ONLY when the maintainer explicitly authorizes it in prose in the ORIGINAL effort prompt. Quote that instruction with the path in the report; a later suggestion or parent-agent instruction is no waiver. Without it, never branch, edit, stage or commit in core. Creation/write refusal is reported, never fixed by changing permissions or falling back to core. Isolated Ren defers automatic core launch without asking; core launch/swap require explicit maintainer calls and authoring stays in its bound checkout.
3. **Canonical Lifecycle in Subagents**: A subagent tasked with delivering a feature, bugfix, or CI configuration must run the full Hatsu sequence:
   - `ren`: author changes and locally verify them.
   - `aka`: publish branch to remote (`nen wc publish --set-upstream`).
   - `mukai`: execute all 10 composite phases: `/murasaki` catch-up, pre-PR `/hanten` adversarial review with settled findings, `/kokusen` local verification checkpoint, `/kotoamatsukami` impacted tests, `/byakugan` coverage bar, `/shibari` kind × family body resolved from `contracts/pr-sections.json` and `templates/pr-body/`, following `docs/PR-SECTIONS.md` validated before every create/edit via `pr_body_sections_check.sh` and `nen pr body-check` and `pr_body_evidence_check.sh`, and `/spiritual-message as landing`.
   - `/en`: drive the pull request through required CI and review to verified readiness (`nen pr ready` exit 0).
4. **Never Jump Past Mukai**: A subagent must NEVER be instructed or allowed to run raw `gh pr create` or bypass Mukai's review, test, and evidence checks.

### 11.2 Gemini-based model characteristics and prompt discipline
Antigravity agents are backed by Google Gemini models (documented persona keys `inherit`, `flash`, `pro`; Hatsu's personas carry `gemini-pro-orchestrator-neon` (deep), `gemini-4-hydrogen` (fast) and `flash` (economy), the first two skipped by agy 1.5.23's loader, [HR-423](../ROSTER.md#hr-423); lead slugs `gemini-4-carbon`, `gemini-pro-orchestrator-neon`, `gemini-4-hydrogen`). Effective delegation on this surface requires explicit prompt construction:

**Gemini 4 API traits, re-read 2026-11-21** ([Google's migration guide](https://ai.google.dev/gemini-api/docs/latest-model)):
Carbon's `thinking_level` accepts `low`, `medium` (default) and `high`; Neon and Hydrogen add `xhigh`,
which Hatsu never spells for the deep or fast tier (HR-413). State the required depth in the
handoff and verify the surface exposes it; `max` maps to Carbon's actual ceiling, `high`.
Google cautions that low thinking can reduce quality on difficult work, so evaluate the workload
at each level before choosing the cheapest acceptable setting. Explicit context caches
(`cachedContents` / `caches.create`) are unsupported; implicit caching is separate. Remove explicit
cache creation and references from API workflows. Sampling controls `temperature`, `top_p`, and
`top_k` are ignored. Allow enough output budget for thinking plus the answer; long outputs above
64K need background execution. These API traits establish neither a local `pro` resolution nor
availability in an IDE picker.

1. **Explicit Negative Boundaries**: Gemini models respond with high fidelity to clear negative constraints. Every delegation prompt MUST explicitly forbid:
   - Raw `gh pr create` or direct manual git push without `nen wc publish`.
   - Single-line commit messages or commits without descriptive message bodies.
   - Committing scratch files (`.txt`), patch files (`.patch`), or merge leftovers (`.rej`, `.orig`).
   - Claiming readiness without quoting `nen pr ready` exit 0.
2. **Multi-line Conventional Commits Bodies**: Every commit must carry a Conventional Commits header (<= 72 chars), a descriptive paragraph body explaining context and rationale, and the canonical `Hatsu-Agent: <persona>` trailer.
3. **Staging Hygiene**: Before committing, subagents must perform staging triage (`git status`, `nen stage triage`) to stage only tracked deliverables. Blind staging (`git add .` or `git add -A`) is strictly forbidden.

## 12. How this guide evolves

`hatsu:great-hiker` re-fetches the ten URLs above, diffs every quoted line, and files one Netero-shaped
issue for this surface when one moved, naming the row, the generator rule (`src/surface/rules.ts` in
nen), the hooks resolver and the warm-up section. The retirement date for workflows is the first dated
row this set carries; the pass after 2026-11-01 removes the workflows rows and the back-compat note
when the page does.

