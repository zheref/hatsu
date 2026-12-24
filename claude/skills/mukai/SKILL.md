---
name: mukai
description: Take a pushed branch through catch-up, review, impacted tests, coverage and evidence to one open PR, render its landing report, then end by OFFERING to start En on the PR — one line naming `hatsu:en on <CODE>#<N>`, never started silently — or, when `nen/workflow.json` → `mukai.autoEn` is true (absent means false), by starting En immediately in the same turn. En owns the capped current-head readiness loop through required CI and review. Mukai owns kotoamatsukami's unit/UI/integration tests and byakugan's coverage capture and gating. Gyo is linting on the Ren loop. Mukai gains no squash, first-publish, merge, or review-vote authority from nested phases.
---

**Shared policy location:** `docs/DISCOVERY.md`, `docs/WORKFLOW.md`,
`docs/LAUNCH-MIGRATION.md`, `docs/STANDALONE-ENTRY.md`, `docs/PROCESS.md`, `docs/using/README.md` and `docs/using/mirrors.md` belong to the resolved **Hatsu plugin
root**, not the consuming repository. On an installed surface, use the absolute root printed by
`ten` to read those files (re-resolve through that skill if unavailable). Relative links
below identify source locations; a missing consumer `docs/` copy is not a missing policy and must not
trigger a duplicate filing. Never copy or invent a second policy in the target repository.



# Mukai — the branch reaches its pull-request gate

**No fixed mode.** Mukai is a composed run: the mode is whichever the *change* is — **Enhancer** for
product code, **Conjurer** for canon, **Transmuter** for machinery — held for the run and named in
the reply, with **Manipulator** named alongside it from step 6 on — the first step that touches
the remote. Name the mode in play, say when it switches and why, and never blend two under one header
(`claude/agents/kurapika.md`).

> **The work is done and it is on the remote. Prove it, review it, show it, put it up, then offer the
> open PR to En and end. En holds the current-head readiness circle once the maintainer starts it.**

Mukai is the **second human call** in the local plane. It is mandatory in `production`, optional in `mvp-vibe` after a formal PR pick, and off by default in `mvp-local`. [`hatsu:aka`](../aka/SKILL.md) is the first —
it put the branch on the remote — and this one asks other people to look at it. **The two are
deliberately separate**: a push and a pull request are two decisions, and folding them makes one of
them unaskable.

**This file composes. It does not re-specify.** Every step below is another skill's, named and
linked, and its procedure, its exit-code reactions, its refusals and its residue live there. If you
find a rule here that is really that skill's, it is in the wrong file — go read it where it is
authored, because a rule restated in two places drifts in one of them.

---

## 1. Invocation — and what the call authorizes

**P1 — this run opens with `hatsu:ten mukai`** ([`ten`](../ten/SKILL.md) § 6 catches up this phase's
missing prerequisites under its own name; the phases this run calls skip theirs).

```
hatsu:mukai
```

**No arguments, so there is nothing for `nen parse` to own** — the branch is the input, the base
comes from `nen/workflow.json`, and every step reads its own configuration. Same reasoning
[`hatsu:aka`](../aka/SKILL.md) § 1 states for its own bare verb: inventing an optional clause so
that a parse could be echoed would be ceremony, not a grammar.

**The call is the maintainer's, in their own words or by name** — or as a `then` step of a typed
[`futon`](../futon/SKILL.md) invocation, which the maintainer's ruling of 2026-09-28 (b) makes their
call for this skill too ([`mugetsu`](../mugetsu/SKILL.md) § 3, the advance go; [`docs/ROSTER.md`](../../../docs/ROSTER.md)
§ *Rulings of 2026-09-26/27/28*) — and it carries three consequences:

- **No agent ever prompts for it.** Not a report, not a bell, not a composite offering it as a next
  step, not a lettered option in a stop. A report may say *the branch is ready to go up*; it may
  not say *shall I open the PR?* An agent that asks for permission it was told to wait for has
  converted a human call into a nudge.
- **This call is the authorization for the pull request itself**, which is why no step below asks
  again before opening it ([`hatsu:shibari`](../shibari/SKILL.md) § 1).
- **It is also the authorization for the evidence mechanism's public step — in Hatsu's terms.** On a
  stack whose `project.evidence.mechanism` is `public-mirror`, the branch's re-recorded snapshots have
  to reach a public host before the body can embed them — on **`<product-repo-A>`**, the repository's own
  `ci_scripts/pr_screenshots.sh`. A maintainer who typed `mukai` asked for a pull request **with its
  evidence attached**, on the mechanism their own repository declares; asking again per scene would
  turn one authorization into a queue of them. **What the call does not cover is anything the stack
  has not declared** — an unregistered mirror, an unnamed host, an image that is not one of the
  branch's own re-recorded artifacts. Step 8 ([`shibari`](../shibari/SKILL.md)) states what it published.

  **The harness's own permission classifier is a separate layer this call does not reach**
  (zheref/hatsu#101). It reads a script's `-y` / `--yes` as a blind apply and asks regardless of what
  this skill says it authorized; Hatsu never overrides or works around that classifier, and no skill
  asks for it. The step itself is step 8's — [`shibari`](../shibari/SKILL.md) § 1 and § 5 own the
  publish and say, before the call, what it publishes and that the harness may ask once; `-y` is passed
  there only because the script's own confirmation would block a non-interactive tool, never as a token
  of authority. **The portable grant is the consumer's — the maintainer adds it; no skill writes a
  permission setting** (`docs/personas/kurapika.md` § Never): on Claude Code a **tracked**
  `.claude/settings.json` allow row (`"permissions": {"allow": ["Bash(ci_scripts/pr_screenshots.sh:*)"]}`
  would be `<product-repo-A>`'s, scoped to that one script — `<product-repo-A>` carries no such file today, so the stop
  there is expected until it does), which travels with every checkout; the other surfaces' equivalents
  are [`docs/using/README.md`](../../../docs/using/README.md) § *The four surfaces, compared*'s permissions row and are unverified for
  this step. Hatsu's own pack (`contracts/permissions.json`, placed by ten § 5 into the per-checkout
  `.claude/settings.local.json`) carries Hatsu's verbs only, never a consumer's script. **Where the
  consumer has not declared it, the stop at that step is expected and named** in shibari's handover
  line, and it is not a G5.

**One call, one Mukai run, one PR, then the offer to start En** — or, with `mukai.autoEn` true, one
immediate En run in the same user turn (ruling 2026-09-28). A `yes` for this pull request is not
authority for the next one. Say when Mukai starts, say when it ends at the En offer or handoff, and —
only on the automatic path — do not end the user turn while En still owns an ordinary pending state.

**The phases this composite calls SKIP their own `## 0. Standalone entry` sections.** [`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md) is the
contract for a phase the maintainer types into an arbitrary checkout; a phase reached from here inherits P1–P4
from this run — the warm-up, the orientation, the change set and every derived argument — and
re-deriving them would produce a second answer to a question this composite already settled. Each phase
says which composite is holding it instead.

## 2. The run, in order

| # | Step | The skill that owns it | Why it is here |
|---|---|---|---|
| 1 | **catch up** | [`hatsu:murasaki`](../murasaki/SKILL.md) | the base underneath the branch; iteration checks only. A changed tree invalidates later evidence; this step does not run regression |
| 2 | **adversarial review** | [`hatsu:hanten`](../hanten/SKILL.md) | one reviewer subagent per applicable scope that still has cycle budget; Kurapika fixes or pushes back with a reason. The effort's `.nen/hanten/<branch-slug>.cycle.json` is reused; settling findings does not reset it |
| 3 | **checkpoint review mutations** | [`hatsu:kokusen`](../kokusen/SKILL.md), then [`hatsu:ao`](../ao/SKILL.md) if the tree still needs catch-up | focused tests and a local commit for review/snapshot edits; no project-wide suite |
| 4 | **impacted tests** | [`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md) | the sole project-wide test run: unit, UI and integration suites this change can affect. No coverage capture |
| 5 | **the coverage bar** | [`hatsu:byakugan`](../byakugan/SKILL.md) | capture and measure independently of those suites; if byakugan adds tests, repeat steps 3–5 |
| 6 | **publish the proved tree** | [`hatsu:murasaki`](../murasaki/SKILL.md) | final catch-up check; if it changes any tree path, invalidate regression and coverage and return to steps 3–5; only an unchanged, fully proved tree is pushed, and only through murasaki § 6's one gated step — catch-up `noOp: true`, `HEAD` equal to the SHA steps 3–5 proved (printed and quoted), checks and the provenance check over the outgoing range each exit `0`, joined by `&&` (zheref/hatsu#188, zheref/hatsu#170); a typed composite's handoff passes through (aka § 0, second carve-out; HR-20) |
| 7 | **collect the evidence and section facts** | [`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md)'s existing artifacts | build the `UZF-26` table without rerunning UI regression |
| 8 | **compose and open** | [`hatsu:shibari`](../shibari/SKILL.md) | the body, checks, evidence, reviewers, and PR from the last pushed commit |
| 8a | **the durable slice** | `nen pr ledger post` ([`WORKFLOW.md`](../../../docs/WORKFLOW.md) § *The effort's ledgers*, *The durable slice*; from nen 0.28) | one marker-keyed PR comment holding the effort's phases, usage, hanten findings and proof index, read by a resume on any clone; a later landing on the same PR updates it in place (`updated`/`unchanged`), never a second comment; a **successor PR** (en § 6, a base-deletion close) gets a fresh slice of its own, and the closed PR's is historical from then on. **The comment is public**, so three steps come first and any failing posts nothing: `scripts/ledger_findings_prepare.mts` holds the post (`security-unsettled`) while a `security` finding of severity `critical` or `high` is not `fixed`, and writes the findings copy with every absolute path relativised (only that copy is posted); then `--dry-run --json` is scanned by the pinned `gitleaks` (`contracts/scans.json` → `secretScan`; not-scanned is a stop). A hold, a scan hit, or a `findings-invalid`, `secret-shape`, `too-large` or `refused` verdict is quoted in step 9's report, never retried another way |
| 9 | **the landing report** | [`hatsu:spiritual-message`](../spiritual-message/SKILL.md) `as landing` | rendered after step 8 because the PR body and readiness result are its inputs; **00** is this mukai request |
| → | **ring, offer En, and end Mukai** | [`hatsu:jutaisho`](../jutaisho/SKILL.md), then [`hatsu:en`](../en/SKILL.md) | Mukai rings the turn bell (jutaisho rung 1) and asks **through the surface's native picker** (`AskUserQuestion` on Claude Code): *start `hatsu:en on <CODE>#<N>` now?* — the maintainer's call, never started silently (ruling 9 R4). With `nen/workflow.json` → `mukai.autoEn` **`true`** (JSON `true` only; absent or any other value offers) Mukai instead starts En immediately; En then owns the capped drive to verified Ready at G2/G4 while the invoking user turn remains active |

Before step 8 opens the PR, a script tracked at the PR base but absent here is G5. When present, run
`ruby scripts/trusted_guard_preflight.rb --root <path> --base-ref <PR-base>`.
It runs the base branch's trusted guards against this tree; a red guard is the two-step landing in
`docs/GATE-CONFIGURATION.md`, stopped before PR creation.

**A change that introduces gate configuration absent from the actual trusted workflow/validator
revision selected by the readiness event is a bootstrap PR.** Record the event and exact checkout
ref: Hatsu's readiness workflow explicitly uses `github.event.pull_request.base.sha` for both of
its events, while another frozen validator may use the default branch's head. Its PR-local copy can
forecast, but it is not a trusted verdict; a stacked PR base carrying the configuration is not, by
itself, proof of which revision the validator checked out. Follow
[`docs/GATE-CONFIGURATION.md`](../../../docs/GATE-CONFIGURATION.md), *The two-step landing*: land the
bootstrap step first, then let a follow-up run after its event resolves to that trusted copy. An
`unevaluated` or failed trusted-revision verdict is not Ready. Before step 8, every deferred row under
`## Adversarial review (hanten)` must cite a tracked issue; an untracked deferral remains unsettled,
so step 2 stops the run rather than opening the PR.

**A landing always runs the thorough profile**, whatever the turns before it named: step 4 is
kotoamatsukami's impacted suites and step 5 byakugan's coverage, and no `profile` lowers either; and
where a launch target is declared, the launch is [`amaterasu`](../amaterasu/SKILL.md)'s on the
maintainer's call by name, never a mukai step.

**The order is load-bearing in nine places, and those nine are the only ones mukai asserts:**

- **1 before 2.** A review of a branch that is behind its base is a review of a diff nobody will
  merge. Reviewers cost real tokens and real attention; spending them on a stale tree is spending
  them twice.
- **2 before 3.** Review fixes need a focused checkpoint before anybody spends the slow suite on
  them. **Step 2 does not re-raise a reviewer to confirm the fix.** Hanten § 2a's cycle ledger is
  the effort's, not this Mukai run's; a later `hatsu:hanten` on this branch continues `used`/`max`.
  Chrollo does not run twice because findings were settled
  ([zheref/hatsu#63](https://github.com/zheref/hatsu/issues/63)).
- **3 before 4.** Kotoamatsukami runs tests on the checkpointed tree. Aka did not run those
  suites, so step 4 is the first project-wide test run of the effort even when review changed
  nothing.
- **4 before 5.** Byakugan captures and measures independently of the suites. It never executes
  tests; kotoamatsukami already did.
- **5 before 6.** Coverage must match the tree being pushed. Step 6 checks the base once more. If
  catch-up changes the tree, it pushes nothing and returns to steps 3–5; tests alone cannot
  bless a tree whose coverage was measured before the merge.
- **6 before 7.** Evidence is selected from artifacts for the pushed tree.
- **7 before 8.** The PR body's evidence table needs its rows.
- **8 before 8a before 9.** The slice is keyed to the PR step 8 opened and records its head; the landing report quotes its verdict and link.
- **8 before 9.** [`spiritual-message`](../spiritual-message/SKILL.md) § 5's `landing` variant is 00–07 **plus 08 PR
  body and 09 Readiness**, and both are step 8's outputs. **The landing report is
  rendered once, here, after the PR exists** — not rendered early and re-rendered later.
  Spiritual Message fills **00 This last turn** from this mukai request: corrections (who asked, why,
  handled or pushed back), local checks that brought work back, and any half-run stop with
  the policy and the autonomy fix. Architecture delta is the structural diagram, not the
  file list.

**Step 3 is the step a review makes necessary, and step 4 is not optional even when review
changed nothing.** Aka no longer proves the suites. Steps 2–5 may edit:
[`hanten`](../hanten/SKILL.md) § 6 has Kurapika settle each finding in the working copy, and
[`byakugan`](../byakugan/SKILL.md) adds tests to reach the bar, and those tests then re-run through
[`kotoamatsukami`](../kotoamatsukami/SKILL.md). None of those skills may commit, and none
may push — hanten's Authority bars *"push, commit, PR, label, merge, tag, deploy"* outright.
Step 6 is the only post-review publish. Without it the run arrives at step 8 with `HEAD` ahead of
`origin/<branch>`, and [`shibari`](../shibari/SKILL.md) § 4 **refuses to
open a PR** in exactly that state and hard-limits *"never pushes to satisfy its own precondition"* —
a PR opened from the last pushed commit would otherwise describe a tree that does not exist on the
remote, evidence and all. If review changed nothing, step 4 still runs: there is no aka capture
to reuse.

**Which skill pushes is the branch's state, not a preference.** The branch reached mukai through
[`hatsu:aka`](../aka/SKILL.md), so it is published, and the push half of
[`murasaki`](../murasaki/SKILL.md) — step 3 there, `nen wc publish` with no `--set-upstream`, no
squash, no force — is the whole of it. Aka is not called again. A branch found unpublished is a G5 ownership
error for mukai. **The commit is
[`kokusen`](../kokusen/SKILL.md)'s**, with its
`nen stage triage` pass and its trailer rule, and neither skill's protocol is restated here.

**Step 6 is where the base is checked a final time.** `origin/<branch.base>` moves while the
review runs — three times in one recorded run (`docs/ab/mukai.md`) — and a branch that was level at
step 1 need not be level now. Murasaki must return without pushing if this catch-up changes the tree:
steps 3–5 regenerate focused tests, impacted tests and coverage first. It may push only when
its catch-up is a no-op.

**Step 7 is conditional.** Where the repository declares no `ui-test` verb, or selection skipped
it with proof,
[`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md) says so and step 7 has no rows
to lay out — which is the **logic-only** case `UZF-26` exempts, stated in the body. That is an
answer, not a gap, and it is not converted into one by adding hand-staged captures.

**A step that stops ends the run where it stopped.** Coverage under the minimum, hanten with an unsettled
finding, murasaki's `ao` on a semantic conflict, kotoamatsukami on a red required suite — each is
that skill's own G5, rendered by
[`hatsu:jutaisho`](../jutaisho/SKILL.md) § 4, and mukai neither retries past it nor smooths it over.
**No PR is opened by a run that stopped**, and the answer to the stop resumes the run at the step
that stopped, not at step 1.

**A run killed after step 8 opened the PR resumes after it.** The *enclosing entry* is the phase
ledger's entry that holds step 8: `pr` when [`build`](../build/SKILL.md) § 4 runs mukai, `mukai` when mukai
runs alone. With this branch's PR open, each state is routed once:

| Enclosing entry (`nen phase show --effort <branch> --json`) | Then |
|---|---|
| present, no `endedAt` | the open-PR resume below, then offer En |
| absent from the local ledger (lost, a fresh clone, or a run that never wrote it) | [`ren`](../ren/SKILL.md) § 2a's read-back, `nen pr ledger read`, under [`WORKFLOW.md`](../../../docs/WORKFLOW.md) § *The durable slice*'s verdicts: `ok` → the row its restored entry matches, the first row when the slice holds none; `stale` → that section's rule (the phase at the moved head runs again); `could-not-read` (no slice) → the run starts at its first phase, as that section says, each phase reading its published object first, so step 8 meets the open PR and this table's first row |
| ended at exit `0` | nothing owed: offer En |
| ended at a non-zero exit | refused by name, as ren § 2a refuses it (`refused <phase>: ended at exit <n>`) |

**The open-PR resume**, in this order: ren § 2a's read-back, `nen phase begin --resume` on the enclosing
entry, [`shibari`](../shibari/SKILL.md)'s after-open Delivery re-render and read-back, step 8a (marker-keyed,
so a posted slice is updated, never doubled), step 9, `nen phase end` on the enclosing entry. It opens no
second PR. A build's mukai phase reaches it through [`ten`](../ten/SKILL.md) § 6 row 6; `hatsu:en` typed on
such a PR runs it first (en § 1). Measured live on 2026-11-26 (`docs/ab/build.md`): a build resumed through
row 6 before this table went straight to En and left its PR with no slice and a Delivery block that never
named the PR.

## 3. What the run produces, and what it never produces

**Produces:** a branch level with its base and pushed; a reviewed, tested, covered change; a landing
report; **one** pull request with its body, its evidence and its reviewers; and an immediate handoff
that offers `en`/`sharingan` (or starts it, under `mukai.autoEn`). **That offer or handoff is Mukai's
successful terminus.** En's separate run ends
only when the pull request is verified Ready at its derived human gate or reaches one of En's governed
non-success termini.

**Never produces:** a merge, a gate label, a review vote, a tag, a release, a deploy. Opening the PR is
followed by the landing report and the En offer (or, under `mukai.autoEn`, the immediate handoff);
**that ends Mukai**. It does not make the PR Ready. `en` and
[`hatsu:sharingan`](../sharingan/SKILL.md) take ownership from there, and En's successful terminus is
their current-head verdict: `nen pr ready` says `ready`, `nen pr body-check` passes, the adversarial
confirmation pass agrees, and the gate is handed to the maintainer. A required check still pending,
an owed reviewer round, or an assistant choosing to end its turn leaves **En** in progress.

Pending remote work is held as observation through [`hatsu:en`](../en/SKILL.md), not returned to the
maintainer as *"CI remains pending"*. After every push, En observes the new head until all required CI
and every reviewer round the deterministic gate says is owed at that head have settled. Every inline and
summary finding is then fixed or rebutted with evidence, replied to in its proper channel, and resolved
where a thread exists before readiness is tested again. The only non-ready termini are the concrete ones
En owns: a genuine evidenced blocker, the acting-cycle cap, a closed/drafted PR that makes the condition
impossible, or explicit cancellation/interruption. Elapsed time and quiet observations are none of them.

**It opens exactly one PR.** A branch that turns out to carry two unrelated efforts is reported and
handed to [`hatsu:jujisho`](../jujisho/SKILL.md), which is the split-shaped verb — never filed as
one PR carrying two concerns because the run had already started.

## 4. The stops — every one somebody else's; four kinds recur here

| Stop | Owned by | Rendered as |
|---|---|---|
| a semantic conflict pulling the base in | [`hatsu:ao`](../ao/SKILL.md), inside step 1 | G5, `jutaisho` § 4 |
| an unsettled adversarial finding | [`hatsu:hanten`](../hanten/SKILL.md), step 2 | G5, same |
| red required tests | [`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md), step 4 | G5, same |
| touched-file coverage under `coverage.minimum` | [`hatsu:byakugan`](../byakugan/SKILL.md), step 5 | G5, same |

**Mukai adds no stop of its own**, and it never converts one of these into a warning. In particular
**step 5's bar is never lowered to clear it** — that is byakugan's rule and the one move it will not
make; a repository that cannot honestly reach `minimum` is a G5, not a smaller number.

**A stop is all four of `jutaisho` § 4's parts or it is not a stop**: the `nen stop` banner, the
report link, lettered options with a ⭐ on the recommended decision — the report linked, never an option (Crazy Slots), and the question through the surface's own
native option picker (`AskUserQuestion` on Claude Code), its answer recorded through `nen stop answer`
([`WORKFLOW.md`](../../../docs/WORKFLOW.md) § 4 *Every picker answer is recorded*). A stop typed as prose in the middle of a
reply is one the maintainer can scroll past, and one they scroll past is one that did not happen.

## 5. The parameters — read by the steps, named here

Mukai reads **one** `nen/workflow.json` key for itself, `mukai.autoEn`; every other one it names by
the step that owns it, so a maintainer tuning the file knows where the effect lands:

| Key | File | The step it configures |
|---|---|---|
| `mukai.autoEn` | `nen/workflow.json` | the → row: only JSON `true` starts En immediately; `false`, absent or any other value rings and offers En through the picker (rulings 8 and 9 R4) |
| `branch.base` | `nen/workflow.json` | steps 1 and 6 catch-up; step 8's PR base |
| `iteration.checks`, `iteration.lane` | `nen/workflow.json` | step 1's proof of the merged tree, through [`hatsu:murasaki`](../murasaki/SKILL.md) § 5 |
| `tests.required`, `tests.extra` | `nen/workflow.json` | step 4 — [`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md) |
| `coverage.minimum` / `.recommended` / `.ideal` / `.scope` | `nen/workflow.json` | step 5 — [`hatsu:byakugan`](../byakugan/SKILL.md) |
| `models.*`, `models.roles.reviewer` | `nen/workflow.json` | step 2's reviewer tier — [`hatsu:hanten`](../hanten/SKILL.md) |
| `commits.allowedAttributionTrailers` / `.forbiddenTrailers` | `nen/workflow.json` | step 3's message — [`hatsu:kokusen`](../kokusen/SKILL.md) |
| `reports.dir`, `.template`, `.captures`, `.retain` | `nen/workflow.json` | step 9 — [`hatsu:spiritual-message`](../spiritual-message/SKILL.md) `as landing` |
| `project.evidence.globs` / `.scene` / `.mechanism` | `nen/contract.json` | steps 7 and 8 — the table's rows and how they reach the body |
| `project.verbs` (`test`, `ui-test`, `coverage`, `build`) | `nen/contract.json` | whatever the step's own verb spawns |

**Each step states its own default when a key is absent.** Mukai neither supplies a default nor
overrides one — a composite that quietly substituted a value would make the file a lie for the step
that owns it. A missing argument or configuration item is asked for and set up inline by the step
that reads it (`missing-argument`, `missing-configuration`; [`WORKFLOW.md`](../../../docs/WORKFLOW.md)
§ 4 *Ask, set up, continue*); a `project` lane or verb through `nen scaffold init`.

> **`nen schema check` VALIDATES `nen/workflow.json` at the pinned build** — verified live, by 2026-10-22
> (`docs/ab/mukai.md` § *Retired at nen 0.5*): six rows, the sixth the workflow file, `ok`. A
> malformed key is a FAIL by pointer, so no step here checks the shape by eye; every step still reads
> the values and states the defaults it fell back to.

## 6. Reporting the run

**One line per step as it completes, then the handover.** Which step, what it found, and — for step
2 — the reviewer subagents by their full title (`hanten · <persona> · <model alias>`) with the
finding count and how each was disposed, **and** each applicable reviewer's `used`/`max` and
whether they ran or were skipped-exhausted. **Step 6's line names the commits it pushed and the ref it
pushed** (`<old>..<new>`), or says the tree was already clean and level, so a reader can tell a run
that published a review's fixes from one that had nothing to publish.

Then the handover line, which is [`hatsu:shibari`](../shibari/SKILL.md) § 5's and is not restated
here: the object notation, the base, the derived gate as a **forecast**, the three body checks, the
evidence mechanism used and what it published, the reviewers requested, and then the bell and the
picker — *start `hatsu:en on <CODE>#<N>` now?* — which closes Mukai; the maintainer's answer starts En or not. Under `mukai.autoEn`
that line instead says `en` has the PR and is a progress line, the closing line coming only from En's
verified gate handoff or one of its evidenced non-ready termini.

**Not a prose recap of the landing report** — step 8 exists to replace exactly that, and duplicating
it is how the page stops being read.

## Section facts handed to Shibari

Pass the already-proved evidence declaration, whether Leorio ran or took a delta pass, and the
fresh gate derivation's policy/process hit. [PR-SECTIONS.md](../../../docs/PR-SECTIONS.md) resolves
those facts with repository kind, issue jobs and consumer `pr.sections` into one ordered body.
Shibari uses that run's requirements before every create/edit; the default fixture is not its input.
Verification is **How to verify** for products, **How a consumer verifies** for libraries, and
**What the guards prove** for process repositories. Reuse evidence artifacts rather than rerunning tests.

## Residue

**One entry, and it is a boundary rather than a gap:**

1. **The composition itself has no verb, and is not expected to get one.** nen owns operations, not
   conversations — the finding [`hatsu:ren`](../ren/SKILL.md) § 4 records and `docs/ab/ren.md`
   § 2.2 proves live: `nen watch until` spawns **one** program with no shell and refuses a mutating
   one, and `nen loop slots` counts concurrency across efforts. A mukai run is six skills, many
   programs, most of them mutating, and four of them able to stop and ask the maintainer something.
   **Mukai adds no residue of its own**, and every deterministic step inside the run is a verb or a
   named residue *in the skill that owns it* — `nen wc catch-up` and `nen wc publish` (steps 1 and 6,
   named in [`ao`](../ao/SKILL.md) and [`murasaki`](../murasaki/SKILL.md)), the Agent tool (step 2),
   `nen shu test` and `nen shu test-report` (step 4, named in [`kotoamatsukami`](../kotoamatsukami/SKILL.md)), `nen shu coverage --touched --base` (step 5, named in [`byakugan`](../byakugan/SKILL.md)),
   `nen commit format --repo` gated on its own exit code and `nen commit write` (step 3, named in
   [`kokusen`](../kokusen/SKILL.md)), `nen shu evidence` (step 7), `nen pr open` and
   `nen pr edit-body` (step 8, named in [`shibari`](../shibari/SKILL.md)), and
   `nen report data` / `nen report render` (step 9, named in [`spiritual-message`](../spiritual-message/SKILL.md)).

   > **RETIRED at nen `0.5`.** Six of the verbs this list used to call *missing* are in the pinned
   > binary — `pr cascade-main --no-push`, `shu test-report`, `shu coverage --touched`,
   > `shu evidence`, `pr edit-body`, and both `report` verbs — each verified live, by 2026-09-10, before the entry
   > was rewritten, with the exit codes in the owning skill's `docs/ab/` file under *Retired at nen
   > 0.5*. **RETIRED at nen `0.13`**: the push, the commit and the PR are `wc publish`,
   > `commit write` and `pr open`; nothing here is by-hand git now.

## Authority

- **Permitted, and only on the maintainer's own call:** everything the composed skills are each
  permitted, under their own authority, one at a time, in § 2's order — including step 6's update
  push, step 8's single `nen pr open` and, where the stack declares `public-mirror`, its own
  evidence-publish step (§ 1).
- **Not permitted:** anything none of them may do — and specifically **no merge, no gate label, no
  review vote, no tag, no release, no deploy, no force-push**, whatever the run turns up. A finding
  that would need one of those is reported and the run stops.
- **Mukai grants no delegation of its own.** Composing a skill does not widen what that skill may
  do; each step runs under exactly the authority its own file gives it, and a run-scoped delegation
  granted inside a step **expires with that step**, not with the run. Step 2's reviewer subagents
  hold [`hanten`](../hanten/SKILL.md)'s own limits — they never edit non-test source and never vote
  — and being spawned from inside mukai does not lend them more.

## Hard limits

- **Never runs unasked**, and **never prompts for itself** — no agent, skill, report or stop option
  proposes `hatsu:mukai` (§ 1).
- **Never merges**, never applies a gate label, never casts a review vote (§ 3).
- **Never opens more than one pull request**, and never one carrying two unrelated efforts (§ 3).
- **Never opens a PR from a run that stopped** at any G5 (WORKFLOW § 4's open class).
- **Never lowers the coverage bar to clear step 5**, and never re-reads a stale coverage artifact as
  this run's number.
- **Never skips step 2 because the change looks small.** The review is where a small change that is
  not small gets found; skipping it on a size judgment is the judgment being made by the thing
  being judged.
- **Never treats step 2 as an unbounded review-until-clean loop.** Hanten's cycle ledger is the
  effort's; Mukai re-enters it, it does not reset it.
- **Never converts step 7's absent `ui-test` declaration into hand-staged captures** — the
  logic-only exemption is stated, not filled in.
- **Never claims readiness itself or by eye.** Mukai ends at the En offer (or, under `mukai.autoEn`,
  after starting [`hatsu:en`](../en/SKILL.md)) with the open PR and landing report. En obtains the
  `nen pr ready` + `nen pr body-check` + confirmation verdict and owns the G2/G4 handoff.
- **Never restates another skill's protocol.** If mukai and a composed skill disagree, the composed
  skill is right and this file is the bug.
- **Never starts `en` silently.** Mukai's completion is the offer line; En runs on the maintainer's
  typed call, or immediately only under `mukai.autoEn` — and on that path Mukai's own completion never
  ends the user turn: En, not Mukai, owns the still-active readiness work. If the host actually interrupts the
  session, report En as interrupted and resumable from fresh state; never rewrite an unfinished En wait
  as successful readiness (`en` §§ 6–7).
