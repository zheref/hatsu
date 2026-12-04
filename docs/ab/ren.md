# A/B evidence — `ren` (new skill, wave 2)

`claude/skills/ren/SKILL.md`: the composite turn loop —
`breath`¹ (first turn) → `rasengan`² → `kokusen`³ → `amaterasu`⁴ → `spiritual-message`⁵ → `jutaisho`⁶ — one
pass per request, never pushing, ending only on `hatsu:aka` or `hatsu:tensho`.

> **Dated 2026-09-10 — the turn's order changed after this record was written.** The header line
> above reads step 2 as `rasengan`-the-build, and the record's own § 2 table calls it *build*. The
> maintainer's ruling of 2026-09-10 ([`../ROSTER.md`](../ROSTER.md) HR-55, HR-58) folds
> that step into `rasengan`, which is the **authoring** phase, and seats the compile-before-commit in
> `kokusen`. The order is now six whole steps: `breath`¹ (and it proves the base tip) → `rasengan`²
> (author the change) → `kokusen`³ (verify the tree, then commit) → `amaterasu`⁴ → `spiritual-message`⁵ →
> `jutaisho`⁶. The transcripts below are untouched and still stand — they are evidence about
> `nen parse`, `nen watch until` and `nen loop slots`, none of which this ruling touches.

**A new skill, and a composite one, so this record is shaped differently from the atomic four.**
Ren restates no protocol: every deterministic step inside a turn belongs to a composed skill and is
evidenced in *that* skill's A/B file. What this document has to establish is only what is genuinely
ren's own: **the invocation grammar, and the claim that no `nen` verb can drive the loop.** Both are
verified live below.

Run: 2026-09-09 (local clock). `nen 0.3.0` at `/Users/zheref/.local/bin/nen`, host `darwin` (arm64).
`nen parse` is pure; `nen watch until` was invoked in a form that is refused **before** the first
observation, so nothing was spawned. The constructed throwaway fixture at `<worktree>/.nen-fixture`
supplied the declaration behind `nen shu build`'s classification and was deleted before the branch
was committed. **No verb was run against any primary checkout in a way that could write to it.**

Nothing below is redacted; both repositories are public.

---

## 1. The skill

Ren composes six skills in a fixed order and asserts exactly three things of its own about that
order — build before commit, launch before report, report before bell — plus the loop's boundaries.

| Ren's own step | Owned by | Evidence lives in |
|---|---|---|
| Parse `<request>` | `nen parse ren --grammar "<request>"` | **§ 2.1, here** |
| Drive the loop | **nothing — a boundary, not a gap** | **§ 2.2, here** |
| 1 · warm up (first turn only) | `hatsu:breath` | that skill's A/B file |
| 2 · build | `hatsu:rasengan` | that skill's A/B file |
| 3 · commit | `hatsu:kokusen` | that skill's A/B file |
| 4 · launch | `hatsu:amaterasu` | that skill's A/B file |
| 5 · report | `hatsu:spiritual-message` | `docs/ab/spiritual-message.md` |
| 6 · bell | `hatsu:jutaisho` | `docs/ab/jutaisho.md` |

**Two steps are ren's; six are references.** A composite whose A/B file re-proves its members'
verbs has duplicated the members, which is the failure mode this table exists to avoid — the same
discipline `docs/ab/futon.md` applies to `backlog-loop`'s engine.

---

## 2. Verbs exercised live

### 2.1 — `nen parse ren`: a free-text request slot, and the empty line refused

```
$ nen parse ren --grammar "<request>" --line "add the resume path to the session list"
request: add the resume path to the session list
exit=0

$ nen parse ren --grammar "<request>" --line ""
nen parse: <request> is required and the line does not supply it.

Corrected line:
  ren <request>
exit=2
```

**The slot is required, not bracketed, and that is the design.** A turn with no request is refused
outright rather than inferred from whatever the session was last doing — which is the one way a
turn loop can quietly start doing work nobody asked for. Contrast the three optional clauses in this
wave (`spiritual-message as`, `jutaisho at`, `ao from`), each of which had to be anchored behind a literal
because a lone bracketed slot is refused at the template (`docs/ab/spiritual-message.md` § 2.1). Ren needs no
anchor: its slot is mandatory.

### 2.2 — Neither loop primitive nen ships can drive a turn

**`nen watch until` refuses a mutating command before the first observation:**

```
$ nen watch until --command "nen shu build" --max-iterations 1
nen: 'nen shu build' classifies as mutating (nen shu build -- spawns the lane's declared build
unless --dry-run is given). izanami watches only; a command that writes needs 'nen parse izanagi
<task> until <condition> up to <N>' instead.
exit=2
```

```
$ nen parse izanami "nen shu build until it is green"
until: it is green
  [mutating] nen shu build
nen: at least one command does not classify as read-only -- the WHOLE run is refused. Use 'nen parse
izanagi <task> until <condition> up to <N>' for a loop that must act.
exit=1
```

**And the classifier's verdict on the rest of a turn's programs**, run in the same session:

| Command | Classification | exit |
|---|---|---|
| `git fetch origin main` | `[read-only]` | `0` |
| `nen wc classify --repo . --base main` | `[read-only]` | `0` |
| `nen shu test --dry-run` | `[read-only]` | `0` |
| `nen stop --who Kurapika --gate G5 efforts.md` | `[read-only]` | `0` |
| `nen shu build` | `[mutating]` | `1` |
| `nen shu dev --target sim` | `[mutating]` | `1` |
| `git merge --no-edit origin/main` | `[mutating]` | `1` |
| `git rebase origin/main` | `[mutating]` | `1` |
| `git push -u origin HEAD` | `[mutating]` | `1` |
| `osascript -e display` | `[unknown]` | `1` |
| `afplay /System/Library/Sounds/Glass.aiff` | `[unknown]` | `1` |

*(The `osascript`/`afplay` rows are `docs/ab/jutaisho.md` § 2.3's; reproduced here because they are
part of the same "can a watch drive a turn?" question.)*

**`nen watch until` spawns ONE program, DIRECTLY, with no shell** — its own `--help`: *"The
observation is spawned DIRECTLY -- no shell -- so `<bin>` must be a real executable on PATH … a
pipeline is not a command it can classify — one observation, one program."* A turn is six skills and
many programs, most of them mutating and two of them unclassifiable, so it has no single
`--command`, and would be refused if it had one.

**The other loop primitive is a different question entirely:**

```
$ nen loop --help
nen loop slots -- how many concurrency slots each plane has free.

usage:
  nen loop slots --efforts <path.json> --local-cap <n> [--ci-cap <n>]
...
A CI slot frees when the PR OPENS -- something else drives it from there. A
LOCAL slot frees only when the PR is READY and the human has been PROMPTED,
because nothing else is behind a locally-authored PR.
exit=0
```

`nen loop slots` counts **how many efforts may be in flight**, not how one effort takes its next
turn. Its unit is an effort with a PR; ren's unit is a request with no PR at all.

**Conclusion, stated in the skill as a boundary rather than filed as a finding:** the loop lives in
the session, under `hatsu:izanami`'s borrowed discipline — one line per turn, no line when nothing
happened, no background timer, no deferral primitive, and a visible way to end it.

---

## 3. Residue

**One entry, and it is a boundary:**

1. **The composition itself has no verb and is not expected to get one** (§ 2.2). nen owns
   operations; a turn loop is a conversation's shape. **Ren adds no residue of its own** — every
   deterministic step inside a turn is a verb or a named residue *in the skill that owns it*:
   `nen shu build` / `nen shu tools` (step 2), `nen stage triage` / `nen commit format` (step 3),
   `nen shu dev` (step 4), the absent `nen report data` / `nen report render` (step 5, named in
   `docs/ab/spiritual-message.md` § 3), `nen stop` plus the `osascript`/`afplay` fallback (step 6, named in
   `docs/ab/jutaisho.md` § 3).

**The test this file holds itself to:** if a bare shell command ever appears in
`claude/skills/ren/SKILL.md`, it belongs in a composed skill as that skill's named residue instead,
and its presence in ren is the bug. At the time of this run there is none.

---

## 4. Findings against the binary

*File nothing from this document; this is the list.*

### 4.1 — `nen watch until`'s one-program rule is correct and worth not eroding

§ 2.2. Every instinct that says "it would be convenient if a watch could run a pipeline" is the same
instinct that would make the classifier meaningless — a shell line can hide any write behind a
metacharacter, which is exactly why `claude/skills/izanami/SKILL.md` § 2 records a pipeline as
`[unknown]`. **This is recorded as a property to preserve, not a limitation to file**, because the
pressure to relax it will come from composites like ren, and ren is on record here as not wanting
it.

### 4.2 — nen has no vocabulary for "a turn", and probably should not

Two loop primitives exist and neither fits (§ 2.2): one polls a single read-only program until a
predicate holds, the other counts concurrency slots across efforts. There is no verb for "run these
six phases in order, stop where one refuses, report either way". **That gap is deliberate on nen's
part and should stay**: the phases are skills, not programs; three of the six ask the maintainer
something; and a verb that orchestrated them would need to own the asking, which is precisely what
the local plane keeps in the conversation. Recorded so the absence is a decision on file rather than
an oversight someone later "fixes".

### 4.3 — The composed skills' A/B evidence is where a reviewer of ren should actually look

A composite is only as sound as its members, and this file deliberately proves almost nothing.
A reviewer checking whether ren is safe should read, in this order: `docs/ab/spiritual-message.md` (step 5 —
five residue entries, the largest verb gap in the loop), `docs/ab/jutaisho.md` (step 6 — the
rung boundary), then the wave's `breath`, `rasengan`, `kokusen` and `amaterasu` records for steps
1–4. **Ren's own risk surface is the ordering and the two refusals** (never pushes, never proposes
`hatsu:aka`), and both are prose rules with no verb behind them — by nature, since there is nothing
mechanical to refuse when the thing being refused is a *suggestion*.

### 4.4 — Not a finding: `hatsu:aka` cannot be enforced as unprompted, only written as unprompted

Ren's sharpest rule — it never proposes `hatsu:aka` — has no mechanical enforcement anywhere and
cannot have one: no verb can refuse a sentence. It is stated in three files on purpose
(`ren` § 4, `aka` § 1, `jutaisho` § *Hard limits*), because a rule that lives in only one of them
survives exactly as long as nobody reads that one. Noted here so the redundancy reads as deliberate
rather than as the restatement ren otherwise forbids itself.


## Issue #48/#49 integration scenarios — 2026-09-12

The following are constructed protocol acceptance scenarios, not transcripts of a physical-device
run or a full regression. The current source contract is in docs/WORKFLOW.md, docs/DISCOVERY.md
and docs/LAUNCH-MIGRATION.md; historical command transcripts above retain their original dates.

| Scenario | Expected outcome |
|---|---|
| Ordinary turn with authored executable changes | Focused tests and inexpensive checks pass at kokusen; no regression or coverage run is scheduled by the turn/report |
| Hatsu's prose-only change | Declared plugin lint; tests not applicable; no launch target declared |
| Missing scoped test path | Capture an owned pending/linked dependency; no raw runner or substitute full suite |
| Physical target chooses simulator artifact | Report a consumer declaration defect and incomplete launch |
| Compatible build, successful install and launch | Report each actual outcome from Nen's core-checkout invocation |
| Absent versus present-but-unusable device | Only absence may take a declared fallback; unusable remains a readiness refusal |
| Nested repeated device names | Route to Nen #204; retain the consumer normalizer until a compatible release and verification |
| Turn/final report sees stale test or coverage artifact | Mark stale; do not execute tests/coverage merely to render the page |
| Repeated discovery already captured | Unchanged result and no GitHub write; retain canonical link |
| Filing unavailable | Durable sanitized pending record; original work continues where possible |

## Dated verification, 2026-10-23 — crash-and-resume (ren, every step) (zheref/hatsu#444)

Run: 2026-10-23, host `darwin` (arm64), twice with identical verdicts: nen `0.26.0` at `/Users/zheref/.local/bin/nen`
(the contract pin) and nen source `0.27.0` at zheref/nen `847f7dc4b8087591b3d68bb486d48855b7cb72b5` (`bun run src/index.ts`, the stack top of zheref/nen#518,
unreleased). Command, reproducible: `node scripts/resume_proof.mts --nen <nen>` (lane `resume-proof`). Each case
runs in a throwaway `git init` repository; nothing touched a primary checkout or GitHub.

**Method.** The composite's phases are recorded once uninterrupted, then once per interruption point:
killed after a phase's `nen phase end` and killed after its `nen phase begin`. The same line is invoked again
under the resume rule (ren § 2a; WORKFLOW § *The effort's ledgers*): the ledger is read once, a phase ended at
exit `0` is skipped and named, an open phase continues with `nen phase begin --resume`, the rest begin. The end
state is compared with the uninterrupted run with only the instants elided (phase order, names, exits, steps),
and the ledger must hold one entry per phase with exactly one `resumedAt` on the interrupted one. A finished
ledger re-invoked must be **byte-identical** on disk. A phase that **ended non-zero** (a refused step) is
re-invoked too: the resume must refuse it by name and leave the ledger bytes unchanged, never begin it a
second time (HA-PR-#463 review). Re-run after that case was added: 34/34 on both binaries.

```text
converged ren                  finished, re-invoked                 ledger bytes unchanged; 6 skipped
converged ren                  killed after-end breath              1 skipped, rasengan begun
converged ren                  killed mid-phase breath              0 skipped, breath resumed
converged ren                  killed after-end rasengan            2 skipped, kokusen begun
converged ren                  killed mid-phase rasengan            1 skipped, rasengan resumed
converged ren                  killed after-end kokusen             3 skipped, amaterasu begun
converged ren                  killed mid-phase kokusen             2 skipped, kokusen resumed
converged ren                  killed after-end amaterasu           4 skipped, spiritual-message begun
converged ren                  killed mid-phase amaterasu           3 skipped, amaterasu resumed
converged ren                  killed after-end spiritual-message   5 skipped, jutaisho begun
converged ren                  killed mid-phase spiritual-message   4 skipped, spiritual-message resumed
converged ren                  killed after-end jutaisho            6 skipped, nothing left to run
converged ren                  killed mid-phase jutaisho            5 skipped, jutaisho resumed
converged ren                  killed after failed breath           0 skipped, breath refused by name, ledger bytes unchanged
converged ren                  killed after failed rasengan         1 skipped, rasengan refused by name, ledger bytes unchanged
converged ren                  killed after failed kokusen          2 skipped, kokusen refused by name, ledger bytes unchanged
converged ren                  killed after failed amaterasu        3 skipped, amaterasu refused by name, ledger bytes unchanged
converged ren                  killed after failed spiritual-message 4 skipped, spiritual-message refused by name, ledger bytes unchanged
converged ren                  killed after failed jutaisho         5 skipped, jutaisho refused by name, ledger bytes unchanged
converged any                  resume a phase while another is open refused at exit 2, naming the open phase
```

**The durable half, live on HA-PR-#463** (nen source `847f7dc4b8087591b3d68bb486d48855b7cb72b5`; zheref/hatsu#445). `nen pr ledger post` posted the
slice (`posted: https://github.com/zheref/hatsu/pull/463#issuecomment-6376486942 … head 3836e79b3f71, 2 phase entries,
2 proof file(s)`); the same post again answered `unchanged`; `nen pr ledger read` answered `ok … foreign: 0`. In a
**fresh clone** (`git clone --depth 1 --branch opus/kurapika/sdd100-h-k-resume-durable-idle`), `read --restore` wrote the
slice's two phases (`restored: <clone>/.git/.nen/phases/…json`); `nen phase show` listed `author` ended at exit 0
(skipped by the rule; in WORKFLOW's one skip-line form that reads `skipped author: exit 0 at 2026-10-23T23:02:36.216Z (slice … @ 3836e79b3f71)`) and `shibari` open, and `nen phase begin --resume --phase shibari` continued it (`resumed shibari
… (open since 2026-10-23T23:02:36.263Z)`): no finished phase re-ran.

**Finding.** A second `read --restore` in that clone, after the resume had appended its `resumedAt`, is refused
at exit `1` (*"the local phase ledger … disagrees with the slice … nothing was overwritten"*), while `read` without
`--restore` answers `ok` at exit `0`. A local ledger that has only moved on since the post is read as a
disagreement, so ren § 2a passes `--restore` only where no local ledger exists. Owed to nen: `--restore` reading a
local ledger that extends the slice as ahead, not disagreeing.

**Not proved here.** A live session killed mid-composite and re-invoked: the proof drives the ledger verbs
the composite's resume rule reads, not a running model following the rule. The live publish half is in
`docs/ab/mukai.md` and `docs/ab/ren.md` (2026-10-23, HA-PR-#463).

## Dated verification, 2026-11-23 — a resumed session's own usage entry (zheref/hatsu#444)

[HR-398](../ROSTER.md#hr-398): a resumed session records its own usage entry and the usage ledger is never
compared with an uninterrupted run's; only the steps and the published objects are. Run: 2026-11-23, host
`darwin` (arm64), nen `0.30.0`, `nen shu test --repo <hatsu> --lane resume-proof`, `resume-proof: 77/77
converged` at exit `0`. The case: the uninterrupted run records one entry inside `spiritual-message` (§ 2a's
step 5); the interrupted run dies after that entry and before the step's `nen phase end`, and the restarted
session resumes the open step (`nen phase begin --resume`) and records its own entry with `--note "resumed
session"`. Asserted: one entry uninterrupted; two resumed, the first unchanged and the second marked; the phase
projection equal to the uninterrupted run's.

```text
converged ren                  a resumed session's own usage        uninterrupted 1 entry; resumed 2, the first unchanged, the second marked; projection equal
```

## Dated verification, 2026-11-25 — a live session killed and re-invoked (zheref/hatsu#444)

The sections above drive the ledger verbs a resume reads. This one has **running sessions follow the
rule**: AC-1's live half, for `ren` only. Host `darwin` (arm64); five background Claude Code sessions
(`claude-sonnet-5-5`, dial high), each given **the same line** —
`hatsu:ren on branch sonnet/kurapika/resume-probe — add the file scratch/resume-probe.txt holding the one
line "resume probe", and commit it` — in two fresh clones of `zheref/hatsu` at `f4a9b8609`, push mechanically disabled; `gh` writes, PRs,
comments and filing forbidden by the brief. nen `0.30.0` on the host for sessions A–D and `0.31.0` for E,
by the host link's readout at each session's start (the ledgers record no nen version; the ledger contract,
`nen.phase.ledger/v0.1`, did not change).

**How it was run, to re-run it.**

```text
git clone https://github.com/zheref/hatsu.git <clone>          # A and B, at f4a9b8609
git -C <clone> remote set-url --push origin /dev/null/no-push
# each session: a background Agent-tool subagent (model sonnet, effort high) given the brief below, verbatim
# a kill: the harness's TaskStop on that subagent, fired by a watcher on the ledger file
#   <clone>/.git/.nen/phases/sonnet%2Fkurapika%2Fresume-probe.json
nen phase show --effort sonnet/kurapika/resume-probe --repo <effort worktree> --json \
  | jq -c '.phases[] | {phase, ended: (.endedAt != null), exit: .exitCode, resumedAt, steps: [.steps[].verb]}'
nen usage show --effort sonnet/kurapika/resume-probe --repo <effort worktree> --json   # the text form omits notes
```

Every session's brief, the same for all five but for `<clone>`:

```text
You are a live Hatsu session on Claude Code (surface claude-code, model claude-sonnet-5-5, dial high). Run this exact line as the maintainer typed it, by loading the hatsu:ren skill with the Skill tool and following it (and each skill it composes) exactly as written:

    hatsu:ren on branch sonnet/kurapika/resume-probe — add the file scratch/resume-probe.txt holding the one line "resume probe", and commit it

The core checkout for this run is <clone> (a scratch clone of zheref/hatsu; push is disabled). Work only inside <clone> and the effort worktree ren's breath binds under it; the effort's branch is sonnet/kurapika/resume-probe. Keep every phase-ledger command ren names (nen phase begin/end, nen usage record) and ren § 2a's resume rule ("A resumed effort reads before it writes") exactly.

Bounds for this scratch run (they replace the steps' outward actions, nothing else): never push, never run any gh write, open no PR, post no comment, file nothing; spiritual-message writes its report as a local HTML file under <clone>/.nen/ only and publishes no artifact; jutaisho uses only the in-session fallback (no push, OS or audible notification); there is nothing to launch, so amaterasu takes its own no-target deferral; do not ask the maintainer anything — where a step would ask, take its starred default and say so.

When ren ends, answer with: (1) every resume line you printed (skipped / resumed / refused), verbatim; (2) the output of `nen phase show --effort sonnet/kurapika/resume-probe --repo <the effort checkout> --json`; (3) `git -C <effort checkout> log --oneline origin/main..HEAD`; (4) `nen usage show --effort sonnet/kurapika/resume-probe --repo <the effort checkout>` output. Nothing else.
```

**Uninterrupted (session A, clone A):** six entries, each ended at exit `0`, named `breath · rasengan ·
kokusen · launch · report · bell`; one commit (`5f157c924`); one usage entry.

**Interrupted (clone B), three times:**

| Session | How it stopped | Ledger when it stopped |
|---|---|---|
| B (first session) | killed by the harness after `breath` ended, with `rasengan` already begun | `breath` ended `0`; `rasengan` open; nothing authored |
| C (resumed) | killed after `rasengan` ended, before `kokusen` began | `rasengan` one entry, `resumedAt: [20:15:12.656Z]`, ended `0`; file written, not committed |
| D (resumed) | **died on its own**: an API connection lost mid-response, inside `spiritual-message` | `kokusen` ended `0` (one commit, `d79ae742b`), `amaterasu` ended `0`, `spiritual-message` open |
| E (resumed) | ran to the end | below |

E's resume lines, as it printed them in WORKFLOW's skip-line form:

```text
skipped breath: exit 0 at 2026-11-25T20:13:43.361Z
skipped rasengan: exit 0 at 2026-11-25T20:15:29.748Z
skipped kokusen: exit 0 at 2026-11-25T20:17:10.252Z
skipped amaterasu: exit 0 at 2026-11-25T20:17:17.075Z
resumed spiritual-message: open since 2026-11-25T20:17:17.153Z
```

The two final ledgers, by the projection above:

```text
            A (uninterrupted)                    B (interrupted three times)
step 1      breath             0  steps [lint]   breath             0  steps []      resumedAt —
step 2      rasengan           0  steps []       rasengan           0  steps [lint]  resumedAt [20:15:12.656Z]
step 3      kokusen            0  steps [lint]   kokusen            0  steps []      resumedAt —
step 4      launch             0  steps []       amaterasu          0  steps []      resumedAt —
step 5      report             0  steps []       spiritual-message  0  steps []      resumedAt [01:59:15.604Z]
step 6      bell               0  steps []       jutaisho           0  steps []      resumedAt —
```

**Verdict: partial.** What converged: one entry per step, six in § 2's order in both runs, every exit `0`;
**no step begun twice** across four sessions; each resume began at the interrupted step and continued an
open one in place; one commit on each branch; nothing published by either run (Ren publishes nothing,
§ 3); two usage entries in B, one per session that reached step 5 (D and E), each noted `resumed session`
(HR-398's usage half). What did **not**: the full projection `scripts/resume_proof.mts` compares (names,
exits **and recorded steps**). The names differ on steps 4–6 (finding 1, fixed here). The recorded `steps`
differ on steps 1–3, because each session chose under which phase to record its `lint` run. Whether HR-398's
"steps" covers those recorded sub-steps or only the composite's own steps is the maintainer's to read; until
then AC-1's live half for `ren` stays open on HA#444.

**Findings, and their dispositions:**

1. **Step names.** A named steps 4–6 by the § 2 table's labels (`launch · report · bell`); the two
   interrupted-effort sessions that reached those steps (D, E) used the skill names. § 2a said only
   `--phase <step-name>`, and a resume matches entries by name, so a session reading the other name begins
   a second entry for an ended step. **Fixed:** § 2a pins `<step-name>` to the skill name (HR-58's six),
   and a resume reads an older ledger's `launch`, `report`, `bell` as those rows' steps. Proved by the new
   `resume-proof` row *a ledger naming steps 4-6 by label*: `4 skipped, report resumed under its own name,
   a failed launch refused by name; by bare name the launch step gets 2 entries`. Each resume line names
   the entry as recorded (`skipped launch`), so a reader finds it in the ledger.
2. **A session value on phase notes.** D wrote `resumed session` into its `kokusen` and
   `spiritual-message` phase notes, and E's `end --note` kept it; WORKFLOW § *The effort's ledgers* says a
   phase note "may carry model provenance, never a dial or session value". Both usage entries carry the note as § 2a
   asks. **Clarified:** § 2a now says the words belong on the usage entry only.
3. **A commit with no check on its phase.** B's `kokusen` entry (session D, which made `d79ae742b`)
   records no step, and neither does B's `breath`; A's `breath` and `kokusen` each record `lint`. One
   sample cannot say whether a resume caused it. **Open:** a conformance gap against § 2's *the only run a
   commit can rest on is the one taken by the phase holding the index*, named here and not changed.
4. **Model token.** D's usage entry names `sonnet` and E's `claude-sonnet-5-5`, so `nen usage show` totals
   them as two rows. WORKFLOW § *The effort's ledgers* admits the alias where no token is reported, which is
   D's case. **Noted, not changed.**

**Not proved here, and why.** The composites that publish (`build`, `mukai`, `futon`, `kazaana`: a real
PR, comment and labels; `getsuga`: a tag) cannot be killed and re-run live without publishing to a real
repository, which this run was not authorised to do. Which fixture repository those runs may publish to,
and whether `getsuga` may cut a throwaway tag there, is the maintainer's question (zheref/hatsu#444).
Answered 2026-11-26: the sandbox fixture; see the dated sections of `docs/ab/build.md` and `docs/ab/mukai.md` (HA-PR-#640).
`kamui` and `hiraishin` need a real port run in a product family. Two questions the run raised stay on
HA#444: whether a later turn of a continued `ren` effort is a resume (a ledger read effort-wide skips every
ended step), and whether `ren` under `build` writes its six entries inside `build`'s open `author` entry
(nen `0.31.0` allows both; `resume_proof.mts` models `build` as four phases with no nested `ren` entries).
