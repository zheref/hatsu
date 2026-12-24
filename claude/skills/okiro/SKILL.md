---
name: okiro
description: Stand up a new Hatsu-first project in the current empty directory. Use when the maintainer invokes hatsu:okiro, names a stack for a new project, or asks to bootstrap a fresh repository. Preview one complete plan, confirm once, then compose Nen scaffolding, the selected stack's setup, Tenkai adoption and one initial Hatsu commit. A dry run writes nothing. Existing projects go to hatsu:tenkai; native stacks without a released handoff stop with Nen's exact manual instruction. Never creates a remote or pushes.
---

# Okiro — a project's first breath

**Nature: Transmuter.** The name is the maintainer's (HA#393). New templates and generators belong
to Nen. Policy: [PROCESS.md](../../../docs/PROCESS.md), [WORKFLOW.md](../../../docs/WORKFLOW.md);
[operator guide](../../../docs/using/okiro.md), all at Ten's resolved Hatsu root.

## 1. Invocation and preflight

```
hatsu:okiro [--stack <id>] [--name <project>] [--dry-run]
hatsu:okiro --resume [--dry-run]
```

The target is the **physical absolute current directory**.
Inspect hidden entries with the surface's filesystem read tool. Refuse a symlinked/unreadable
target or an ancestor repository owning it. A first invocation requires an empty directory;
**any entry, including `.git`, refuses before warm-up writes**, naming `hatsu:tenkai <path>`
for an existing tree. Do not exclude, remove or overwrite anything to make it empty.
`--resume` has only § 5's narrowly checked exception; it never adopts an arbitrary existing tree.

**P1: `hatsu:ten okiro`, with this fresh-tree preflight held by Okiro.** Resolve Hatsu's root,
read its dependency contract and probe `nen --version` / `nen shu tools --repo <hatsu_root>`.
Before the plan's confirmation, Ten is **verification only**: no bootstrap, host link, shell-profile
edit, source refresh, write probe, ledger, placement or repository catch-up. There is no effort
branch or declaration to validate yet. A missing dependency is included in the plan with Ten's
checksum-verified remedy, and an unreadable catalogue blocks a complete plan until Ten can run;
never improvise scaffolding. `--dry-run` ends there truthfully if Nen cannot be read.
After confirmation, Ten owns approved dependency setup; retain the target and repeat its read gate.

## 2. Elicit the project, then resolve the real stack path

Read `nen scaffold --help` **at run time**. Its pack-derived stack list supplies the native
picker; never carry a second list here or accept an unknown id. A stated stack is not asked again.
Ask for the project name when absent. Show **kind: product, role: consumer** as the proposed
default, with the choice to change either; reuse an explicit answer. Record the owner's intended
`owner/name` slug without creating a remote: Tenkai needs it to render readiness. A product code,
approver/reviewer identities, runner/visibility choices and other no-default adoption inputs are
elicited **before confirmation**, using Tenkai § 6's rules, never inferred from the Hatsu repository.
Do not silently place the project in Hatsu's own maintained-tools registry.

```bash
nen scaffold new --stack <id> --name <project> --dir <absolute target> --marker-env HATSU_AGENT --agent-trailer Hatsu-Agent --dry-run --json
```

Read **both streams and the exit code**. Nen 0.24 prints JSON writes and separate ordered
post-steps; `postSteps`/`native-handoff` are not JSON fields yet. NN#470 owns that handoff;
use it only when released/adopted, with its returned steps and declared tool check.

**A native refusal is terminal before any target write**: quote Nen's refusal verbatim,
including its named IDE/generator step and subsequent `scaffold init` command. Name NN#470
when that released capability is absent. Never fabricate a stack marker or invent a generator
argv. After the owner creates the native tree, route it to `hatsu:tenkai`; it is no longer empty.

Resolve template post-steps into argv or configuration edits. They are data, **never shell
source to execute blindly**. Ask for the package manager
and pin, and select the framework dependencies/scripts from the stack's current official
documentation, cited in the plan. Include the selected official starter's minimal template files
when the declared checks need them; no custom product feature or new generator. Preview their
exact source/version and paths; never run a generator over Nen's occupied target or overwrite
its files blindly. Unresolved manager, pin, prebuild, install or prompt: incomplete plan.

## 3. One plan, one confirmation

Before **any** write or post-step, show:

1. Absolute target, name, stack and selected path; kind/role, intended slug, branch/base,
   package manager and tool/dependency pins, owner answers and every default that will apply.
2. Nen's exact proposed writes and ordered post-steps, followed by the execution translation:
   `git init` and dependency setup run, but **the printed early `git add`/`git commit` is deferred
   to § 4's sole initial commit**. Name the bootstrap topic branch and the base ref to create
   at that commit. No hook is bypassed to commit on the guarded trunk.
3. Every added/edited path and its proposed content: setup manifest/lockfile, generated native
   directories when required, `schemas/` seeds, `nen/` declarations, `.gitignore`, `.nen/okiro/`
   journal, starter-template files, hook paths, Tenkai's CI/readiness reader, colors, ignored reports and
   surface placement. Expand this from the loaded templates and Tenkai's item catalogue;
   a wildcard hiding an unresolved write is not a complete preview. Dependency-manager-owned
   directories are named as generated output with their producing argv and ignore rule.
4. `scaffold init`, Tenkai apply/default filling and verification commands; missing tools and
   installation actions with their scope. **No GitHub writes**: remote creation, label sync,
   policy-guard registration, reviewer requests and pushes are separate owner calls, offered
   at the end. A required external prerequisite is a named pending item, never reported satisfied.
5. The initial commit's explicit path set, Conventional Commit message and
   `Hatsu-Agent: <persona>` trailer; completion criteria, resume journal and stop conditions.

`--dry-run` prints this plan (or the exact refusal/incomplete fields), **asks for no execution
confirmation and writes nothing anywhere**, including scratch, Git metadata and host settings.
No dependency install, tool probe that writes, or generated mirror is hidden in a dry run.
Otherwise use the surface's native picker: **A** execute this plan · **B** revise it · **C** cancel.
The one **A** authorizes only displayed local operations. Tenkai, Ten and scaffold phases
called inside this composite skip their own standalone entry and reuse these answers and this
apply decision; do not ask a second time for the same write or post-step. New material work
outside the approved plan stops for a revised plan, never counts silence as consent.

## 4. Execute the approved owners, then prove the result

Commands/edits use the absolute target; host setup uses Ten's root.
Recheck target identity and emptiness. After approval,
create § 5's journal, then run these phases, journalling intent and outcome at each seam:

| Order | Owner and result |
|---|---|
| 1 | `nen scaffold new` with § 2's same flags, without `--dry-run`. A journal would make the target non-empty: keep the initial journal in a private session-scratch directory **outside the target** until `new` has completed; then move it to the planned ignored `.nen/okiro/` path. Never ask Nen to ignore its empty-tree guard. |
| 2 | Run the approved `git init -b <bootstrap topic>` and dependency/configuration post-steps, including native prebuild only if returned and planned. **No commit yet.** Never run the printed combined init/add/commit line wholesale. |
| 3 | Read `nen shu detect --repo <target>` after setup/prebuild. Update only this run's generated declaration to that exact approved proposal. Expo prebuild may add native lanes: retain the whole accepted proposal and resolve its default/iteration lane explicitly. No withheld build seat or human-file overwrite. |
| 4 | `nen scaffold init --repo <target> --accept-detected --marker-env HATSU_AGENT --agent-trailer Hatsu-Agent --dry-run --json`, then without `--dry-run`. Keep the same whole proposal as row 3; `--stack <id>` would narrow a multi-stack tree and collide. Apply consumer-specific kind, dependency and command customizations **after** strict init, through Tenkai. No `--force`. |
| 5 | `hatsu:tenkai <target>`: diagnosis, approved local repairs, colors seed, every settable default and surface placement. Read its actual rows, not a count assembled by eye. Seed missing taxonomy declarations only as described below; reuse the owner's no-default answers. |
| 6 | `nen schema check --repo <target>`, `nen shu tools --repo <target>`, `nen shu build --repo <target> --dry-run`, and preliminary adoption diagnosis. **Exit 4 is a seat, not a resolved build.** Resolve every row except those depending solely on unborn Git history (the bootstrap topic's absent effort ledger); record those as pending until row 8, never satisfied. |
| 7 | The bootstrap commit gate below, explicit triage/staging, format and Nen write the **one initial commit**. Verify `git rev-list --count HEAD` is `1` and read back its trailer. Create the approved absent local base ref at that commit, run normal classification, then switch to that base. Never move an existing ref or make a preliminary/second commit. |
| 8 | Run Ten's final adoption verification **on the base**, where no active effort ledger is due. Every final row must be satisfied; any FAIL or pending local/external item is an incomplete run with its exact owner/remedy. A local-only run does not claim required external registration passed. |

**Initial taxonomy:** `init` copies existing `schemas/{labels,repos,gates}.json`, never invents
it. Author the approved seeds from owner answers and loaded schemas (Tenkai § 6c); never copy
Hatsu's registry, identities, delivery prefixes or role. `nen classify install --write` may
declare classification labels without `--sync`. Retain seeds; migration removal is a separate call.

**Bootstrap commit gate:** prove both HEAD and the policy's base ref are absent, and read
`git symbolic-ref --short HEAD` to prove the actual topic differs from that base. Only in this
unborn state, this replaces Kokusen's history-dependent `wc classify` gate, which cannot read
`<base>..HEAD` yet. Retain all declared iteration checks, applicable build proof, triage,
format/write and trailer gates. The default includes an **actual build**: a dry run alone
does not prove it. No no-op command, lowered check or unsupported seat substitutes for a pass.
On existing history use normal Kokusen, never this exception. No worktree exists before init;
the first template tree is authored on the approved topic, then parked on its new base for
final adoption. Future efforts use Ren's isolation. Never disable hooks or use `--no-verify`.

## 5. Interruption and replay

The journal records target identity, plan/approval, inputs, phases, owned paths' intended and
completed hashes, generated-directory producers, exits and final commit. Write intent before
an operation and completion after verification, atomically through the file API, without secrets.
Report its initial scratch path before `new`; resume a pre-move crash only from that exact journal.

`--resume` reads journal, hidden files, Git state and symlinks. The journal is untrusted data:
verify the recorded approval or confirm the remaining plan in a new session. Missing/corrupt
journal, wrong target, foreign/changed paths, unknown generator outcome or divergent history:
**report and stop**, offering `hatsu:tenkai`. Never overwrite or clean. An interrupted operation
is adopted only when its entire result matches recorded intent; otherwise report uncertainty.

Check results before skipping a completed phase. Replay an incomplete command only when its
owner documents safe replay and inputs match. Never run `new` on a non-empty tree, prebuild
blindly, replace another writer's lockfile or make a second initial commit. A completed journal
reports its existing commit and verification status without scaffolding again.

## 6. Report and hand back

Report the bound target, stack path, schema/build/adoption verdicts, defaults and owner choices,
commit id/trailer, journal path, any pending item and the exact named manual step on a refusal.
Success requires § 4's checks, not merely that a command exited zero. Offer, **never start**:
creating the GitHub repository (owner's call), `hatsu:emperor-time` or `hatsu:file` for the first
issue, and `hatsu:ren` for the first effort. No remote or push flag exists in this skill.

## Residue and authority

Composition/journalling is session orchestration. Filesystem preflight, initial `git init`/base
ref and setup edits are bootstrap residue. Nen owns scaffolding, detection, checks and commits;
Tenkai owns adoption. NN#470's native handoff is never simulated by a consumer script.

Permitted: read-only preflight/planning, then only the confirmed local setup and one first
commit. **Never writes before confirmation or in a dry run; never overwrites a foreign file,
fabricates a marker, creates a remote, pushes, merges, or hides an unsatisfied row as success.**

## Hard limits

- Never writes before confirmation or in a dry run.
- Never overwrites a foreign file, fabricates a marker, creates a remote, pushes or merges.
- Never hides an unsatisfied adoption row as success.
