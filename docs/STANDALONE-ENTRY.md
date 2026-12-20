# Standalone entry — how a skill starts from a cold checkout

**This file is the authority on what a skill does when nobody called it.**
[`WORKFLOW.md`](WORKFLOW.md) is the authority on the loop; [`ROSTER.md`](ROSTER.md) on who exists;
this one covers the single question neither of them answered: *what happens when the maintainer types
a phase's name into a working directory that no composite is holding.*

> **Redaction notice.** Where this file names a repository that is not public, the name is a stable
> placeholder — see [`PUBLIC-REDACTION.md`](PUBLIC-REDACTION.md).

---

## 1. The problem this closes

Hatsu's phases were authored **from the inside out**. `breath` was written as *step one of `ren`*,
`kokusen` as *step three*, `byakugan` as *the coverage step of `mukai`*. Each one is correct in that
position and each one reads its surroundings from a caller that, in that position, always exists.

The maintainer does not always work that way. Work gets done in the IDE. Work gets done by an agent
in a session that never named a phase. Then the maintainer looks at what they have and wants
**one** phase run over it — verify this, review this, test just what I touched, report on this.

At that moment the phase is standing in a working directory in an **arbitrary** state, and the four
things it was built to inherit are not there:

| # | Inherited state | What it looks like when a phase is called cold |
|---|---|---|
| **S1** | **The turn / effort boundary** — "what this turn changed" | There is no turn. No base was recorded, so *changed* has no referent |
| **S2** | **A mandatory argument the caller always supplied** — a lane, a target, a PR number | The grammar refuses, correctly, and the maintainer is left with a refusal instead of a run |
| **S3** | **A position in an order** — "first turn of a `ren` loop", "after `mukai`'s review step" | The signal that decided a branch of the protocol does not exist, and the default reading is usually the wrong one |
| **S4** | **An artifact a predecessor created** — the Hanten cycle ledger, a pushed branch, an open PR | It is absent, and absence reads as *exhausted*, *nothing to do*, or a crash. **Only the phase that owns an artifact may create it** — a phase that finds one missing routes to that owner and never fabricates it. The branch ledger has two documented openers: `breath` § 3b for a branch it cuts, and `hanten` § 1's `ensure` for a branch it did not, only when no trace of an earlier ledger survives (zheref/hatsu#169); the PR-keyed one is `hanten` § 2b's |

**A skill that cannot answer S1–S4 from the checkout in front of it, or ask for what it cannot
derive, is not a skill the maintainer can reach.** That is what this contract fixes.

---

## 2. The two rules that bound it

**Rule 1 — every skill is reachable alone.** A phase named in
[`claude/skills/`](../claude/skills/) can be typed by the maintainer into any checkout, in any state,
and will either run or say precisely which fact it needs and ask for it — through the picker (as
free text where the value is the maintainer's own word), then setting up any missing configuration on
the answer and resuming ([`WORKFLOW.md`](WORKFLOW.md) § 4 *Ask, set up, continue*); it never
ends on a refusal the maintainer has to retype around. *It does not matter that it
was authored as somebody's step.*

**Rule 2 — no skill is ever indefinitely independent.** Standalone entry is an **entry**, not a mode.
A skill is a **wireable** unit: the same run must be identical in what it does, never in what it may
authorise, whether a composite called it or the maintainer did (who typed it decides only whether a
gate is crossed), and a standalone run therefore:

- **absorbs no later phase.** `kokusen` called alone still does not push. `hanten` called alone still
  does not open a PR. Filling in for a caller that is not there is how a phase becomes a composite
  nobody ratified.
- **creates no standing authority.** Nothing derived in § 3 survives the run. The next invocation
  re-derives it. A go, a grant, a gate crossing, a delegation — none of these are ever a by-product of
  starting cold.
- **crosses no gate the wired run would not cross.** Standalone entry moves no gate. The maintainer
  typing a gated skill's name is the maintainer crossing that gate, as with `aka`; an agent typing it
  crosses nothing. `mugetsu` standalone is still `G3`; `aka` standalone is still the maintainer's call alone.
- **ends by naming its successor** (§ 6), so the maintainer can wire the rest by hand or hand it to
  the composite that owns it.

**Rule 2's corollary, on agents.** An agent invokes a skill **only where that skill's own contract
names it as an invoker** — `hanten` raises reviewers, `en` hands to Illumi, `third-hand` runs as
Netero. Standalone entry widens the set of people who can *type* a skill; it widens the set of
**agents** that may *call* one by exactly nothing.

---

## 3. The preamble — five steps, in this order, before the skill's own § 1

Every skill that carries a **`## 0. Standalone entry`** section runs this first when no composite is
holding the run. A skill running *inside* a composite skips it entirely: the caller already
established every one of these, and re-deriving them is how two answers to one question appear.

**P1 · Warm up.** [`hatsu:ten <phase>`](../claude/skills/ten/SKILL.md), unconditionally, with the
phase's own name so ten § 6 catches up that phase's missing prerequisites (ruling 2026-09-28) —
**a composite passes its own name** (`hatsu:ten mukai`), and ten prints P2's orient line itself before
its first change, so a phase reached through it reads that line rather than re-running the verb.
Hatsu's hard Nen dependency (`D10`) is satisfied by the composites before they reach a phase; a phase
reached directly has nobody to have done it. A `nen` call on an unwarmed host is the failure this step
exists to prevent, and it is fail-closed with auto-install.

**A phase that WARMS state, rather than merely reading it, runs at most once per EFFORT and is never
skipped when it is owed** — maintainer's ruling of 2026-09-18, amended 2026-09-28 (ROSTER ruling 9 R3:
the unit is the effort — this branch and its PR — not the session).
[`hatsu:breath`](../claude/skills/breath/SKILL.md) § 0 is the live case, and both halves bind: a
second run on a branch this effort already cut and proved is refused as a repeat rather than performed
as a no-op, whichever session asks, and an effort that never ran it is working on an unproven base.
**The guard is the checkout's own state, read**: `nen wc classify` and the branch's existence off the
fresh base say whether the effort was warmed, so a later session re-enters the phase and finds the
work already reflected in the checkout — which is what makes the second pass cheap instead of a
repeat. An artifact left behind by an earlier run is evidence of state, never a substitute for reading
the checkout.

**P1b · A phase that must prove a base proves it on a tree holding none of the effort** —
maintainer's ruling, 2026-09-18. Verifying a base *underneath* work already written produces a red
nobody can attribute: the base may have been broken all along, or the work may have broken it, and no
amount of prose settles which. [`hatsu:breath`](../claude/skills/breath/SKILL.md) § 0 is the live
case and the pattern is general — **preserve, prove, place, restore**:

| Step | What it does | The rule it carries |
|---|---|---|
| **Preserve** | `nen shu warmup --carry` (nen `0.13`): the stash includes untracked paths, **SHA captured and printed** | Addressed by SHA, never `stash@{0}` — that index moves; a conflicting restore leaves the stash in place and stops. Never `--discard`, never `reset --hard` |
| **Prove** | The declared checks against `origin/<branch.base>`, in an isolated worktree at `<core>/.nen/worktrees/<surface>/prove-<n>` (`WORKFLOW.md` § *Where worktrees live*) | The tree under test holds none of the effort. A red here is the base's, and it is a **G5** before anything returns |
| **Place** | The maintainer's commits replayed onto the proven tip | Through [`hatsu:ao`](../claude/skills/ao/SKILL.md): rebase when nothing is published, **merge when something is**. A published commit is never rewritten |
| **Restore** | The stash reapplied, still uncommitted | The working copy comes back. On any failure the stash is **not dropped**, and the SHA is printed with the recovery command |

**The guarantee this buys is one sentence: a red after the restore is the effort's.** That is not a
judgement call any more, and it is the reason the extra steps are worth taking. **A phase that cannot
complete the proof reports the base as UNPROVEN and stops** — an unproven base is exactly what this
exists to stop anybody authoring onto.

**P2 · Orient — read the checkout, never assume it.**

```bash
nen wc classify --repo <path> --json
```

Then state, out loud and in one block, before doing anything:

- the **branch**, and whether it is `nen/workflow.json → branch.base` (the trunk) or not;
- **dirty or clean**, with every uncommitted path listed when dirty;
- **commits ahead of the base**, and whether any of them are **published** (`git ls-remote`), because
  published-or-not is what decides rebase-vs-merge everywhere in this system;
- whether an **open PR** exists for this branch, where the skill's work depends on one.

This block is not optional decoration. It is the evidence for every derivation that follows, and the
maintainer reading it is how a wrong derivation gets caught before it costs anything.

**P3 · Establish the delta — the base is `origin/<branch.base>`, fetched.**

**S1's answer.** *Changed* means **changed against the freshly fetched remote trunk**, and it is the
union of two sets, both of which count:

| Set | How it is read |
|---|---|
| **committed delta** | `git diff --name-only origin/<branch.base>...HEAD` |
| **uncommitted delta** | `git status --porcelain` — staged, unstaged and untracked |

```bash
git fetch origin                                   # the ref must be current or the delta is a guess
git diff --name-only origin/<branch.base>...HEAD   # committed
git status --porcelain                             # uncommitted
```

**The default is the LATEST state of the trunk** — maintainer's ruling, 2026-09-18. `git fetch origin`
runs first, and the base is `origin/<branch.base>`. The **local** ref is used only where that fetch has
just proved it equal, which is the same commit by a shorter name and not a different rule. A local
`main` nobody fetched is never the base: it produces a delta that silently folds in other people's
work, and a phase that measures, tests or reviews that delta reports on a change set the maintainer
never made.

**The clause is `against <base>`, and it is now declared by every skill that reads a delta** —
maintainer's ruling, 2026-09-18, which closed this as a grammar question rather than leaving it open.
Observed live, by 2026-09-18 with no evidence file kept, at nen `0.10.0`, including the two-clause and enum-plus-base shapes:

| Relation | Clause | Skills |
|---|---|---|
| **A delta measured against a base** | **`against <base>`** | [`byakugan`](../claude/skills/byakugan/SKILL.md), [`kokusen`](../claude/skills/kokusen/SKILL.md), [`tsukuyomi`](../claude/skills/tsukuyomi/SKILL.md), [`kotoamatsukami`](../claude/skills/kotoamatsukami/SKILL.md), [`spiritual-message`](../claude/skills/spiritual-message/SKILL.md), [`hanten`](../claude/skills/hanten/SKILL.md) |
| **A branch brought up to date *from* a base** | **`from <base>`** | [`ao`](../claude/skills/ao/SKILL.md), [`murasaki`](../claude/skills/murasaki/SKILL.md) |

**Two prepositions, because they name two different relations**, not because the grammars drifted.
A delta is read *against* a reference; a catch-up pulls *from* a source. Unifying them would make one
of the two inaccurate, so each grammar keeps the word its own operation earns — and no skill documents
a clause `nen parse` would refuse, which is the defect this table replaced. Where a clause sits beside
another, it is one grammar with two optional anchored clauses (`on [<lane>] against [<base>]`,
`as [<variant>] against [<base>]`, `for [<scope>] against [<base>]`), each observed live, by 2026-09-18 with no evidence file kept.

**The resolved base is named out loud, every run, clause or no clause.**

**A fetch that does not happen is a stop, never a silent fall-back to the local ref.** *Latest* is a
claim, and only the fetch establishes it — so each of these **stops, names the condition, and offers
the `against <base>` clause as the explicit override**:

| Condition | What the skill does |
|---|---|
| `git fetch origin` **fails** (offline, auth, a dead remote) | Stop. Quote the failure. **Never** measure, test or review against an unfetched local ref, which cannot be known to be latest |
| The checkout has **no `origin`** | Stop, and say which remotes it does have |
| `origin/<branch.base>` **does not resolve** after a successful fetch | Stop, and name the base that was looked for |
| A **detached `HEAD`** | Classified and reported, never refused outright — [`hatsu:breath`](../claude/skills/breath/SKILL.md) § 3 is the shape |

**P5's declaration line asserts `(fetched <sha>)` only for a fetch that actually ran.** A phase that
prints it after a failed fetch has stated a fact it does not have, which is worse than the stop it
avoided.

**An empty delta is a finding, not a failure.** Say so, say what would make it non-empty, and stop
without inventing work.

**P4 · Elicit only what P2 and P3 could not derive.**

**S2 and S3's answer.** Derive first; ask second; **never default silently**. What can be derived —
a lane from the changed paths, a gate from the base branch, a target from the declaration — is derived
and **named**. What cannot is asked, through **the surface's own native option picker**, with the
derived recommendation **starred** and the evidence for it in the question — **never lettered options
in the reply** when that picker exists.

**[`using/README.md`](using/README.md) § *The four surfaces, compared* is the authority on which tool that is on each surface and what
flags it takes.** It is not copied here: a capability table reproduced in a second file is the shape
that goes stale the next time a surface adds a flag. Two Codex-specific behaviours are worth carrying
because they change what may be asked rather than how: `questions` is capped at **1–3** with
`isBlocking: true`, and **no *Other* option is supplied** — the client adds it. **Headless, or a
stripped tool set with no picker at all: do not proceed on a guess.** Say the picker could not run and
name the flag or clause that would have answered the question.

**Ask only what could not be derived.** A phase that interrogates the maintainer for four facts it
could have read off the checkout has moved the cost of the preamble onto them, which is the opposite of
what it is for. The question budget — per run, per picker call, and how a typed item counts — is
[`WORKFLOW.md`](WORKFLOW.md) § 4 *Ask, set up, continue*, step 2, stated once there (ruling of
2026-10-13, zheref/hatsu#175).

**A question is never asked twice in one run**, and a question the maintainer already answered in the
invocation is never asked at all — that is [`hatsu:kagutsuchi`](../claude/skills/kagutsuchi/SKILL.md)
§ 1's rule, and it generalizes: *asking again would be theatre*.

**P5 · Declare the entry, and say what is NOT running.**

One line, in the report and before the work:

> **Standalone entry** · no composite is holding this run · base `origin/main` (fetched <sha>) ·
> delta 7 files (4 committed, 3 uncommitted) · <what was derived> · <what was asked>

Then name the phases of the wired run that are **not** happening, because the maintainer's mental
model of the pipeline is the thing most likely to be wrong at this moment. `kokusen` alone is not
`ren`. `hanten` alone is not `mukai`. Saying so costs one line and prevents the class of mistake
where a maintainer believes a change has been reviewed, tested and reported because one of the three ran.

---

## 4. Where the preamble does NOT run

- **Inside ANY composite.** A composite establishes P1–P4 itself — **its P1 is `hatsu:ten <its own
  name>`**, so ten's catch-up runs for the composite, once — and the phase it calls **skips § 0
  entirely** and **says which composite is holding it**. [`hatsu:ten`](../claude/skills/ten/SKILL.md)
  § 6 holds `breath` and `ao` the same way. The condition is generic on purpose: a phase
  must not carry a list of its callers, because the list is what goes stale — `sharingan` naming only
  `en` while `build`, `futon`, `getsuga`, `backlog-loop` and `jujisho` all reach it is exactly that
  failure. **Both sides state it**: every composite that calls a `## 0.`-bearing phase carries the
  skip clause — `ren`, `mukai`, `en`, `build`, `futon`, `kazaana`, `kage-bunshin`, `kamui`, `hiraishin`, `dowsing-chain`, `getsuga`, `backlog-loop`, `tensho`,
  `jujisho`, `senkei`, `senkaimon`, `ten` — and every phase states the generic condition rather than a caller list.
  **The failure this prevents is a composite and a § 0 deriving the same value two ways**: a `build`
  run that passes `sharingan` a PR number must not have § 0 re-derive one from `gh pr list`.
- **In a skill whose grammar or reading is already total** — it resolves everything from its own
  arguments, the declaration, or the tree in front of it, and inherits no caller state at all.
  **Carrying a `## 0.` that says only that** — P1 still applies, and here is what the argument does not
  cover: [`hatsu:gyo`](../claude/skills/gyo/SKILL.md), [`hatsu:ao`](../claude/skills/ao/SKILL.md),
  [`hatsu:susanoo`](../claude/skills/susanoo/SKILL.md), [`hatsu:aka`](../claude/skills/aka/SKILL.md),
  [`hatsu:jutaisho`](../claude/skills/jutaisho/SKILL.md), [`hatsu:shibari`](../claude/skills/shibari/SKILL.md).
  **Total and carrying no `## 0.` at all**, because there is nothing for one to say:
  [`hatsu:pr-state`](../claude/skills/pr-state/SKILL.md),
  [`hatsu:backlog-state`](../claude/skills/backlog-state/SKILL.md),
  [`hatsu:bankai-handbooks`](../claude/skills/bankai-handbooks/SKILL.md) — read-only resolvers over a
  registry, which P1 reaches through whatever called them.
  [`hatsu:sharingan`](../claude/skills/sharingan/SKILL.md) is **not** in either group: its grammar is
  total, but its `## 0.` carries a real derivation (§ 7), because an omitted `#<PR>` is recoverable
  from the checkout.
- **In a skill deliberately bound to a caller.** [`hatsu:rasengan`](../claude/skills/rasengan/SKILL.md)
  authors what `ren` step 2 was asked for — the request is the input, and no checkout supplies it. This
  is **not** an independence gap: it is a phase whose whole contract is a relationship, and the honest
  answer when it is typed without a request is to ask for the request rather than infer one.
  **`rasengan` is the only skill in this class.** **`murasaki` is not**: typed alone it does its own
  step 1 — catch this branch up with the fetched remote base, resolving the mechanical conflicts and
  stopping at `G5` on a semantic one — which is complete work, and it declines only the phases that
  were never its.

---

## 5. The gates standalone entry never moves

**Standalone entry moves no gate** (§ 2, Rule 2): the maintainer typing a gated skill's name is the
maintainer crossing it, and an agent typing it crosses nothing. Four are worth naming explicitly,
because a cold entry is where each is most likely to be quietly re-read:

- **`G1` (`CON-4`) — product intake**, and **`G1-M`**, the mode label. A standalone run files nothing
  and labels nothing it was not asked to; [`hatsu:file`](../claude/skills/file/SKILL.md)'s own
  one-confirmation rule is unchanged, and `G1-M` is never applied by a phase that merely started cold.
- **`G2` — the merge.** It has no skill, and standalone entry does not give it one; the one merge an
  agent performs is [`getsuga`](../claude/skills/getsuga/SKILL.md) § 3a's own release proposal, through
  `nen pr merge --release-unit` (`ROSTER.md` § *Rulings of 2026-09-26/27/28*).
- **`G3` (`CON-6`) — publication.** [`hatsu:mugetsu`](../claude/skills/mugetsu/SKILL.md) is *already*
  standalone-only: no composite may reach it on its own authority — `futon`'s `then` chain only on the
  maintainer's advance go (its § 3, which from the ruling of 2026-09-28 is their call for `aka` and
  `mukai` too) — and no agent may propose it. Its § 0 adds
  **nothing** to what it may do — it only makes the preamble's orientation and refusals legible. The
  maintainer's own typed `hatsu:mugetsu [<target>]` is the go by name because the G3 row in
  [`ROSTER.md`](ROSTER.md) § *The human gates, and who may cross them* says so, with no version or target
  needed (ruling 2(a) of § *Rulings of 2026-09-26/27/28*: *"Mugetsu should always default to latest
  unpublished cut tag. It should never be mandatory, not even when called directly"*, clarified
  2026-09-30). A message in their own words saying to publish is the go too. Any other reach — scheduled,
  looped, headless, hook-injected, self-loaded or resumed included — prints the preflight and the plan
  and reports that it has no go (mugetsu § 0).
- **`G4` (`CON-7`) — canon and machinery, *in a canon repository*.** The gate is the repository's role,
  not the file's kind (maintainer's ruling, 2026-09-18 — [`ROSTER.md`](ROSTER.md) § *Rulings of
  2026-09-18*): it is the repositories `nen repo classify` reports as `role: canon` (`nen/repos.json` → `maintained_tools`; ruling 6 of 2026-09-27), whose product is the process,
  and a consumer repository's own `nen/*.json` or CI workflow is configuration standing at `G2`. This is
  the gate this document itself sits at, and the one
  a `## 0.` section is most tempted to cross by accident. **Standalone entry authors no canon.** A rule
  a cold run finds missing, a grammar it wishes were wider, a threshold it would rather not fail — each
  is a question for the maintainer through [`hatsu:file`](../claude/skills/file/SKILL.md), never a
  clause written into a skill in passing. A `## 0.` that widens a touched set, a budget, or a base
  clause has changed policy from inside a phase, which is the failure this bullet exists to name.

**A condition with an `autonomous` row in `nen/decisions.json` is resolved by its default from a standalone
entry exactly as from a wired one** — a dirty tree is carried, a cap's owed round is requested, a red
lint returns to rasengan — and the turn page names the row. **A G5 (`CON-47`) reached from a standalone entry is a real G5**: the `nen stop` banner, the report
link, lettered options with ⭐ on the recommendation, and the question through the surface's own
picker — [`hatsu:jutaisho`](../claude/skills/jutaisho/SKILL.md) § 4's four parts, all four. **And its
population never widens**: the G5 kinds a wired run would stop on are the same ones here, measured over
exactly the set the wired run would have measured.

---

## 6. The hand-back line — Rule 2, made mechanical

**Every standalone run ends by naming its successor**, whether or not it succeeded:

> **Next in the wired run:** `hatsu:<phase>` — <what it would do with this>.
> This run did not do it, and starting it is your call.

Where the successor differs by outcome, all applicable ones are named. Where the phase is terminal in
its own pipeline (`jutaisho`, `mugetsu`, `kagutsuchi`, `third-hand`, `rikugan`), **it says that instead** — the
terminal statement discharges this clause exactly as a hand-back line does.

**Naming is not offering, and where a skill's own prose forbids even the naming, its prose wins.**
[`hatsu:murasaki`](../claude/skills/murasaki/SKILL.md) § 7 is the live case: it forbids naming
`hatsu:aka` or `hatsu:mukai` *as a next step it is waiting on*, on the ground that a composite ending
that way converts a human call into a nudge. Its hand-back therefore ends at the state of the branch
and names neither. **A rule restated in two places drifts in one of them**, so this document states
the general rule and the skill states its own stricter one.

**It never offers to run the successor.** The five phases that are the maintainer's alone —
`aka`, `mukai`, the merge, `kagutsuchi`, `mugetsu` — are never prompted for, from a standalone run
least of all, because a cold entry is exactly where a prompt reads as *the pipeline knows what it is
doing* (`ROSTER.md` HR-42). `en` § 5's merge prompt is not such a prompt: it
presents a PR's link and merge line; its picker never carries the merge act; the maintainer merges outside the session (`ROSTER.md` § *Rulings of 2026-09-30 — En never merges*).
Nor are the two offers of the ruling of 2026-10-13: the wrap-up picker (`cleanup` · `cleanup` and `third-hand` ·
continue — [`cleanup`](../claude/skills/cleanup/SKILL.md) § 2) names no phase of the five, and
[`kazaana`](../claude/skills/kazaana/SKILL.md) § 6's one question after its tag collects the maintainer's own go
for `mugetsu`, form (4) of its § 0, rather than proposing it.

---

## 7. The skills that carry a `## 0. Standalone entry`

**Thirty-four do**, and they fall into two groups. The split is the useful fact: a reader asking *what
will this derive if I type it cold* needs the first table, and a reader asking *does P1 apply* needs
both.

### 7a · Fifteen whose `## 0.` derives state (S1–S4)

| Skill | What it derives cold | What it asks for |
|---|---|---|
| [`breath`](../claude/skills/breath/SKILL.md) | S3 — the starting state, then **preserve → prove → place → restore** (P1b): the base proven on a tree holding none of the effort, the commits replayed onto it, the working copy restored. Runs at most once per session | only where it would **rewrite a commit** — the plan with its counts. Stash-and-restore is not asked, being reversible |
| [`kokusen`](../claude/skills/kokusen/SKILL.md) | S1 — the delta; the scoped lanes the delta touches | which lane, when the mapping is ambiguous; the flagged files, as always |
| [`tsukuyomi`](../claude/skills/tsukuyomi/SKILL.md) | S2 — `--lane` from the delta | the lane; **or** offers to author the missing focused tests |
| [`amaterasu`](../claude/skills/amaterasu/SKILL.md) | S2 — the target, from the declaration | which target, only where the declaration leaves it open |
| [`kotoamatsukami`](../claude/skills/kotoamatsukami/SKILL.md) | S1 — the delta, hence the impacted suites | nothing, where the declaration is complete |
| [`byakugan`](../claude/skills/byakugan/SKILL.md) | S1 — the touched set against the remote base | nothing |
| [`sharingan`](../claude/skills/sharingan/SKILL.md) | S2 — the PR from the branch, when `#N` is omitted | which PR, when the branch has none or several |
| [`hanten`](../claude/skills/hanten/SKILL.md) | S4 — `ensure` opens a missing ledger only when no trace of an earlier one survives (a branch `breath` did not cut); a ledger with a trace (exit `4`) routes through Tenkai diagnosis and review-history inspection; recovers a confirmed first cycle with an audited marker or restores prior used counts. An unreconstructable prior cycle is a safety stop. S1 — scope classification, path-raised by `nen review scopes` and content-raised by hanten § 2 (a `## 0.` or routing-table edit is a totality pass). | whether this is the first Hanten cycle under this effort key when evidence cannot settle it; the review scope when the delta does not classify cleanly |
| [`spiritual-message`](../claude/skills/spiritual-message/SKILL.md) | S1 + S3 — turns and session context, read from git and the session | which variant, when it is not derivable |
| [`kagutsuchi`](../claude/skills/kagutsuchi/SKILL.md) | S2 — the target, from the invocation or, omitted, `nen/workflow.json` → `deploy.defaultTarget` (HA#146), the source said; the archive's commit, read as § 3a's freshness gate, and § 3b's rebuild through `susanoo` (whose `## 0.` it holds) only when that gate finds it stale | a target neither typed nor declared, **typed, never picked** (`missing-maintainer-choice`). **The call is the maintainer's** — typed, or a futon `then` step |
| [`mugetsu`](../claude/skills/mugetsu/SKILL.md) | nothing new — `G3` | nothing, except the destination, on the maintainer's own same-turn `hatsu:mugetsu` naming none where several are declared, typed. **The go is the maintainer's** |
| [`third-hand`](../claude/skills/third-hand/SKILL.md) | S3 — "this sitting", from the branch and any open PR | the harvest pick, as it always did |
| [`cleanup`](../claude/skills/cleanup/SKILL.md) | S3 — this sitting as third-hand resolves it, **plus every prior leftover the inventory encounters** (`nen wc worktrees`, the merged and closed PRs, the caches); P3's fetch runs, since merged is judged against the fetched base | the plan pick — one multi-select, deterministic rows pre-selected, proposed rows not, plus *none*; nothing removed before it |
| [`murasaki`](../claude/skills/murasaki/SKILL.md) | S1 — the base, hence the catch-up; conflicts classified before one is touched | only a dirty working copy, before git state moves |
| [`rikugan`](../claude/skills/rikugan/SKILL.md) | S3 + S4 — the scope, in its § 2 order: handed over by the composite that names it, typed, the objects the session's last completed workflow touched (read from that run's record), else the checkout (the branch's open or merged PR and the issues its body closes); **P1b is declined** (read-only) and **P3 is declined** — the subject is a state, not a delta, and `(fetched <sha>)` is never asserted. Terminal in its own pipeline: the hand-back line says so | the scope, as **free text**, only when neither the session nor the checkout yields one (`missing-argument`) — never the whole backlog by default |


### 7b · Twenty-one whose `## 0.` adds P1, orientation and expectations only

These inherit no caller state. Their `## 0.` says P1 still applies, states what their run does **not**
cover, and — for the two the contract used to mis-file — names why.

| Skill | What its `## 0.` says |
|---|---|
| [`gyo`](../claude/skills/gyo/SKILL.md) | Already total: lint reads the tree, not a delta. P1 only |
| [`ao`](../claude/skills/ao/SKILL.md) | Already total: `from <base>`, and § 3 reads the checkout. P1, and the base resolves against the **fetched** `origin/` ref |
| [`susanoo`](../claude/skills/susanoo/SKILL.md) | Already total, and § 1 says so — it runs inside `getsuga` **and** by name. P1, plus which commit and whether the tree was clean |
| [`aka`](../claude/skills/aka/SKILL.md) | **Always the maintainer's call**, never wired — a typed `futon` or `kazaana` line is that call for its own working branches, initial and maintenance pushes, scoped by destination (aka § 0, HR-20). P1, plus the unpushed/published boundary § 4 squashes on |
| [`jutaisho`](../claude/skills/jutaisho/SKILL.md) | Already total. P1, plus: a run that did nothing rings nothing |
| [`shibari`](../claude/skills/shibari/SKILL.md) | Already total, and both-ways by § 1. P1, plus the one cold precondition — the branch must already be pushed — and the rule that a missing evidence section says so rather than being filled |
| [`rasengan`](../claude/skills/rasengan/SKILL.md) | **Deliberately caller-bound** (§ 4): the request is the input. P1, plus *ask for the request, never infer it* |
| [`amenotejikara`](../claude/skills/amenotejikara/SKILL.md) | Already total: `--repo` names any checkout and nen resolves core. P1 — **required**, since `nen wc swap` and `nen wc worktrees` exist only from nen `0.14` — plus `status` first, so an active swap is seen before core moves |
| [`tenkai`](../claude/skills/tenkai/SKILL.md) | Adoption **is** its wired position — no composite owns it. P1, P2, P4 and P5 run; **P1b and P3 are declined explicitly** (a repository is diagnosed as it stands, so there is no delta and no base to prove), and `(fetched <sha>)` is never asserted. Asks only `--slug` when no `origin` resolves one |
| [`limbo`](../claude/skills/limbo/SKILL.md) | Typed, or reached from a canon release's fan-out — its wired position. P1 — **required**, since `nen canon pin` and `canon mirror --surfaces` exist only from nen `0.16` — P2 and P5 run; **P3 is declined** (the subject is the checkout's current mirror against the canon at its pin, not a change set); P1b applies to a sync through `breath` and is declined for `as check`. Asks only the surfaces the consumer has not declared, and a pin — **typed** |
| [`bakuryuha`](../claude/skills/bakuryuha/SKILL.md) | Already total: § 2 reads the surface first match wins (the body's marker, a Codex plugin-cache path, `$CLAUDECODE` with a host install) and **asks** when none holds, cloud session among the options; the install is read from the host. P1 **after** the update, from the new version's `ten` read from disk (§ 5) — the loaded `ten` would prove the pin this run replaces — plus the *before* row printed before anything moves |
| [`jusshin`](../claude/skills/jusshin/SKILL.md) | Typed — its wired position; no composite provisions runners. P1 — **required**, since the `nen runner` verbs exist only from nen `0.18` (a pool's `mode` from `0.19`) — P2 (`nen repo classify` for the target's gate, and `nen wc classify`), P4 and P5 run; **P3 is declined** (the subject is a host and a declared pool, not a change set); P1b applies to the preflight branch through `breath` and is declined for an `x 0` run. Asks the target, the machine code and the service identity **typed**, never picked (`missing-maintainer-choice`, ROSTER § *Rulings of 2026-09-30 — jusshin*); the pool and the count through the picker; the pool's mode only when a pool is declared (`missing-configuration`), and on an interactive plan computed by the identity itself the typed `--accept-daily-account` (jusshin § 3); the consumer code and the runner root are derived and stated, asked only when underivable |
| [`kuchiyose`](../claude/skills/kuchiyose/SKILL.md) | Typed — its wired position; no composite installs a CI tier. P1 `hatsu:ten kuchiyose` (nen `0.26`, zheref/nen#440: event lanes, `nen warmup --ci-registry`); P1b applies to the install branch through `breath` and is declined for `verify` and `--dry-run`; P2 (`nen repo classify` for the target's declaration gate, `nen wc classify`), P4 (two `nen parse` templates chosen by the literal first token `verify`) and P5, naming what is not running: the ceremony, the merge, a ruleset apply; **P3 is declined** (the subject is a repository's setup, not a change set). An unadopted target routes to `hatsu:tenkai apply` before anything is asked. The tier and the per-consumer rulings are one picker call under the human-gate row `ci-install-rulings` |
| [`classify`](../claude/skills/classify/SKILL.md) | Reached from `file` § 5 (and `build` § 2b from `v0.89.0`), or typed — both wired. P1 `hatsu:ten classify`; **P1b and P3 are declined** (the subject is an issue's text, not a delta); P2, P4 (the scope by its § 1 order, asked only where that order says) and P5, naming what is not running: no build, no direct, no commit, no merge |
| [`direct`](../claude/skills/direct/SKILL.md) | Reached from `build` § 2b, `ren` § 2, `file` § 5, or typed — all wired. P1 `hatsu:ten direct`; **P1b and P3 are declined** (no delta is read); P2, P4 (the scope by its § 1) and P5, naming what is not running: no build starts, no label moves |
| [`emperor-time`](../claude/skills/emperor-time/SKILL.md) | Typed — its wired position; no composite calls it. P1 `hatsu:ten emperor-time`; **P1b and P3 are declined** (the subject is an idea, not a delta); P2, P4 (the idea and the repository by its § 1; an empty line is the idea the session is discussing, stated back first; no idea derivable is typed, never inferred; the intake examiners read from Hatsu's `intake.challenger` map, OPEN-4 ruled by HR-23 … HR-38) and P5, naming what is not running: no build, no label beyond the filing's own, no commit, no merge |
| [`kido`](../claude/skills/kido/SKILL.md) | Typed, or reached from a port composite (`kamui`, `hiraishin` — zheref/hatsu#356, zheref/hatsu#357, shipped at `v0.126.0`) at a `port-drift` answer, then skipped. P1 `hatsu:ten kido`; **P1b and P3 are declined** (a ruling, not a delta); P2, P4 (the pair with both scenario slots enumerated and the ruling a first-anchored clause, stated back; the bare form is the ruling the session is discussing) and P5, naming what is not running: no build, no merge, no write to the canon checkout, no mirror |
| [`kamui`](../claude/skills/kamui/SKILL.md) | Typed — its wired position; `hiraishin` (zheref/hatsu#357) calls its §§ 2–4 and § 6's record and holds § 0 for them. P1 `hatsu:ten kamui`; **P1b and P3 are declined** (the subject is a source object; each repository's own `breath` runs inside `ren`); P2, P4 (the object by its § 1, two `nen parse` templates chosen by the literal first token; an empty line is the object the session is discussing, stated back first) and P5, naming what is not running: no merge, no repository creation, no build before the spec PR merges. It is also a composite and carries the § 4 skip clause for every phase it calls |
| [`hiraishin`](../claude/skills/hiraishin/SKILL.md) | Typed — its wired position; no composite calls it. P1 `hatsu:ten hiraishin`; **P1b and P3 are declined** (the subject is a merged PR, not a delta here; each repository's own `breath` runs inside `ren`); P2, P4 (the source and target by its § 1, two `nen parse` templates chosen by the literal first token; an empty line is the PR the session is discussing, stated back first; the target is the checkout's `origin` unless `to <CODE>` names another) and P5, naming what is not running: no merge, no second source or target. It holds `kamui`'s § 0 when it calls kamui §§ 2–4, and carries the § 4 skip clause for every phase it calls |
| [`dowsing-chain`](../claude/skills/dowsing-chain/SKILL.md) | Typed — its wired position; no composite calls it. P1 `hatsu:ten dowsing-chain`; **P1b and P3 are declined** (the subjects are source repositories; each spec PR's `breath` runs inside `ren`); P2, P4 (five `nen parse` templates chosen by the literal first token, flags in template order; a bare call is the family the session is discussing, stated back first; member tokens resolved against the invoking checkout's registry before the spec repository is located) and P5, naming what is not running: no merge, no repository creation, no build before a spec merge, no write outside the spec checkout's worktree and scratch, no product name in a public tree. It is also a composite and carries the § 4 skip clause for every phase it calls |
| [`book`](../claude/skills/book/SKILL.md) | Typed lookup. P1 root and version only, P1b and P3 declined. P2 project and plugin, P4 query, P5 read-only answer or proposal. Terminal. |
| [`jajanken`](../claude/skills/jajanken/SKILL.md) | Typed — Gon vibe entry on any `lifecycle.mode`, no flip. P1 `hatsu:ten jajanken`; P2; P4 the request; P5 vibe mode, PR optional. |
| [`godspeed`](../claude/skills/godspeed/SKILL.md) | Typed — Killua `mvp-local` entry. P1 `hatsu:ten godspeed`; Agent window; no PR/CI unless asked. After a local trunk merge, offer to push and push only on explicit yes. |
| [`mangekyo`](../claude/skills/mangekyo/SKILL.md) | Typed or offered after a fast-mode turn. Debug only; `nen debug launch` when the verb is present; Bankai IDE Canon fallback otherwise; Grok Build IDE mode. |
| [`senkaimon`](../claude/skills/senkaimon/SKILL.md) | Typed — its wired position; no composite calls it (zheref/hatsu#577). P1 `hatsu:ten senkaimon`; **P1b and P3 are declined** (the subjects are other PRs' heads, not a delta here); P2 on the consumer's core — its local checkout, never a scratch clone — with `nen wc swap --status --repo <core>` first, an active swap refused until `amenotejikara return`; P4 is § 1's parse, and P5 names what is not running (no merge, `--take`, deploy or push); the `amaterasu` § 4 and `en` § 5 it calls skip their own `## 0.`, this run holding them |

**The skills with no `## 0.` at all** are the composites (save `kamui`, `hiraishin`, `dowsing-chain` and `senkaimon`, whose `## 0.` is each one's typed entry, § 7b), the loop engines, and the three read-only
resolvers § 4 names — `pr-state`, `backlog-state`, `bankai-handbooks` — which reach P1 through
whatever called them.
