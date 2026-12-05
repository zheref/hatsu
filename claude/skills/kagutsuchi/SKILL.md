---
name: kagutsuchi
description: Send a build to a declared NON-PRODUCTION destination by running the repository's own `deploy` row through `nen shu deploy --target <name> --run`, behind a freshness gate — and, ONLY when the latest archive is not a build of the trunk's tip, run hatsu:susanoo first in a clean worktree at origin/<branch.base> with the maintainer's own gitignored files copied from core. Use ONLY when the maintainer invokes hatsu:kagutsuchi [<target>] or asks in their own words to upload this. The target is typed, or nen/workflow.json → deploy.defaultTarget; neither is asked as free text. The plan is printed always; sending happens only on that call — typed, or a futon `then` step on the advance go — never proposed. Production and the stores are hatsu:mugetsu at G3.
---

# Kagutsuchi — one build, one named destination, on your word

**Nature: Emitter**, **Transmuter** for § 3b's worktree. A build leaving this machine is a release act.

> **Show me exactly what would be sent and where, prove it is the build of this tip — build me one
> if it is not. Then, because I called for it, send it — once.**

A **human call, per target**. Plugin root and the declaration gate by role:
[PROCESS.md](../../../docs/PROCESS.md) § *Authority every phase shares*.

## 0. Standalone entry

Reached from a composite, skipped, and the composite says it holds it
([`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md) § 4). Cold: **P1**; **P2** inside
§ 3's plan; **S2**, the target typed or `deploy.defaultTarget`, its source said (§ 1); the artifact's
commit is § 3a's gate.

## 1. Invocation — and who is allowed to say it

**P1 — this run opens with `hatsu:ten kagutsuchi`** ([`ten`](../ten/SKILL.md) § 6 catches up this phase's
missing prerequisites under its own name; the phases this run calls skip theirs).

```
hatsu:kagutsuchi [<target>]
```

**`<target>` is a key of `nen/contract.json` → `project.targets`, and the call is the
authorization.** Two sources, **and the report says which** (§ 5). **Typed**: the maintainer's word,
never a near-match; not a declared key → **refused**, naming the declaration PR and the keys. **Omitted**: `nen/workflow.json` → `deploy.defaultTarget` ([`WORKFLOW.md`](../../../docs/WORKFLOW.md)
§ 2 → `deploy`; ruling 2026-09-29, HA#146), read in the checkout the send runs from (§ 3b), **one
row per state** — `null`/absent → **asked as free text** (`missing-maintainer-choice`, recorded through `nen stop answer`), the keys
listed, none starred; a declared key passing § 2's two checks → the target;
a declared key failing either check → **refused, never asked**; no declared key → **refused**, naming the declaration PR;
not a string → `missing-configuration` by pointer. **`--target` is always passed to `nen shu deploy`
explicitly.** **A call is the stop** — no confirmation, no options: the plan (§ 3), the gate (§ 3a),
a build only if owed (§ 3b), the report (§ 5).

- **No agent prompts for it**, **no composite calls it on its own authority** — a
  [`futon`](../futon/SKILL.md) `then` step reaches it only on the **advance go**
  [`mugetsu`](../mugetsu/SKILL.md) § 3 defines — **a recorded delegation is NOT the call** and **a
  subagent never self-authorises**: without the call it prints the plan, says it has none, and
  stops. **One call, one target, one send, quoted verbatim.**
- **It calls nothing but the verb, its gate and, only under § 3b, [`susanoo`](../susanoo/SKILL.md)**;
  never [`mugetsu`](../mugetsu/SKILL.md).

## 2. The parameters, and where they come from

| Value | File → key |
|---|---|
| The destinations: what they append, require, and why | `nen/contract.json` → `project.targets.<name>` → `args`, `requiresEnv` (names, § 5), `why`, `unsupported`, `nonProduction` |
| What `deploy` runs, and in which lane | `project.verbs.<lane>.deploy`; `project.defaultLane` or `--lane` |
| Whether this host may, and what must be true first | `project.hosts`; `project.preconditions.<lane>` (asserted, never performed) |
| Whether to tag what was sent, and with what name | `nen/workflow.json` → `tags.deploy.<target>`, `tags.identity.nameFrom` (§ 4a) |
| The target when none is typed; the archive's commit | `deploy.defaultTarget` (§ 1); `nameFrom` line 2 (§ 3a) |
| § 3b's trunk and copies | `branch.base`; `project.fromCore[]` (WORKFLOW § 3) — **read from core**; the rest from the worktree |

**Non-production is `nonProduction: true`, failing closed** (zheref/nen#300; `nen schema check`
validates it): absent or `false` is production, [`mugetsu`](../mugetsu/SKILL.md)'s at **G3** (row
`release-go`), refused here, typed or default; **a default's `why` must also read
non-production** (HR-289), a second fail-closed check; else the `why` is quoted, never read as the flag.

## 3. The plan — printed always, before anything

```bash
nen shu deploy --repo <path> [--lane <lane>] --target <name> --dry-run
```

The `target:` line, the host row and every precondition
([PROCESS.md](../../../docs/PROCESS.md) § *Running a declared verb*). **Write
`--dry-run`** though the bare form is read-only; **what is sent is what was shown.**

### 3a. The freshness gate — before `--run`, every time

**What reaches testers matches a known commit at the trunk's tip** (HA#146: a 95-commit-stale
archive was one green `--run` from TestFlight). After the plan:

```sh
"$hatsu_root/scripts/send_freshness_check.sh" --repo <path>   # [--base <branch>]; default branch.base
```

**Exit `0`** — `fresh` — prints § 5's four lines; § 4 sends from here. **Exit `3`** (no
`tags.identity`): tree clean, § 4 sends from here, § 5 reads `unverified`. **Exit `2`** naming a dirty tree, no archive, a build SHA **not `HEAD`** or **not
`origin/<base>`'s tip** (both SHAs named) is **row `stale-send`: § 3b rebuilds,
never a send from here, never a question**; exit `2` on a malformed `nameFrom` (a symlink,
out-of-tree, a bad SHA) is a declaration defect — **stop**.

### 3b. Fresh build — clean worktree at trunk tip, only when owed

**Ruling 2026-09-29 (HA#146):** run susanoo for a fresh build only when the latest build is not at
the target branch's tip.

Read core and swap, then preview:

```sh
nen wc worktrees --repo <path> --base <branch.base> --json
nen wc worktree --repo <path> --name kagutsuchi --base <branch.base> [--copy-from-core <path>]... --dry-run --json
```

`core` supplies copies; a non-null `swap` (active `amenotejikara`) refuses. From core's
`nen/contract.json` → `project.fromCore[]`, repeat `--copy-from-core <path>` in order (none if absent),
then rerun without `--dry-run`.

Exit `0`: one detached `<core>/.nen/worktrees/kagutsuchi` at `origin/<base>`, every copy, and
`created` | `reused` (idempotent) | `moved` | `recreated`. Exit `2` refuses; exit `1` is a Git/write
failure: quote and stop. Copies are **from core only**, untracked, ignored, regular and contained;
nothing is synthesised. Edited retired copies are kept; output includes `coreIgnored`, `copies`,
`removed`, `kept`. Run [`susanoo`](../susanoo/SKILL.md) `--repo <worktree>` (`## 0.` held here),
§ 3a again there, then § 4 there — *rebuilding in
`<worktree>`*, said. **Never archive or deploy in a checkout § 3a refused.**

## 4. The send — only on the call, only that target

```bash
nen shu deploy --repo <path> [--lane <lane>] --target <name> --run
```

`--run` is a second, independent flag — **no single-flag path to acting**. Run it **once**; on a
failure read § 5, fix the named fact and re-run under the same call.

### 4a. The distribution tag — OPT-IN, and only after the send succeeded

A repository may ask for what was sent to be tagged by declaring `tags.identity.nameFrom` (the identity, then the build SHA; [`susanoo`](../susanoo/SKILL.md)
§ 5a) and `tags.deploy.<target>` (whether, and whether pushed). **Every check and the cut live in
[`scripts/dist_tag.sh`](../../../scripts/dist_tag.sh)** — its header is the contract — run **only
after a green `--run`**, the target in a file ([PROCESS.md](../../../docs/PROCESS.md) § *Escaping the
maintainer's words*):

```sh
"$hatsu_root/scripts/dist_tag.sh" --repo <path> --target-file "$target_file" [--dry-run]
```

**Exit `0`** cut; **`3`** not declared; **`2`** refused (including no published `v<digit>…` release tag
on or before the built commit, which nen 1.0 needs as `--previous-tag`); **`1`** `nen tag cut` refused — **its reason
stands**. A rejected `--push`: delete the local tag, **verified absent from `origin`**,
re-cut. **A tag refusal never unsends anything.**

## 5. The refusals, credentials, and the report

Codes per `docs/personas/kurapika.md` § *The `shu` verbs*; **a seat beats a typo**.

| Exit | Fact | Reaction |
|---|---|---|
| `1` | the deploy tool ran and **failed** | relay its output and **the destination's state — or that you do not know it** |
| `2` | `--target` naming no declared destination | **refused** (§ 1), the declaration PR named, the keys shown — **never a near-match** |
| `2` | `--run` with `--dry-run`; an unsatisfied precondition or `requiresEnv` variable | fix the wiring; the plan **still prints, the failing rows `FAIL`** |
| `3` | **unsupported host** | **G5.** Name the hosts the declaration allows and stop — never retry |
| `4` | **a seat**, or the target declares `unsupported` | quote it verbatim and stop |
| `5` | the program could not be started | `nen shu tools --repo <path>`; relay the remedy |

**Credentials are asserted, never handled**: nen checks each `requiresEnv` **variable** is set without
reading it; this skill never reads, prints or asks for one. An unset one is exit `2` with
its **name**.

**Then one block, stop**: the target, **its source** (`typed` | `workflow.json →
deploy.defaultTarget`; the typed answer where § 1 asked) and its `why`, the lane, the argv from the
`--dry-run` report, **§ 3a's four lines** (built SHA, `HEAD`, `origin/<base>`'s tip, `fresh` |
`unverified`), **§ 3b's block where it ran** (core, tip, worktree state, `copied:` lines, susanoo's
artifacts) or *no rebuild owed*, whether `--run` was passed, each exit
code, **the maintainer's call quoted verbatim**, and **one tag line** (cut, refused with nen's reason,
or not declared). **Re-render the turn
report**, the upload in **01 Accomplished**, and **say nothing about what is next.**

## Residue

**Exit `1` says nothing about the far end**, **nothing records the authorisation** (no
per-run log, zheref/nen#91), and **§ 3a, § 3b and the default's choice are Hatsu's** — two scripts, and
a key nen validates, never acts on; § 3b predates `nen wc worktree`; a per-stack default is nen's to add
(PROCESS.md § *Residue and owned dependencies*).

## Authority and hard limits

- **Permitted, only on the maintainer's own call:** the plan for any declared target; § 3a's gate;
  § 3b's worktree, copies and `susanoo` **when § 3a says the archive is not the tip's**; `nen shu
  deploy --target <that target> --run` **once**, to a non-production destination; § 4a's tag after
  a green `--run`.
- **Not permitted:** `--run` for production or a store (`mugetsu` at **G3**); `nen shu release`; a
  GitHub Release; a merge, PR, label, commit or push; an edit to a declaration to make a line work;
  **any push or tag other than § 4a's**; a rebuild when § 3a read `fresh`; `susanoo` or the send in a
  checkout § 3a refused; a `--discard`, or a copy from any checkout but core.
- **The call is one send wide, ends with the run, and is never authority for another target.**
  `nen shu deploy`'s exit `3` is the one **G5** it raises (§ 3a's `3` is *unverified*, not a stop).
- **Never runs unasked, prompts for itself, runs from a composite on its authority, or treats a
  delegation as the call**; **never picks a target** (§ 1's rows, nothing else).
- **Never sends past § 3a** — a stale archive is rebuilt (§ 3b) or refused, never sent and tagged
  later. **Never sends to production or a store, or what it did not show**; **never reads, prints, exports or asks for a credential**; never
  retries exit `3`, routes around a seat, sends twice, or claims a send it did not read.
- **Never tags an undeclared target**, composes a tag name, tags after a plan-only run or a failed
  send, re-tags, or routes around a tag refusal; a green send is not a cut tag, and **G3** still
  needs its own go.
