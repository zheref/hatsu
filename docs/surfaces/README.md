# Surface guides

One guide per agent surface Hatsu runs on. Each guide is the evolution record for that surface: what
the surface reads, where, under which keys, and the official page every one of those facts was read
from, with the line quoted and the day it was fetched. [`docs/using/README.md`](../using/README.md) is the hub
that compares the four; these files carry the detail.

| Guide | Surface | Layout the generator writes |
|---|---|---|
| [`claude-code.md`](claude-code.md) | Claude Code | none: the plugin under `claude/` is the canonical copy |
| [`codex.md`](codex.md) | Codex (CLI, IDE, ChatGPT app) | `surfaces/codex/` |
| [`cursor.md`](cursor.md) | Grok Build (`cursor-agent`, IDE) | `surfaces/cursor/` |
| [`antigravity.md`](antigravity.md) | Antigravity (IDE, `agy` CLI) | `surfaces/antigravity/` |
| [`evidence/surfaces.md`](evidence/surfaces.md) | all | the recorded transcripts: every live run these guides cite, by section and finding number |

## The rule

**A row without a quoted line is not a claim.** Every capability a guide asserts about a surface sits in
that guide's dated checklist with the official URL and the sentence the page carries, verbatim. A fact
that was read from a changelog, a `--help`, or a live run is cited to the evidence file by section, and
that is a different kind of row: it says what a build did on a day, not what the vendor documents. A
fact with neither is a gap, and it goes under *Known gaps* by name so the next fetch knows to look.

## The skeleton

Every guide carries these sections, in this order, under these headings. A guide may add nothing above
the first heading except its title and one paragraph, and nothing after the last.

| # | Section | What it holds |
|---|---|---|
| 1 | **Identity and paths** | how Hatsu arrives on the surface, the discovery paths for skills, personas, rules, hooks, artifacts and transcripts (project, global and session), the invocation spelling, the headless command, and how to point the surface at a local checkout |
| 2 | **Skills** | the frontmatter keys the surface documents, any size or description budget, how the name is listed, and what the surface does with the tail of a description |
| 3 | **Personas and model config** | the per-persona file or its absence, the frontmatter the surface documents, the model key and its admissible values, and which `nen/workflow.json` tier maps to which alias |
| 4 | **Hooks** | the hook file and its shape, the events that exist, the decision key a `PreToolUse`-class hook answers with, and what Hatsu installs (trunk guard, session start, stop bell) |
| 5 | **Permissions** | where an allowlist lives, its syntax, whether the scope is a root or a pattern, and what `contracts/permissions.json` renders into |
| 6 | **Rules** | the rules or instructions file the surface reads, its precedence and size limit, and what Hatsu writes there |
| 7 | **The option picker** | the native tool `jutaisho` asks a gate question through, its argument shape, and whether several answers can be ticked |
| 8 | **Generation** | the one `nen surface mirror generate` line for this surface, what it emits, the marker, which generated file declares a version, and the `check --installed` line for a host's installed copy |
| 9 | **Dated checklist** | one table: fact, value, quoted line, source URL, fetched. Every row above that is a documented capability has a row here |
| 10 | **Known gaps (not documented)** | what the official pages do not say, named, so a later fetch looks for it rather than assuming |
| 11 | **How this guide evolves** | Great Hiker's duty on this guide, and the one Netero-shaped issue it files per surface |

## Generation, shared across the three mirrored surfaces

nen v0.13.0 carries one generator for all three mirrors and no shell generator survives beside it:

```sh
nen surface mirror generate --surface <codex|cursor|antigravity> \
  --source claude/skills --agents claude/agents --out surfaces/<surface> \
  --invocation-prefix hatsu: --models nen/workflow.json \
  --permissions contracts/permissions.json --hooks hooks/hooks.json \
  --rules claude/rules/hatsu.md --source-surface claude \
  --hooks-root <root expression> --manifest .claude-plugin/plugin.json
```
`--hooks-root` is the expression every mirrored hook command resolves the plugin root through: `${PLUGIN_ROOT:-${HATSU_PLUGIN_ROOT:-./.codex}}` on Codex (`PLUGIN_ROOT` first: a plugin hook runs the installed slot Codex hands it, never a live `HATSU_PLUGIN_ROOT` override or a working-directory fallback; the legacy placement is a project-local hook, which Codex never hands a `PLUGIN_ROOT`, so `surface_bootstrap.sh` places it rewritten to `${HATSU_PLUGIN_ROOT:-./.codex}` and a stray `PLUGIN_ROOT` in the environment cannot redirect it), `${HATSU_PLUGIN_ROOT:-./.cursor}` on Grok Build and `${HATSU_PLUGIN_ROOT:-${GEMINI_CONFIG_DIR:-$HOME/.gemini}/config/plugins/hatsu}` on Antigravity (the plugin root first, the placed workspace copy as the last fallback, never ahead of it); the hook scripts travel with the manifest under `hooks/` and are placed beside it. `--manifest` writes Antigravity's `plugin.json` from the Claude plugin manifest — the one generated file that declares a version. No flag writes the version into a marker: `--stamp` did, and HA#530 retired it, so a bump rewrites that one file and none of the other 251. `--source-surface claude` names the row of `models` whose aliases the canonical personas carry (`model: opus`, `sonnet`, `haiku`), so the generator reads each alias back to its tier before mapping it to the target surface's alias.


`nen surface mirror check` takes the same flags and writes nothing; with `--installed <path>` it diffs a
WHOLE mirror copy against a fresh generation instead of the committed mirror — a manual check: the
warm-up runs the in-tree check and then `surface_bootstrap.sh --install-all`, because a placed copy is
skills-only and reads `missing` under `--installed` (ten § 5, zheref/hatsu#106). Every generated file carries, as its first markdown line after the
frontmatter fence (line 1 where there is no fence):

```text
<!-- GENERATED by nen surface mirror (surface: antigravity) -- do not edit; edit the source and regenerate -->
```

The marker names the surface and carries no version
([zheref/hatsu#530](https://github.com/zheref/hatsu/issues/530)): a mirror whose bytes match a fresh
generation is current, whatever `.claude-plugin/plugin.json` declares beside it. Through 0.154.1 the
marker carried that version, so every bump made all 252 generated files stale at once; a copy placed
then still reads `, stamp: <version>`, and the warm-up and the bootstrap accept both grammars.

## Shared rules the warm-up follows on every mirrored surface

Moved here from the hub on 2026-09-20 so that the hub stays a comparison and this stays the one place
the placement discipline is written.

**Ownership at each destination.** An exclude governs untracked paths only, so a target that tracks a
destination keeps it tracked and an `ln -sfn` or `rm -rf` over it destroys a file in somebody's history.
Nothing there: create it. A previous Hatsu install (a symlink into `<hatsu root>/surfaces/`, or a
directory whose `SKILL.md` carries the marker above): replace it. Anything else, and a tracked path is
always anything else: leave it untouched, install nothing under that name, and name it in the report. A
skipped name is reported, never swallowed; the warm-up would rather place forty of forty-eight and say
so than overwrite one file it did not write.

```sh
# ours DEST -- true only for a destination the warm-up made. Tracked is NEVER ours.
ours() {
  git -C "$target" ls-files --error-unmatch -- "$1" >/dev/null 2>&1 && return 1
  [ -L "$1" ] && case "$(readlink "$1")" in "$hatsu_root"/surfaces/*) return 0 ;; esac
  grep -qsE 'GENERATED by nen surface mirror' "$1/SKILL.md" "$1" 2>/dev/null
}
if { [ -e "$dest" ] || [ -L "$dest" ]; } && ! ours "$dest"; then kept="$kept $name"; continue; fi

exclude="$(git -C "$target" rev-parse --git-path info/exclude)"   # NEVER "$(rev-parse --git-dir)/info/exclude"
for line in '.agents/skills/' 'AGENTS.override.md' '.cursor/skills/' '.cursor/agents/'; do
  grep -qxF "$line" "$exclude" 2>/dev/null || printf '%s\n' "$line" >> "$exclude"
done
git -C "$target" status --porcelain      # must print nothing for these paths
```

`--git-path`, never `--git-dir`: in a linked worktree the latter names a file git never reads for
excludes, and the exclude file is per repository, shared by every worktree, so the report names it by
path. **Never write a target repository's `.gitignore`**: it is tracked, lands in their diff and their
history, and imposes this plugin's layout on every contributor. `.nen/` is never a mirror destination:
proof files, En ledgers, the stop marker and Hanten's cycle ledger live there and must survive a warm-up.

**The bell where no hook is installed.** Which surfaces carry a stop hook, and that the fallback keys on
whether a hook file was placed rather than on a surface list, is authored in
[`docs/WORKFLOW.md`](../WORKFLOW.md) § 6 and not restated here. Where the fallback runs, `jutaisho`
fires rungs 2 and 3 itself and says so, sanitising every value exactly as
[`hooks/stop-bell.sh`](../../hooks/stop-bell.sh) does: strip `"`, `\` and newlines from title and body,
pass each as one argument, reduce the sound name to `[A-Za-z0-9_-]` with `Glass` as the fallback, and
drop a value that cannot be sanitised rather than ring with it. Read stderr, not the exit code:
`osascript` exits 0 with nothing delivered where the session has no Notification Center seat, so `sent`
never confirms delivery. A rung whose tool is absent is reported `not applicable`; a tool that ran and
reported an error (`afplay` exiting 1 with `AudioQueueStart failed`, an XPC seat error) is `failed`, its
exit and stderr quoted; a tool that never returns is stopped at the fallback's deadline and reported
`timed out`, and the sound rung still runs once after it (`scripts/bell_notify.sh`, zheref/hatsu#516). The
fallback's deadline is `--deadline` whole seconds, 1 to 60, default 5; each rung returns within deadline +
2 seconds, and the child is stopped by its own PID, TERM then KILL, never by name. The Stop hook bounds the
same tools with `HATSU_BELL_DEADLINE` (1 to 5, default 5, any other value 5), tries a rung that timed out
only once per run, and starts no rung past a 12-second budget measured in whole seconds, so the rungs end
within about 13 seconds and the remaining time of the hook's 15-second timeout is left to `nen stop clear`;
the fixture proves three markers cleared inside it, and the clears themselves are not budgeted.
Never retry, never substitute another noise-maker, and an unfired rung is never rendered as fired. Where no
hook file is placed the skill also clears the marker (`nen stop clear`) once the stop is answered; where the
hook fired, the hook consumed the marker and the skill does not.

**The session-start refresh.** `hooks/session-start.sh`, mirrored as each surface's session-start row,
first binds the pinned `nen` on the host — `scripts/nen_global.sh --root <hatsu_root>`, fail-open,
opt-out `HATSU_NEN_GLOBAL=0` (ruling 2026-09-30: `~/.local/bin/nen` linked to the verified pin and a
marked PATH block in the shell rc, so the human's terminal and the agent run the same binary) — then
refreshes a consumer's mirrors only in a repository that already adopted Hatsu (it carries
`nen/workflow.json` or `nen/contract.json` and a placed marker), only for the surface its own generated
marker names, and writes its report to `.nen/session-start.log`; the plugin source copy under Claude
Code binds `nen` and prints the warm-up reminder. Adoption is `tenkai`'s, never a hook's
([`docs/using/README.md`](../using/README.md) § *The four surfaces, compared*).

**Keeping the plugin checkout current.** `scripts/hatsu_plugin_update.sh --root "$HATSU_PLUGIN_ROOT"`
with `--channel trunk` (ff-only on the base), `--channel release` (newest `vX.Y.Z` tag) or `--auto` (the
warm-up form: skip on a dirty tree, an authoring branch, a missing `origin`, a diverged trunk, or a fetch
failure, and say so). Before ordinary warm-up, `ten` § 4b applies the target/source guard in
[`WORKFLOW.md`](../WORKFLOW.md) § *Where worktrees live*: only an eligible effort-owned isolated Hatsu
source gets plain `--auto`; protected core/shared sources skip refresh, with the reason reported.
Warm-up never adds `--claude` or `--codex`, which can redirect to linked or marketplace sources.
The following redirect behavior belongs to an explicit `hatsu:bakuryuha` maintenance call.
`--claude` on Claude Code refreshes the versioned cache through
`claude plugin update hatsu@hatsu -y` instead of treating it as a checkout — after bringing the
`hatsu` marketplace's Directory source current when it is a git checkout (read from Claude Code's own
`plugins/known_marketplaces.json`), or stating in the same report line why it could not, because that
checkout is what `claude plugin update` compares against (zheref/hatsu#118). Untracked files never
block a trunk fast-forward: only tracked changes read as dirty, and git itself refuses a fast-forward
that would overwrite one. It never discards, never force-updates and never touches an authoring
branch. Fixture: `scripts/hatsu_plugin_update_fixture_check.sh`.

**The first-party installs** (from v0.66.0) change what "the source" is: Claude Code's
`~/.claude/skills/hatsu` link and Antigravity's global plugin link name the checkout itself, so
`--claude` fast-forwards the linked checkout and never runs `claude plugin update`, and naming a
shadowing `hatsu@hatsu` is its only Claude Code step; Codex copies, so `--codex` fast-forwards the
marketplace checkout (or upgrades a Git snapshot) and re-adds `hatsu@hatsu`. Git never runs in a
surface's plugin cache, even one Codex copied a `.git` into.

**Switching the running surface onto the update** is `hatsu:bakuryuha`'s: the first-party install made
where a legacy form stood (`scripts/hatsu_surface_link.sh`), the same updater without `--auto` (a skip
becomes a refusal it asks about), the new version's `ten` run from disk, the served version read back,
and a **Next** block that tells the maintainer what to type or open. What each surface switches, and
when, is its guide's § 1 *update and activation* row, quoted in its § 9; a surface whose guide quotes
no switch is claimed only for the next launch.

## How the set evolves

`hatsu:great-hiker` owns these guides. On each pass it re-fetches every URL in every checklist, diffs the
quoted line against the page, and files one Netero-shaped issue per surface whose checklist moved:
observable acceptance criteria, the row and the new line, and the machinery the change reaches
(generator rows, warm-up, permission pack). It never edits `surfaces/` by hand and never adds a row it
did not fetch.
