---
name: hanten
description: Review a branch adversarially before its PR. Use for hatsu:hanten [for <scope>], an explicit review request, or Mukai’s review step. Classify scopes, raise budgeted reviewers, and settle findings with fixes or cited pushbacks.
---

# Hanten — adversarial review

**Mode**: authored nature; standalone or `mukai` step 2.

## 1. Invocation

```
hatsu:hanten [for <scope>] [against <base>]
```

```bash
nen parse hanten \
  --grammar "for [<scope:code|ui|security|architecture|performance|release|surfaces|economics|all>] against [<base>]" \
  --line "<the invocation minus hatsu:hanten>"
```

Bare is never parsed (zheref/nen#366). `against <base>` overrides P3 (STANDALONE-ENTRY.md § 3). `all` raises every scope; `for` narrows.
Unknown scope (exit `2`): ask with the nine. Missing input: WORKFLOW § 4.

**Fail-closed cycle ledger:** `.nen/hanten/<branch-slug>.cycle.json`; `decide`/`record`/`show` refuse its absence.
Every entry first runs `nen review ledger ensure --repo <path> --branch <branch> [--pr <n>] --json`:
`opened` (say so) or `present`; other exits: [WORKFLOW](../../../docs/WORKFLOW.md) § *The review ledger's exits*. Exit `4` is a lost ledger, recovered **in this turn**
(WORKFLOW.md § 4): a first cycle needs the picker's confirmation for
`recover-first <same args> --confirmed-first-cycle`; prior reviews restore their counts. Unknown history is
G5 naming the restore path; headless or refused stops. **Never fabricate review history or reset a budget.**

## 2. Classify — by path, then by content

```bash
nen review scopes --base origin/<branch.base> --repo <path> --json
```

**Raised scopes, personas, tiers, budgets and paths come from that document** — the
target's own `review.scopes`, over `<base>...HEAD`. Exit `1` (no `review` block): Tenkai configures
`review.scopes` and classification re-runs (`missing-configuration`), never a review skipped; exit `2` a
malformed block or unresolvable base.
**`unclaimed` paths are named**; Nobunaga's tier swap is WORKFLOW.md § 2 → `review`: say which tier ran.
If the PR base tracks `scripts/trusted_guard_preflight.rb`, its absence here is G5. When present, run it
with `--base-ref <PR-base>` before review; red names the two-step landing (docs/GATE-CONFIGURATION.md).

**Paths cannot raise these; hanten raises them by content** (HA#73): a diff touching a `## 0.` section,
**any table that routes control flow**, or its fall-through raises a **totality pass** on `architecture`
(every reachable input state matches exactly one row, the fall-through named), **Chrollo's**; absent or
unraisable, a § 3 gap; spent, § 2b's `skipped-exhausted`. A **consumer** diff touching `.github/workflows/**` raises `security`, never waived. A diff matching `docs/ECONOMICS.md` § 1's content
rows raises `economics` (**Leorio's**) with no path. The `surfaces` scope (`surfaces/**`,
Phinks) runs its two guards first, handing him their output: `"$hatsu_root/scripts/surface_link_check.sh" <path>` and
`"$hatsu_root/scripts/surface_mirror_check.sh" <path>`, `<path>` the checkout under review. **A
content-raised persona joins § 2b's `--applicable`; print the classification before raising anyone.**

### 2a · The security scope's deterministic rows, before Feitan reads

Hanten runs Feitan's table (`docs/personas/feitan.md`: the row by `stacks`; Node's lockfile from `packageManager`, to
OSV) and hands him the output. **A row that cannot run is not scanned, never clean**; values are
`$hatsu_root/contracts/scans.json`'s.

## 2b · Budgets — one effort, one ledger

**A Hanten invocation is not a new review budget**: remediation, a resumed session, a later `ren` turn
or `mukai` re-entering continue the same cycle. **An effort is a branch PLUS its pull request**
(ROSTER ruling 9 R2) — keyed `<branch-slug>`, then `<branch-slug>-pr<N>`: a new PR number is a fresh
ledger, budgets full. **Hanten opens the PR-keyed one itself, once** (`init … --pr <N>` before the first `decide`;
present → never re-`init`, exit `2`); the branch-only ledger is then unread. **Each scope's maximum is its own `budget`, per effort, never per session or repo** (ruling 2026-09-28),
counted by the ledger; **one persona, one budget** (his smallest): two of his scopes
raised together are one raise.

```bash
nen review ledger decide --repo <path> --branch <branch> [--pr <N>] --json \
  --applicable <csv of personas the classification raised>
```

**Raise only `raise[]`'s personas.** A returned reviewer, raised or adapted, is `record --outcome
ran`, a budget skip `--outcome skipped-exhausted`; either misused, exit `2`. **A spent reviewer meeting a new head gets one bounded delta pass**: the diff since its last head, both
named; `used` never passes the cap. Record `delta` only after the 0.31 pin is on main and every
participating runner bootstrapped 0.31.0. Until then, retain the bounded review separately; write no delta row.

## 3. An unread persona is a **gap**

Check the routing file `claude/agents/<persona>.md` and the surface's agent registry for
`hatsu:<persona>`. Before declaring it raisable, read the complete installed
`docs/personas/<persona>.md` and `docs/personas/_review-preamble.md`; either unread is a gap.
Supply both absolute full protocol paths to the reviewer; a routing stub is not the protocol.
Raisable → raise; present but unraisable → § 7 adapter, disclosed as weaker (`"adapted": "…"`).
Absent → gap: name the persona and raising paths; this scope is unreviewed.
**Never an examiner** (`satotz`, `lippo`, `buhara`, `bisky`; HR-23): a gap.

## 4. Reviewer execution

Claude Code: parallel Agent reviewers, one per scope; `subagent_type` `hatsu:<persona>`,
description **`hanten · <persona> · <model alias>`**, model `models.<surface>.<tier>` from scope
(WORKFLOW § `models`; omit if persona-pinned), `isolation` **omitted**. Prompt: checkout, scope,
base, raising paths, quoted closing issues, § 5's shape, **absolute full persona and preamble paths** (ECONOMICS.md
too for `economics`), *"do not request a worktree"*, the host block (WORKFLOW § *The host block a delegate brief carries*), `Heavy turn: withheld`, no wait block, ten § 2's pinned `nen: <path>` before every
block: **no inherited `PATH`** (HA#107). Unresolvable: Nen checks **unread**; reviewer declares failures.

```bash
git -C <target repo> rev-parse HEAD refs/heads/<branch>   # quote both
nen wc worktrees --repo <target repo> --json
git -C <target repo> worktree add --detach <core>/.nen/worktrees/<surface>/hanten-<persona> HEAD   # one per persona
```

Observed worktree refusal (HA#218; ROSTER 2026-10-13): disclose **read-only** review at printed HEAD.
**On return, compare both refs to printed SHAs; run
`"$hatsu_root/scripts/branch_authorship_check.sh" --repo <path> --base <printed HEAD> --require-agent <responsible-persona>`**,
never piped. Moved ref or a commit in the range: G5, named, never built on (HA#170); `2`: quoted wiring stop.
**Before raising, Hanten runs fixtures once per head** (HA#208): lanes mapped by changed paths
(WORKFLOW § *The local verification gate* step 3; prose-only: `lanes: not applicable`),
`nen shu test --repo <path> --lane <lane> --effort <branch>` inside `nen phase` (WORKFLOW § *The effort's ledgers*).
Brief each lane's SHA, command, exit: `0` handed over; `1` red, carried; `3`/`4` `not run`,
reason quoted; `2`/`5` wiring stop (kurapika.md). Reviewers rerun only a differing head, named;
an omitted lane runs or is unread. Not-run is never clean (§ 2a).
**Before returns**: scopes, personas, gaps, `used`/`max`, lanes.
**On each return**, `nen usage record --effort <branch> --surface <s> --dial <level>
[--model <reported-model>] --source "<source>"` with WORKFLOW's counts or `--not-reported` (HA#100).
Sources (`<readout>` includes `counters unavailable`, never empty):

| Pass | Source |
|---|---|
| Initial | `hanten § 4: <persona>, <readout>` |
| Round | `hanten § 4: <persona> round <n>, <readout>` |
| Delta | `hanten § 4: <persona> delta since <sha>, <readout>` (`sha`: prior reviewed head, 7–40 lowercase hex digits) |

Delivery accepts historical `<persona> delta, <readout>`; new deltas name the prior head.
Malformed usage refuses with row and forms; never invent counts. **Before control returns, the
provenance check** (WORKFLOW § *The effort's ledgers*, also served IDs; HA#542): a failure stops the run; no ledger
is hand-edited.

## 5. Finding shape

**Every reviewer returns findings in one shape; hanten records nothing else**:

| Field | What it must carry |
|---|---|
| `rule` | **a rule id** (`UX-3`, `SEC-…`, `ECON-4`, a WCAG SC, a HIG reference, `<CODE>#<N>/AC-<k>`, `CON-{n}`, `HR-{n}`, `PRS-<letter>` medium and pushable), never a bare preference |
| `severity` | `critical` \| `high` \| `medium` \| `low` \| `nit` ([Hisoka's ladder](../../agents/hisoka.md)) |
| `path`, `line` | where, exactly; no location is a note |
| `evidence` | **what was observed or measured**, a number with its method; never the rule restated |
| `proposedFix` | what would settle it, proposed, never applied |

The ignored record, `<reports.dir>/hanten/<branch-slug>.json`, copies
[`contracts/hanten-findings.example.json`](../../../contracts/hanten-findings.example.json)'s shape (HA#549); a pass
not raised (§ 3) or not returned is a `not-raised` scope naming its `gap`. Leorio returns his report
(hanten appends delta passes, ECONOMICS.md § 5); on canon prose Chrollo's holds PR-SECTIONS' `PRS` rows. **Hanten writes discovery**;
Kurapika applies `docs/DISCOVERY.md`.

## 6. Settle findings

| `state` | When | `detail` carries |
|---|---|---|
| **`fixed`** | the change was made | what changed, where |
| **`pushed-back`** | the finding does not hold | **a cited reason** — the rule misread, an unseen constraint, a contrary measurement, a ruling by its HR row or, before its row lands, its `R-…` record (WORKFLOW § 4); never "disagree" or "out of scope" alone; never on a `CON-` or ruled `HR-` rule (HR-337), critical by shape: fixed or deferred to a named amendment PR (HR-10) |
| **`deferred`** | it outlives this branch | the tracked item, or its durable `pending` record. An untracked deferral is `unsettled` |

Before it advances, run `node "$hatsu_root/scripts/hanten_findings_check.mts" "<findings-record>"
"$hatsu_root/docs/ROSTER.md"`; `1`: record/finding; `2`: unread.

**A push-back is an argument, not a veto**. Every disposition reaches the PR body through
`shibari`; a `fixed` one is proved by `iteration.checks`, one editing a dieted
file quotes its `prose_size_check.sh --headroom` line (HA#119). **A finding
is work, not a gate.**

**An unsettled finding is a G5** (`nen/decisions.json` row `unsettled-finding`, `CON-47`), only when no
disposition is choosable without the maintainer: record it, what was tried,
the alternatives, and stop in `jutaisho` § 4's shape.

**One bot round is requested after hanten settles** (`sharingan` § 6).

## 7. Other surfaces

Elsewhere **PROCESS.md § Surfaces and pickers** holds: the worker at the scope's tier, a repo copy,
§ 5's shape, the pinned `nen` by absolute path, or none where the worker carries it (preamble § 2).

## Residue and authority

Residue: § 4's raw `git` (PROCESS.md § *Residue and owned dependencies*).
Preamble § 7 is every reviewer's refusal list. **Hanten may** read the working copy, raise reviewers,
write the findings record, Leorio's report and the ledgers, edit the working copy to settle a finding,
and render the stop; **nothing else** (PROCESS.md § Authority every phase shares).

## Hard limits

- Never reports a scope reviewed without its persona and the preamble, or improvises a persona.
- Never raises a subagent on the frontier tier, untitled, over a persona's pin, into the working copy
  (§ 4's fallback aside), or with `isolation: "worktree"`; never an exhausted reviewer.
- Never skips a scan or guard row silently, calls a not-run row clean, or waives the workflow gate.
- Never records a finding missing `rule` or `evidence`, lets a reviewer file an issue, leaves one
  undisposed, re-grades a severity away (no G5 option), or accepts an uncited push-back.
- Never presents an in-session pass as a raised reviewer, by-hand work as a verb's output, or an
  unrecorded spend as recorded.
