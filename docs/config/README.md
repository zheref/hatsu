# Configuration files, one page each

Hatsu reads a small set of declaration files and invents nothing beyond them: what a repository builds
with, how its roster works in it, who counts as a reviewer, which labels exist, what colour a state is,
and which decisions a run may take on its own. This directory documents **every expected configuration
file, key by key**: the type of each value, the values it may take, the default a reader applies when it
is absent, what the value represents, and which workflows (skills) read it.

> **The files win.** Every value on these pages is a copy of one that lives in the file it describes or
> in the authority document linked from it. Where a page disagrees with the file, the file is right and
> the page is the bug. Validation is `nen schema check --repo <path>`, one row per file.

## The files

| File | Lives in | Decides | Page |
|---|---|---|---|
| `nen/contract.json` | every repository Hatsu works in | **what nen executes**: the pinned Nen dependency, lanes, per-verb argv, preconditions, hosts, deploy targets, launch targets, evidence, the repository's kind | [`contract.json.md`](contract.json.md) |
| `nen/workflow.json` | every repository Hatsu works in | **what the workflow decides with**: branch shape, iteration checks, tests, the coverage ladder, launch and deploy defaults, reports, notifications, commit trailers, the monitor cap, run profiles, the model matrix, review scopes, `mukai.autoEn`, the release unit, the advance-go gate, `classify.publish`, `direct.publish`, runners | [`workflow.json.md`](workflow.json.md) |
| `nen/gates.json` | every repository with a readiness gate | **who counts as a review round** and when a PR reads ready: reviewer identities, the approval policy, round caps, check exclusions, the round quorum | [`gates.json.md`](gates.json.md) |
| `nen/labels.json` | every repository issues are filed in | **the label vocabulary** a filing is validated against, including the `lang/`, `job/` and `model/` families | [`labels.json.md`](labels.json.md) |
| `nen/repos.json` | every repository | **the registry**: consumers, maintained tools, the canon pin, the `<CODE>` product codes, the role `nen repo classify` derives | [`repos.json.md`](repos.json.md) |
| `nen/colors.yml` | every repository a board is rendered for | **the colour vocabulary** of a backlog row's status and an issue's severity | [`colors.yml.md`](colors.yml.md) |
| `nen/decisions.json` | this plugin (read in every run) | **the decision matrix**: which stops a run resolves on its own, which it asks once, which are the maintainer's gates | [`decisions.json.md`](decisions.json.md) |
| `${XDG_CONFIG_HOME:-$HOME/.config}/hatsu/checkouts`, `${XDG_STATE_HOME:-$HOME/.local/state}/hatsu/ports/<run-id>.json` | the maintainer's machine, never a tree | **a port run's checkouts and its resumable record** (`kamui`, `hiraishin`); validated by its readers, not by `nen schema check` | [`ports.md`](ports.md) |
| `${XDG_CONFIG_HOME:-$HOME/.config}/hatsu/product-terms` | the maintainer's machine, never a tree; written only by the maintainer | **the product-term list** the pair-file guard compares a port ruling against before `kido` writes it (`scripts/product_term_check.sh`); no list is `missing-configuration`, never a pass | [`ports.md`](ports.md) § *The product-term guard* |
| a family's private spec repository; `${XDG_STATE_HOME:-$HOME/.local/state}/hatsu/specs/<run-id>.json` | the spec repository (private, never a Hatsu tree); the maintainer's machine | **a product family's living spec**: the invocation grammar, id, citation and marker grammars, confidence tiers, the vocabulary rule, the persistence model, the pickers, the issue and PR Spec shapes and the capture run's record (`dowsing-chain`); its checks are the nen spec verbs (§ *The verbs that read it*; every one ships at the pin, zheref/nen#493) | [`spec-repo.md`](spec-repo.md) |
| `contracts/schedule.json`; `~/.claude/scheduled-tasks/<name>/SKILL.md` | this plugin; the maintainer's machine, registered only by the maintainer | **the steady-state schedule**: the quarterly drift pass, the weekly dry recapture, the morning desk as Claude Desktop local tasks (ruling R-2026-10-23-21), and the per-PR ratchet shrink in CI; printed by `scripts/schedule_install.mts`, never registered by it | [`schedule.md`](schedule.md) |
| `.claude/canon-values.yml` | a consumer that mirrors the canonical handbooks | **the canon mirror declaration** `hatsu:limbo` keeps current | [`canon-values.yml.md`](canon-values.yml.md) |
| `contracts/skill-shape.json` | this plugin | **the skill shape**: the Residue, Authority and Hard limits sections every touched skill carries, and the reasoned exemption list | [`skill-shape.json.md`](skill-shape.json.md) |
| `contracts/*`, `hooks/hooks.json`, the plugin manifests | this plugin | **plugin-owned registries** a consumer reads but does not edit: permissions, the classification taxonomy, the model registry, the config catalogue, scan rows, round-policy defaults, the hooks | [`plugin-registries.md`](plugin-registries.md) |

## Contract ids are `/v1`, and what reads an older one

Every `hatsu.*` contract or schema id Hatsu writes ends in `/v1` (W3 § 1.2.5, § 1.2.6; `/v1` is the id of the shape at Hatsu 1.0, and it bumps to `/v2` only with a major release). Two rules say what reads an older `v0.N` string, and both come from the Option A ruling of 4 Dec 2026:

- **Persisted state is read in both forms, never written back in the old one.** A file an earlier Hatsu wrote to disk (a Futon run or effort record, a stop marker, a cleanup plan or declined row, a regression capture, a third-hand harvest, a port run record) keeps working: the reader accepts `v0.N` and `/v1`, and the writer emits `/v1` only. Removing that read support is a break, so it waits for 2.0.
- **Plugin-owned registries are never legacy-read.** `contracts/*.json` ship with the plugin, so the plugin and its readers move together and no older copy of one exists to read. The two loaders that compare the id, `scripts/idle_permissions_check.mts` and `scripts/schedule_install.mts`, refuse a `v0.N` id and name the `/v1` one. The other loaders (the routine-permissions, prose-lint and skill-shape readers) read the shipped file and do not compare its id; `contracts/prose.lint.json` is plugin-owned too, and nen's own schema read checks its `$schema`.

Retired ids are read as legacy and get no `/v1` alias: `hatsu.futon.run/v0.1` and `/v0.2` (they opened no nen manifest) and `hatsu.stop-marker/v0.1` (the hand-written marker shape, which no writer produces now; `hooks/stop-bell.sh` still rings and consumes a fresh one at the single-file path, including when nen 1.0 lists it as unreadable).

**One id stays `v0.1` on purpose: `hatsu.spec.run/v0.1`.** nen owns that record schema (`src/run/schemas/spec-run.v0.1.json`, kept by nen 1.0.0) and `nen run record write|read --schema` accepts exactly that id, so `dowsing-chain` keeps naming it. It moves to `hatsu.spec.run/v1` in the release after a nen that keeps that id.

## The two files, and the line between them

The first two files split along one line, and the split is not stylistic: `nen/contract.json` → `project`
states a **fact about the machine** (how this repository is built, tested, linted, launched and shipped),
and `nen/workflow.json` states a **decision about the work** (how the roster works in it). A wrong
`project` block runs the wrong command, loudly, at exit `1` or `5`. A wrong `workflow.json` runs the right
command at the wrong moment, silently. Keeping them apart keeps the second class of mistake visible.
[`../WORKFLOW.md` § 1](../WORKFLOW.md#1--two-files-and-the-line-between-them) is the authority.

## Every settable value, at its default, with its options

[`../../contracts/config-catalogue.json`](../../contracts/config-catalogue.json) catalogues every value a
consumer may set in `nen/workflow.json`, `nen/gates.json` or `nen/contract.json` that a skill reads: its
`kind` (`open`, `enum`, `subset`, `external`), its canon default, its options, who reads it and what a
skill asks when it is needed and unset. The maintainer's ruling of 2026-10-01 makes it a rule that the
configuration files **show every optionally settable value at its default**, that a fixed-set value
carries a `$<key>` sibling listing its options, and that a skill needing a value nobody set guides the
owner through setting it instead of stopping. One script reads the catalogue:

```sh
scripts/config_values.sh diagnose --repo <path>          # what is set, what is defaulted, what is needed
scripts/config_values.sh fill     --repo <path>          # write every default and its $<key> options (behaviour-neutral)
scripts/config_values.sh need     --repo <path> --skill <s>   # what <s> cannot run without
scripts/config_values.sh set      --repo <path> <id> <value>   # set one catalogued value
```

`hatsu:tenkai` runs `fill` when it adopts a repository and routes every `need` to the owner's answer.

## Where a value's semantics are owned

| Topic | Authority |
|---|---|
| every `workflow.json` key, `project.launch`, `project.evidence`, `project.fromCore`, repository kinds | [`../WORKFLOW.md`](../WORKFLOW.md) § 2, § 3 |
| the Nen dependency block and the version range | [`../NEN-CONTRACT.md`](../NEN-CONTRACT.md) |
| `gates.json` and what each key costs you if it is wrong | [`../GATE-CONFIGURATION.md`](../GATE-CONFIGURATION.md) |
| the decision rows, as cited by each skill | [`../WORKFLOW.md` § 4](../WORKFLOW.md#4--the-phases-and-which-of-them-a-human-calls) and the skills under [`../../claude/skills/`](../../claude/skills/) |
| the model registry and the matrix it renders | [`../DIRECT-MATRIX.md`](../DIRECT-MATRIX.md) |
| how a repository becomes a consumer, file by file | [`../../claude/skills/tenkai/SKILL.md`](../../claude/skills/tenkai/SKILL.md) |
