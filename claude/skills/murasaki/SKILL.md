---
name: murasaki
description: Bring an already-published branch up to date with its base, rerun the shared iteration checks, and before pushing any source/test change return to the caller so kotoamatsukami can refresh impacted tests and byakugan can recapture coverage. Murasaki composes ao; it never independently owns tests, coverage, squashes, force-pushes, first-publishes, or opens a PR.
---

**Shared policy location:** `docs/DISCOVERY.md`, `docs/WORKFLOW.md`,
`docs/LAUNCH-MIGRATION.md`, `docs/STANDALONE-ENTRY.md`, `docs/PROCESS.md`, `docs/using/README.md` and `docs/using/mirrors.md` belong to the resolved **Hatsu plugin
root**, not the consuming repository. On an installed surface, use the absolute root printed by
`ten` to read those files (re-resolve through that skill if unavailable). Relative links
below identify source locations; a missing consumer `docs/` copy is not a missing policy and must not
trigger a duplicate filing. Never copy or invent a second policy in the target repository.



# Murasaki — the branch, current and still true

**Nature: Manipulator.** The last step touches the remote, and an operation that moves shared state is
GitHub-side operation whichever nature authored the diff — the same reading
[`hatsu:aka`](../aka/SKILL.md) and [`hatsu:ao`](../ao/SKILL.md) make of themselves.

> **Put the base underneath me, prove the declared iteration checks still pass, and — only if this
> branch is already out there — put the update on the remote.**

Murasaki is [`hatsu:mukai`](../mukai/SKILL.md)'s first step and the step
[`hatsu:en`](../en/SKILL.md) runs when a PR falls behind its base. It is also invocable alone. It is
the **maintenance** half of publishing, where [`hatsu:aka`](../aka/SKILL.md) is the **decision**
half: aka is the human call that first sends a branch out, and murasaki keeps a branch that has
already gone out honest afterwards.

**This file composes. It does not re-specify.** Each of the three steps is another skill's, named and
linked, and its procedure, its exit-code reactions, its refusals and its residue live there. A rule
in this file that is really ao's, kotoamatsukami's or byakugan's is in the wrong file — go read it where it is
authored, because a rule restated in two places drifts in one of them.

---

## 0. Standalone entry — catch this branch up with the remote base

**Typed alone, murasaki has one job and it finishes it: bring this branch up to date with the base,
resolving what can be resolved.** That is the *catch-up* half of § 3, and it is complete work in its
own right — the maintainer standing on a branch that has fallen behind `main` wants it current, not a
referral. The contract is [`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md).
**Reached from any composite, skip this section** — [`hatsu:mukai`](../mukai/SKILL.md) and
[`hatsu:en`](../en/SKILL.md) are the two that reach it; `hatsu:aka` composes
[`hatsu:ao`](../ao/SKILL.md) directly, not this skill — — § 3's three steps run in full, and § 5's
return-to-caller governs instead of anything here.

**The base is `origin/<branch.base>` — remote `main` by default, fetched first.**

```bash
git fetch origin
```

`from <base>` overrides it (§ 1), and the resolved base is named out loud either way. The **remote**
ref is the default for the reason it is the default everywhere in this contract: catching up onto a
stale local `main` produces a branch that is current with nothing, and the next catch-up does the work
again over a wider delta.

**P2 · Orient, and refuse the one state that cannot be caught up.** State the branch, clean-or-dirty
with every path, commits ahead, and **whether the branch is published**:

| What P2 read | What murasaki does |
|---|---|
| A feature branch, **behind** the fetched base | **Run.** This is the case the section exists for |
| A feature branch **already current** with the base | Say so with the sha, run nothing, and stop. A merge commit that merges nothing is noise in the history |
| **Dirty** working copy | **Ask before touching git state**, showing every uncommitted path — a catch-up over uncommitted work is how it gets lost in a conflict resolution. Never stash unasked, never discard |
| On the **trunk** | Stop. There is no branch here to catch up |

**The run — § 3 step 1, in full, and it is [`hatsu:ao`](../ao/SKILL.md)'s.**
Murasaki composes ao and restates none of its protocol: ao reads the checkout, decides **rebase or
merge** by whether anything has been published, classifies **every** conflicted path before touching
one, and resolves the mechanical ones. *Graceful* means exactly that classification — **a mechanical
conflict is resolved, a semantic one is never guessed at.**

**A semantic conflict is a `G5` stop with both sides shown** (ao § 6), unchanged and non-negotiable.
Picking the side that lets the run finish is the failure the classification exists to prevent, and a
cold entry — where no caller is waiting on the result — is where the temptation is strongest.

**Then the shared iteration checks over the caught-up tree** (§ 3 step 2), so the maintainer learns
here, not three phases later, that the base brought something red with it. A red check is reported
with the failing check quoted; it is not repaired inside a catch-up.

**Where it stops: § 5's invalidation point — and a standalone run does not push at all.**
The predicate is § 5's own and it is **any tracked path**, not just source and tests:
[`docs/WORKFLOW.md`](../../../docs/WORKFLOW.md) § *Phase ownership* binds a capture to the exact tree
hash, *"including sources, tests, snapshots and execution configuration"*, and § 5 says *"if **any
path** changed, all earlier impacted test and coverage evidence is invalid."* Report which paths the
catch-up moved and name [`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md) and
[`hatsu:byakugan`](../byakugan/SKILL.md) as what owes a refresh.

**Then stop, whether or not the catch-up was a no-op.** § 6's push sits after the caller's steps 3–5
in the wired run — `WORKFLOW.md` § 5 step 6 admits it *"only when this catch-up is a no-op"*, and even
then on a tree those steps proved. A standalone run has no steps 3–5 behind it: the commits it would
publish were never through `kokusen` → `kotoamatsukami` → `byakugan` in this run at all. Pushing them
would be [`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md) § 2 Rule 2's *absorbing a
later phase*, and the phase it absorbs is the one that leaves the machine.

**This is not murasaki absorbing a phase** ([`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md)
§ 2, Rule 2): the catch-up was always its own step 1. What a standalone run declines to do is
everything that was never its — **it still owns no tests, no coverage, no squash, no force-push, no
first-publish, and opens no PR.**

**Hand-back, and § 7 makes it a short one.** *Next in the wired run: `hatsu:kotoamatsukami` and
`hatsu:byakugan` where evidence was invalidated; otherwise the branch is current and nothing was
pushed.* **It names no phase beyond those two** — § 7 forbids proposing `hatsu:aka` or `hatsu:mukai`
as a next step this run is waiting on, and [`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md)
§ 6 defers to that stricter rule rather than overriding it.

---

## 1. Invocation

**P1 — this run opens with `hatsu:ten murasaki`** ([`ten`](../ten/SKILL.md) § 6 catches up this phase's
missing prerequisites under its own name; the phases this run calls skip theirs).

```
hatsu:murasaki [from <base>]
```

```bash
nen parse murasaki --grammar "from [<base>]" --line "<the invocation, minus the hatsu:murasaki prefix>"
```

Verified live, by 2026-09-10, at `v0.3.0` (`docs/ab/murasaki.md` § 2.1): `from release/1.4` → `base: release/1.4`,
exit `0`. The clause is anchored behind a literal for the reason
[`hatsu:spiritual-message`](../spiritual-message/SKILL.md) § 1 records, and the shape is deliberately ao's, because the
clause means the same thing in both.

> **A bare invocation is not parsed, and that is the verb's own answer rather than an omission.**
> Verified live, by 2026-09-10: `--line ""` against this grammar refuses at exit `2` — *"the line must open with the
> literal 'from' — it is what introduces `<base>`"*. There is nothing to parse in `hatsu:murasaki`
> with no clause, so the parse runs **only when the maintainer typed one**; with no clause the base
> is `nen/workflow.json` → `branch.base`, default `main`. Name the base out loud either way.

## 2. The parameters — `nen/workflow.json`, with the defaults stated

| Key | Used for | Default when the key (or the file) is absent |
|---|---|---|
| `branch.base` | what § 4 puts underneath the branch | `main` |
| `iteration.checks` | the declared verbs § 5 re-proves the merge with | `["build"]` |
| `iteration.lane` | the lane those verbs run in | `project.defaultLane` |

`nen schema check --repo <path>` VALIDATES this file at the pinned build — verified live, by 2026-10-22, the row
reads `ok    nen/workflow.json  coverage 80/85/90 (touched), branch '{model}/{persona}/{descriptor}'
off 'main', checks: lint`. A malformed key is a FAIL **by pointer**, so this skill no longer checks
the shape by eye; it reads the values, and states the defaults whenever they are what applied.

A missing argument or configuration item is asked for and set up inline (`missing-argument`,
`missing-configuration`; [`WORKFLOW.md`](../../../docs/WORKFLOW.md) § 4 *Ask, set up, continue*); a
typed clause that exits `2` is the trigger to ask for the base, not the end.

## 3. The three steps, in order

| # | Step | The skill that owns it | Why it is here |
|---|---|---|---|
| 1 | **pull** | [`hatsu:ao`](../ao/SKILL.md) | fetch the base, rebase what is unpublished / merge what is published, classify every conflict, resolve the mechanical ones |
| 2 | **checkpoint and invalidate** | this file, § 5 | run the shared `iteration.checks` (lint is [`hatsu:gyo`](../gyo/SKILL.md)); if catch-up changed any tree path, earlier kotoamatsukami and byakugan evidence is stale and the caller must refresh it before this skill pushes |
| 3 | **publish the update** | this file, § 6 | `nen wc publish`, never `--set-upstream` — **only if the branch was already on the remote**, through § 6's one gated chain, which opens with a freshness re-probe of step 1 and pins `HEAD` to the proved SHA |

**The order is load-bearing in three places:**

- **1 before 2.** The point of the declared iteration checks here is to prove *the merge*, not the
  branch. Running them first would prove the tree nobody is about to push.
- **the checks before any caller-owned regression refresh inside step 2.** A red iteration check
  makes a later test result meaningless: the merge is not proven, so the suite would run against a
  tree nobody is about to publish. On this repository the declared check is lint
  ([`hatsu:gyo`](../gyo/SKILL.md)); a red lint is not a failed compile. Prove the declared checks
  first, always.
- **2 before 3.** Nothing goes to the remote that has not just been proven on the tree that is
  going. A push that re-runs the checks afterwards is a push that already happened.

**A step that refuses ends the run where it refused, and nothing is pushed.** Ao stopping on a
semantic conflict (§ 4), a check coming back red (§ 5), kotoamatsukami finding a red suite — each is
handled where it is owned. Murasaki adds nothing to it except the guarantee that **step 3 does not
run**.

## 4. Step 1 — [`hatsu:ao`](../ao/SKILL.md), and the conflict that ends the run

Ao's whole engine, unchanged: the published/unpublished test, rebase-or-merge, the conflict table,
the mechanical resolutions, the re-proved build. **This skill restates none of it.**

**A semantic conflict is ao's G5, not murasaki's**, and murasaki neither retries past it nor
re-renders it. Ao leaves the tree conflicted, shows both sides verbatim, prints the abort line and
stops; this run ends there, having pushed nothing, and says so in one line. The answer resumes it,
**and the merged head it leaves owes a review round before readiness**: the caller re-enters
[`hatsu:hanten`](../hanten/SKILL.md) on that head on § 5's return, before kokusen, kotoamatsukami and
byakugan (mukai: step 2 before steps 3–5), as [`hatsu:en`](../en/SKILL.md) § 3 states once
(zheref/hatsu#583). A no-op, clean or mechanical catch-up owes no such round.

**When the host's base-branch merge is unavailable** (zheref/hatsu#586,
[HR-393](../../../docs/ROSTER.md#hr-393)). A surface whose host performs the catch-up merge itself may
refuse it, its message telling the agent to tell the maintainer and not to merge sandbox-protected files
by hand. **Murasaki never uses the host merge itself**: § 3's `nen wc catch-up` is the route whether the
host merge is available or not, and only an unavailable host merge's refusal triggers the read below.
**The host's protected set is not readable from the checkout** (HR-393): the check below is a
judgement the report records, never a verb's exit code.

1. **Derive the incoming diff**: note the pre-catch-up head (`git -C <path> rev-parse HEAD`; on a later
   pass of this route, the **cleared head** of step 5 instead, never a merged head no comparison read), run
   `git -C <path> fetch origin`, then `git -C <path> diff --no-renames --name-only HEAD...origin/<base>`,
   which lists every path the base changed since the merge base, a rename under both its old and new
   path, which is every path the merge can write. Git's default rename detection lists only the new
   path, so a base commit moving a file out of a protected directory would read as none protected.
   **The pre-catch-up head is carried across the run**, a conflict stop included, and step 4 reads
   against it; on a rebase resume nen's `before` is not that head. **A failed read stops the route**:
   a non-zero exit from the `rev-parse`, the fetch, either diff or the `rev-list` below (here or in
   step 4) is the G5 of row `host-merge-protected-path` with git's stderr quoted, and an empty list
   while the branch is behind its base (`git -C <path> rev-list --count HEAD..origin/<base>` above
   `0`) is never read as none protected.
2. **Compare it with the refusal, quoted**: a path is protected when the refusal names it, names a
   directory it sits under, or names its kind; a path the judgement cannot place counts as protected.
3. **No incoming path protected → the ordinary route**: ao's `nen wc catch-up` in this checkout (§ 3
   step 1), unchanged; the typed run already authorises that merge, and its push stays § 6's.
   **One or more protected → stop at G5** (row `host-merge-protected-path`, recorded as WORKFLOW § 4
   *Every picker answer is recorded* says, `--gate G5 --row host-merge-protected-path`, or `--gate G5`
   alone where the consumer's own matrix lacks the row, its *A row the consumer's own matrix lacks*): the merge is
   handed to the maintainer naming each protected path, and is never made by hand or by any other route.
4. **Read what the catch-up wrote, and compare again**: ao's catch-up fetches for itself, so a protected
   commit can land between step 1's read and its merge. After ao returns and before § 6's push, list
   the set the catch-up actually wrote with one form for every strategy (merge, fast-forward, rebase):
   `git -C <path> diff --no-renames --name-only <pre-catch-up head> HEAD`, the head being step 1's
   `rev-parse`; a `noOp` catch-up wrote nothing and the list is empty. Compare it with the quoted
   refusal as in step 2. A protected path not in step 1's list is the same G5, and **the protected
   write has already happened locally**: the catch-up committed it, so ao's abort line undoes nothing.
   The merge is held committed and **unpushed**, and while the G5 stands nothing pushes from that branch,
   § 6's push and an en or sharingan fix push included. The stop names the pre-catch-up head as the
   return point with the line that restores it, `git -C <path> reset --keep <pre-catch-up head>`, run
   only on the maintainer's pick of the row's option B, never by the agent otherwise.
5. **The cleared head**: a step 4 that found no protected path clears `HEAD` as it then stands, and that
   head is the route's baseline from here on.
6. **The publish gate's re-probe is a catch-up too.** § 6's gate 1 (`scripts/publish_gate.sh`) runs
   `nen wc catch-up` for real, not as a dry run, with `--trailer "Hatsu-Agent: <persona>"` (the gate's
   own `--persona`) wherever the binary advertises it (ao § 3; nn-445): where the base moved after step 4 it merges, and the
   chain stops at `noOp` false with `HEAD` past the proved one. On this route that merge is read at
   once, before anything else runs on the branch: `git -C <path> diff --no-renames --name-only <cleared
   head> HEAD`, compared with the quoted refusal as in step 2, a protected path the same G5 with the
   cleared head as the return point, none clearing the new `HEAD` as step 5 does. A later pass of this route takes the cleared head as step 1's
   pre-catch-up head, so its step 4 lists the gate's merge as well as its own; a merged `HEAD` is never
   the baseline until a comparison has cleared it. The failed-read rule of step 1 holds here too.
7. **The refusal's "tell the maintainer" is satisfied by one line in this run's report** quoting the
   refusal and naming the route taken. On the ordinary route that line is all it asks: it does not by
   itself stop the catch-up.

**The report names the route and its evidence**: the refusal quoted, every diff command with its path
list (step 1's, step 4's and, where the gate merged, step 6's), the cleared head, and the paths, if any, the judgement placed in the protected set, so a
reviewer checks the choice without re-deriving it.

**Ao never pushes** — its own hard limit — and being called from inside murasaki does not lend it
one. § 6's push is murasaki's, made after ao has returned and said what it did.

## 5. Step 2 — checks, invalidation, and the caller-owned regression phase

```bash
nen shu <check> --repo <path> --lane <iteration.lane>     # every iteration.checks entry, in order
```

**This half is murasaki's own step, and deliberately not a call to
[`hatsu:rasengan`](../rasengan/SKILL.md).** Rasengan is the AUTHORING phase (the maintainer's ruling
of 2026-09-10, [`docs/ROSTER.md`](../../../docs/ROSTER.md)); what step 2 wants is a verdict on a tree
nobody has authored on — the merge ao just made. So murasaki runs the declared checks itself, reads
them off [`hatsu:rasengan`](../rasengan/SKILL.md) § 6's exit table, and **hands a red one to rasengan
to author the fix**, after which step 2 runs again over the repaired tree.
Compare the caught-up tree with the pre-catch-up tree. If any path changed, all earlier impacted
test and coverage evidence is invalid. **Do not run kotoamatsukami or byakugan here.** Return
to the caller — mukai steps 3–5, or En's equivalent named in
[`hatsu:en`](../en/SKILL.md) § 3: [`hatsu:kokusen`](../kokusen/SKILL.md) checkpoints the caught-up
tree, [`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md) refreshes impacted tests and
[`hatsu:byakugan`](../byakugan/SKILL.md) recaptures coverage, then this skill is called again and
may push only when that later catch-up is a no-op. Murasaki
grants itself no test and no capture authority. Only a complete no-op catch-up may reuse earlier
evidence; report that fact and do not rerun the suite here. The exit-code tables — `1` red, `2` declaration, `3` host, `4` a
**seat** quoted verbatim, `5` `nen shu tools` — are `docs/personas/kurapika.md` § *The `shu` verbs*'
and are handled there, not here.

**When mukai calls murasaki after its coverage step, coverage is part of the publication proof.** If
ao changes any tree path, murasaki stops before § 6's push and returns the caught-up tree to mukai
steps 3–5. Kotoamatsukami refreshes tests and byakugan recaptures coverage there; only the next
murasaki pass, whose catch-up is a no-op, may push. This is a caller-owned evidence dependency, not
new regression or coverage authority for murasaki.

Two things murasaki asserts on top of them, and only two:

- **`not applicable — no tests configured` and `not applicable — no impacted suites` are carried
  through unchanged** when the caller reports them
  ([`hatsu:kotoamatsukami`](../kotoamatsukami/SKILL.md) § 4). Murasaki repeats the phrase in the
  push report. It is **not** a reason to stop — an empty or fully-skipped set is not a red suite —
  and it is **not** a pass. Hatsu's own checkout is the empty-configured case.
- **A red iteration check at step 2 stops the run without a stop banner of its own.** The **G5 on
  a red required suite is [`hatsu:mukai`](../mukai/SKILL.md)'s**, raised at the moment a pull
  request was about to happen. Murasaki is not that moment: the branch is already out there, the
  fix is ordinary work, and the honest report is *"the merge is on disk, it does not pass, nothing
  was pushed"*. Say that, and let the next turn fix it.

## 6. Step 3 — push, and only for a branch that was already published

**The push is one gated step, shown here once and nowhere else** (zheref/hatsu#188): every link is
`&&`, never `;`, `||`, a pipe or a lone `&`, and the push runs only when each says yes. The chain ships
as one command (ruling of 2026-10-13, zheref/hatsu#218 (i); lane `publish-gate-guard` proves each gate
refuses the push), so the block is one plain call:

```bash
"$hatsu_root/scripts/publish_gate.sh" --repo <path> --base <base> --proved <proved> --check <check> --lane <iteration.lane> --persona <responsible-persona>   # never --set-upstream here
```

Its six gates, in order: the catch-up re-probe reads `noOp: true`; `HEAD` equals `<proved>`;
`@{upstream}` is `<remote>/<this branch>`; `nen shu <check>` on the lane, **once per
`iteration.checks` entry, `--check` repeated in order**; `branch_authorship_check.sh` over the outgoing
range; then, with `HEAD` re-read as `<proved>`, `nen wc publish`. The script exits `0` pushed, `1` a gate
said no (its line names the gate and quotes the verb's exit; each inner exit below is read from that
line), `2` wiring; each gate's command and exit are printed, quoted, for the report.

- **The catch-up is a freshness re-probe**, not a second catch-up of ao's: § 3 step 1 already ran
  ao's. Exit `1`, `2` or `3` goes to [`hatsu:ao`](../ao/SKILL.md)'s classification; `noOp: false` means
  the base moved again, and the changed tree returns to the caller (§ 5). The re-probe's JSON lives
  in the script's own scratch directory, removed by its trap, pushed or not.
- **`<proved>` is the `HEAD` the caller's steps 3–5 proved, printed and quoted.** A merge made in
  this pass — step 1's, or the re-probe's — moved `HEAD` past it, so the chain stops and the caller
  re-proves; a `noOp` re-probe alone never stands in for a proof.
- **`@{upstream}` is the published test and the outgoing range's base.** No upstream stops the
  chain: the branch is not published, and [`hatsu:aka`](../aka/SKILL.md) is the human call that first
  publishes it. Commits at or below the upstream are published, never re-judged.
- **The authorship check asks provenance** (zheref/hatsu#170): every outgoing commit carries
  `Hatsu-Agent: <responsible-persona>`, the run's own. A commit that forges the run's own persona
  passes this test; hanten § 4's printed-SHA comparison and the `<proved>` pin above are what catch
  a commit made during a review. `--trunk` names the declared catch-up base, including a run
  integration branch supplied by `from <base>`. It excludes that ref's history and exempts only
  a merge whose later parents are on that ref and whose tree is Git's clean merge. Mere `HEAD`
  ancestry, an undeclared side branch or extra authored merge content earns no exemption (HA265). Exit `1` is reported with every SHA it names and the maintainer decides — never pushed past;
  a foreign commit the maintainer accepts is re-run with `--allow-email <addr>` on their word only for
  the identity half, and a missing or foreign `Hatsu-Agent` is never waved through. Exit `2` is a
  wiring stop: the script's sentence quoted, nothing judged, nothing pushed.
- A red check is § 5's. `--check` is given once per `iteration.checks` entry and the script runs every
  one, in order, before the authorship check; `scripts/publish_gate_check.sh` holds this block to the rule.

**Under a typed futon or kazaana run, this push's scope, handoff and host-refusal rule are
[`hatsu:aka`](../aka/SKILL.md) § 0's second carve-out** (HR-20), cited, never restated.

**The published test is the same one ao already ran, and its answer is re-used rather than
re-derived** — the `strategy` `nen wc catch-up` reported:

| Ao's answer at § 3 of its own file | What murasaki does |
|---|---|
| **published** — `strategy: merge`; ao **merged** the base in | **push.** The merge is a descendant of `origin/<branch>`, so a plain push is a fast-forward |
| **not published** — `strategy: rebase`; nothing on the remote | **push nothing.** Say so, and name [`hatsu:aka`](../aka/SKILL.md) as the human call that first publishes a branch |

**Those two rows are one decision seen twice, and that is the structural reason murasaki can never
need a force-push.** Ao merges exactly when something is published and rebases exactly when nothing
is, so the only tree murasaki ever pushes is one that already contains `origin/<branch>` as an
ancestor. The verb's exit `1` with `needsForce: true` is therefore **a finding to report, never a
flag to add**: something moved the remote branch under this run, and the maintainer needs to know
before anything overwrites it.

**Never a force form, never a refspec, never `--set-upstream`.** The verb refuses the first two at
exit `2` in every spelling; `--set-upstream` sets an upstream, which is a first publish, and a first
publish is aka's.

**Never squashes.** Not the turn commits, not "just the ones since the last push", not to tidy the
branch before the PR reads it. The commits below `origin/<branch>` are somebody else's history the
moment they are fetched, and rewriting them is the force-push this skill exists to make
unnecessary. **Squashing is [`hatsu:aka`](../aka/SKILL.md) § 4's, once, before the first publish.**

**Never pushes `branch.base`.** The verb refuses the trunk at exit `2`; the `PreToolUse` guard in
`hooks/hooks.json` refuses a raw push on the trunk at the harness level; this skill refuses it at the
rule level.

> **RETIRED at nen `0.5`, superseded at `0.13`.** Step 1's merge half ran through `nen pr
> cascade-main --repo <path> --trunk <base> --no-push` (verified live, by 2026-10-22, at `v0.5.0`,
> `docs/ab/murasaki.md` § *Retired at nen 0.5*); [`hatsu:ao`](../ao/SKILL.md) § 3 now runs both
> halves through `nen wc catch-up`, and step 3 is `nen wc publish`. The shape is unchanged: step 2
> runs **between** the catch-up and the push, and nothing publishes a tree nothing proved.

## 7. What murasaki never does

**No pull request, no label, no merge, no comment, no tag, no deploy.** Composing three skills does
not widen what any of them may do, and murasaki adds one operation of its own — an ordinary
fast-forward push of a branch that is already published. That is the whole of its blast radius.

**It never proposes [`hatsu:aka`](../aka/SKILL.md) or [`hatsu:mukai`](../mukai/SKILL.md)** as a next
step it is waiting on. Both are human calls, and a composite that ends by asking for one has
converted a human call into a nudge — the inversion [`hatsu:ren`](../ren/SKILL.md) § 4 and aka § 1
both refuse.

## 8. Report, and stop

One line: the base and its resolved SHA, rebase-or-merge and why, the conflicts by kind and how the
mechanical ones were resolved, the `iteration.checks` that ran green, whether regression evidence
is still valid or was returned to the caller, and either the pushed SHA or **`not published — nothing pushed`**.

Invoked inside [`hatsu:mukai`](../mukai/SKILL.md) or [`hatsu:en`](../en/SKILL.md), that line is what
the caller continues from; invoked alone, it is the end of the run.

## Residue

1. **RETIRED at nen `0.13`: the push itself** is `nen wc publish` (§ 6), no `--set-upstream`; it
   refuses the trunk and every force form, and reports `needsForce` instead of taking one.
2. **RETIRED at nen `0.5`, superseded at `0.13`: `nen pr cascade-main --no-push`** (§ 6). Both
   halves of step 1 are now `nen wc catch-up`'s, inside ao.
3. **RETIRED at nen `0.13`: the published/unpublished test** is `wc catch-up`'s own, reported as
   `strategy` and re-used here rather than re-run (§ 6).
4. **RETIRED at nen `0.5`: `nen shu test-report`** (kotoamatsukami / tsukuyomi). The suite's verdict is the
   parsed `{tests[], passed, failed, skipped}` document, and the counts are read off it rather than
   restated from memory.
5. **RETIRED at nen `0.5`: `nen/workflow.json` is validated.** `nen schema check --repo <path>` carries
   an `ok  nen/workflow.json` row at the pinned build. § 2's keys are still read here; reading a file
   is not residue.
6. **The incoming-diff reads for an unavailable host merge** (§ 4): `git -C <path> diff --no-renames
   --name-only HEAD...origin/<base>` before the catch-up, and the written set after it
   (`git -C <path> diff --no-renames --name-only <pre-catch-up head> HEAD`, every strategy, and the
   same form from the cleared head after the publish gate's re-probe merged), with the
   `rev-parse` and `rev-list --count` beside them, are raw reads, since no nen verb lists what a
   catch-up would write or wrote, and the
   protected-set comparison stays a recorded judgement because the set is the host's and is not in the
   checkout ([HR-393](../../../docs/ROSTER.md#hr-393)).

Each is run in the open and reported as by-hand, per the Nen-first rule's second half
(`claude/agents/kurapika.md`): a missing verb is a finding, not a gap to route around silently.

## Authority

- **Permitted:** everything [`hatsu:ao`](../ao/SKILL.md) is permitted, one at a time, in § 3's
  order; running the lane's declared `iteration.checks` over the merged tree (§ 5) — `lint` is
  [`hatsu:gyo`](../gyo/SKILL.md), the same gate [`hatsu:aka`](../aka/SKILL.md) § 6 re-runs after
  catch-up, not aka's former full suite; and **one** operation of murasaki's own: a plain, non-force
  push of a **non-base** branch that is **already on the remote**. Authoring a fix for a red merged
  tree is [`hatsu:rasengan`](../rasengan/SKILL.md)'s, under rasengan's own authority.
- **Not permitted:** a first publish; any squash or rewrite of any commit; any force-push; opening,
  editing or commenting on a pull request; any label, merge, tag or deploy; `--no-verify`; pushing
  `branch.base`.
- **Grants no delegation of its own.** Composing a skill does not widen what that skill may do, and
  a run-scoped delegation granted inside a step expires with that step.

## Hard limits

- **Never pushes a branch that is not already on the remote** (§ 6). A first publish is
  [`hatsu:aka`](../aka/SKILL.md)'s, on the maintainer's own call, and reaching a first publish
  through murasaki would make a human call reachable by a composite.
- **Never squashes, and never rewrites any commit** (§ 6). Not the turn commits, not to tidy the
  branch, not because the PR would read better.
- **Never force-pushes** — a rejected fast-forward is reported, never flagged past (§ 6).
- **Never pushes before step 2 has run green on the merged tree** (§ 3).
- **Never pushes past a semantic conflict** — ao's G5 ends this run with nothing on the remote (§ 4).
- **Never opens a pull request** — that is [`hatsu:shibari`](../shibari/SKILL.md)'s step inside
  [`hatsu:mukai`](../mukai/SKILL.md).
- **Never proposes a human call as its next step** (§ 7).
- **Never restates another skill's protocol.** If murasaki and a composed skill disagree, the
  composed skill is right and this file is the bug.
- **Never presents by-hand git as a verb's output** — every step in § Residue is named where it runs.
