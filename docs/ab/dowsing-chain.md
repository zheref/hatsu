# A/B evidence — `dowsing-chain` (zheref/hatsu#446)

`claude/skills/dowsing-chain/SKILL.md`: a product family's members read into one private Spec Kit canon in
its spec repository, the constitution merged first, then folders in waves at **G2**. zheref/hatsu#446 asks
for **the first capture and its proof in this file**: the family declared on every member and on the spec
repository (HR-16), a member that differs refused by name, and a first capture ending with an index,
coverage per member and its pull requests at their merge prompts. **This file is the dated record**,
criterion by criterion: each command as it ran, its exit code and its output. **A stale record is a
finding** — the date is part of it.

**Redaction** ([`PUBLIC-REDACTION.md`](../PUBLIC-REDACTION.md)). The family is private and so are its
four repositories, so this public file names none of them: *the spec repository*, *member A*, *member B*
and *member C*. The letters are this file's ordinals, **not** the legend's `<product-repo-A>` …
`<product-repo-E>` letters, and they map onto nothing else. In output, `<family>`, `<spec-repo>`,
`<member-A>` … `<member-C>`, `<code-A>` … `<code-C>` and `<platform-A>` … `<platform-C>` stand for the
family's slug, the repositories' slugs, their registry codes and their platforms; `<scratch>` is the run's
scratch directory. Pull requests in the private repositories are named by ordinal (*spec PR 1*), never by
link, and no commit of a private repository is named by its sha.

## 1. Run conditions

**Run: 2026-11-30 (UTC, about 20:50), nen `0.31.0` on PATH, host `darwin` (arm64), from the effort
`claude/cc-bankai/ha446-first-capture-proof` cut at `9a5d31873` (plugin `0.182.0` on `main`).** Every read of
the family is a GitHub read through the maintainer's own credentials (`gh api`, `gh repo view`, `gh pr
list`), its result written only to `<scratch>`. **Nothing was written to any of the four repositories**,
and no checkout of them was opened. Each registry was read from its repository's default branch (`main`
on all four), then read again pinned to the tip commit the first read saw, byte-identical:

| Repository | Default-branch tip committed |
|---|---|
| the spec repository | 2026-11-17 |
| member A | 2026-11-10 |
| member B | 2026-11-17 |
| member C | 2026-11-15 |

## 2. AC-1 and SC-1 — one declaration per repository, merged at G2, the spec repository private

**AC-1** — *each member and the spec repository carry the same family declaration through one pull request
each, merged by the maintainer at G2, and the spec repository reads private.* **SC-1** — *1 declaration
pull request per member plus 1 on the spec repository, all merged, before the first capture starts.*

**The spec repository reads private**, by the read dowsing-chain § 1 makes:

```
$ gh repo view <spec-repo> --json visibility --jq .visibility
PRIVATE
exit=0
```

All three members read `private` too (`gh api repos/<member> --jq .visibility`, exit `0` each);
dowsing-chain § 1 drops a `PUBLIC` member before the agreement, so none is dropped.

**One declaration pull request per repository, each merged by the maintainer** (`gh pr list --state merged
--search "families"` on each member, `gh pr list --state all` on the spec repository, exit `0` each; titles
paraphrased, since each names the family):

| Repository | Pull request | What it declares | Merged (UTC) | Merged by |
|---|---|---|---|---|
| the spec repository | spec PR 1 | adopts Hatsu and declares the family's spec repository (`nen/repos.json` `families[]`, `nen/workflow.json` with the `spec` block) | 2026-11-10 04:57 | `zheref` |
| member A | its declaration PR | declares the family and its codes | 2026-11-10 04:56 | `zheref` |
| member B | its declaration PR | declares the family and its codes | 2026-11-15 14:56 | `zheref` |
| member C | its declaration PR | declares the family; the member's code becomes the one `families[]` names | 2026-11-15 14:55 | `zheref` |

Each is one pull request on a repository whose role is `consumer` or `spec`, so its gate is **G2**
(`nen repo classify`'s role rule). The constitution (spec PR 2, § 5 below) merged on 2026-11-17, after all
four: **SC-1 holds** — four declarations, all merged, before the capture's first step.

**The declaration reads as one family**, through the verb that lists it:

```
$ nen repo family <family> --repo <scratch>/spec
family <family>: spec <spec-repo> · role spec · gate G2
  <code-A> <member-A> <platform-A>
  <code-C> <member-C> <platform-C>
  <code-B> <member-B> <platform-B>
exit=0
```

*The same declaration* is this record's § 3 green run: the four copies of `families[]` agree.

## 3. AC-2 — a member whose declaration differs is refused, the member and the difference named

**AC-2** — *given a member whose declaration differs from the spec repository's, when a capture starts,
then the capture refuses with the member and the difference named.*

dowsing-chain § 1 reads the spec repository's `families[]` as the truth and refuses a member's differing
copy (HR-16). Before this record that refusal had no runnable form that named anything: lane
`spec-family-guard` compared the fixture's two copies inline and printed only an exit code, and no nen verb
compares two registries (`nen repo family` reads one). **This change adds the comparison dowsing-chain § 1
now cites, `scripts/spec_family_agree.mts`** ([`spec-repo.md`](../config/spec-repo.md), the paragraph *The
family agreement*), owed to nen and named as residue: read-only, exit `0` every member agrees, exit `1` the
refusal (`missing-configuration`, each differing path printed with both values), exit `2` a wiring fault.
Lane `spec-family-agree-guard` proves its cases, lane `spec-family-guard` runs it over the spec-family
fixtures.

**Green — the four real copies, read from each default branch into `<scratch>`:**

```
$ node "$hatsu_root/scripts/spec_family_agree.mts" --spec <scratch>/spec/nen/repos.json \
    --member member-A=<scratch>/member-A/nen/repos.json \
    --member member-B=<scratch>/member-B/nen/repos.json \
    --member member-C=<scratch>/member-C/nen/repos.json
ok       member-A: families[] equals the spec repository's
ok       member-B: families[] equals the spec repository's
ok       member-C: families[] equals the spec repository's
spec-family-agree: 3 member(s) agree with the spec repository's families[]
exit=0
```

The four files differ byte for byte (each registry also carries its own consumers and product codes); their
`families[]` arrays are equal.

**Red — a scratch copy of member B's registry with one field changed** (its own `platform`, set to
`desktop`, at `families[0].members[2].platform`; the real repository untouched):

```
$ node "$hatsu_root/scripts/spec_family_agree.mts" --spec <scratch>/spec/nen/repos.json \
    --member member-A=<scratch>/member-A/nen/repos.json \
    --member member-B=<scratch>/red-member-B/nen/repos.json \
    --member member-C=<scratch>/member-C/nen/repos.json
ok       member-A: families[] equals the spec repository's
refused  member-B: families[] differs from the spec repository's in 1 place(s)
         families[0].members[2].platform: spec "<platform-B>" · member "desktop"
ok       member-C: families[] equals the spec repository's
spec-family-agree: refused -- 1 of 3 member(s) differ from the spec repository's families[] (missing-configuration, HR-16: a declaration PR at G2)
exit=1
```

The refusal names the member (`member-B`; a live run passes the registry code as the label) and the
difference (the path, the spec repository's value, the member's value). **AC-2 holds for the comparison
dowsing-chain § 1 runs, on the real copies.** Not run: a capture session started against a drifted member. No real member
is drifted, and drifting one would mean writing to a private repository; the refusal is the same command
over the same files.

The lane's own run, at this record's head:

```
$ nen shu test --lane spec-family-guard --repo <checkout>
ok    the member's families[] equals the spec repository's
ok    red path caught: a member copy whose families[] differs is caught
ok    the refusal names the member (FI) and the difference (members[0].platform, both values)
ok    a member copy whose keys are reordered still agrees
ok    red path caught: a member with no families[] is refused, the absence named
ok    red path caught: a spec repository copy with no families[] is a wiring fault (exit 2)
spec-family-guard: every read holds over scripts/fixtures/spec-family/, and every red path is caught
exit=0
```

(Excerpt: the six `families[]` rows of the lane's twenty; `FI` is the fixture's fictional code.)

The script's own cases are lane `spec-family-agree-guard` (`nen shu test --lane spec-family-agree-guard
--repo <checkout>`, exit `0`): agreement, the named refusal, array order, numbers by source text, inert
output, and every wiring fault at exit `2` — including a member that cannot be read, a bad or duplicate
label, and the script reached through a symlink of another name. Its coverage capture reads
`scripts/spec_family_agree.mts` at 100% of lines (154/154) and 94.12% of branches (64/68).

## 4. The repin — the spec verbs released and pinned

AC-3's precondition, *the spec verbs released and pinned*: `nen/contract.json` → `dependency.minimum` reads
`0.31` and the binary on PATH reads `0.31.0`, past zheref/nen#493 (released through zheref/nen#514 and
zheref/nen#517). `nen spec --help` at that binary lists all eleven verbs (`number`, `check`, `cite-check`, `index`,
`inventory`, `diff`, `converge`, `coverage`, `parity`, `tasks groups`, `trace`) plus `due`; dowsing-chain's
*Residue* reads *all shipped at the pin*.

## 5. AC-3 and AC-4 — the first capture's first wave

**AC-3** — *the first capture ends with an index, coverage numbers per member and the constitution plus
one wave of folders as pull requests at their merge prompts.* **AC-4** — *every statement written into the
spec cites a member's code at a commit with a confidence tier, or is marked unknown, and no product name
reaches a public tree.*

The facts below come from the session that verified and published the wave, as its redacted fact sheet
gave them; times are UTC. Commits in the spec repository are counted, never named by sha (the redaction
paragraph above).

### 5.1 How the wave was made — two runs, one tip

- **The constitution: spec PR 2**, authored and clarified on 2026-11-15 (`CL-001` … `CL-006`), merged by
  the maintainer on 2026-11-17 12:30. It merged before any folder, as dowsing-chain § 3 requires, and its
  merge commit is the wave's base.
- **2026-11-17, an earlier run on another surface captured the wave and stopped before dowsing-chain § 7.**
  It made ten commits on a local-only branch between 13:05 and 14:06 — member B's inventory, the source
  findings for the three members, folders 001 … 004 one commit each, the index and trace, two examiner
  settlement rounds (the first also amends the constitution `1.0.0` → `1.0.1`) and a marker-shape fix —
  and opened no spec PR.
- **2026-11-30, this verification session re-ran the holds and republished from a new branch at the same
  tip**; the earlier branch is left untouched. A plain `git push -u` created the remote branch at that tip
  (exit `0`, 0 behind the base).
- **Code review round 1** (scope `code`, Nobunaga, tier deep): 0 critical · 1 major · 7 minor · 3 nits, all
  settled, 11 rows: **9 fixed**, one of them (the run record, § 5.2) at the dowsing-chain § 7 boundary once
  the PR existed; **1 pushed back** (a machine-local field the verb emits, with precedent on main); **1
  deferred** to zheref/nen#657 (the CON-40 delivery head-prefix row), whose fix is merged and awaits a nen
  release. The branch fixes are three commits on 2026-11-30: each copied
  contract's source named at its pinned sha; the constitution `1.0.1` → `1.1.0` (a product rule's open
  question moved out of prose into its own line ending in one clarification marker, a MINOR change under
  the pinned Spec Kit `v1.2.2` versioning rule, with Ratified and Last Amended dates); and each folder's
  Assumptions lines quoting the constitution's ruled topic and answer verbatim. A plain push, exit `0`.
  **The wave branch's tip: 13 commits on the base = the earlier run's 10 + today's 3**, each carrying
  exactly `Hatsu-Agent: kurapika`.
- **Code review round 2** (the extra round): 0 critical · 0 major · 1 minor · 2 nits, all on the PR body
  draft and all fixed there; no commit on the branch changed.

### 5.2 The run record

`nen run record read --schema hatsu.spec.run/v0.1` → `valid`, exit `0`, but **stale** as found: it read
`next: capture`, written 2026-11-17 12:32, before any folder was committed, so its marker counts read `0`.
It was **rewritten at the dowsing-chain § 7 boundary** (dowsing-chain § 11: *rewritten at every boundary*) by `nen run
record write`, now `next: wait`, and reads back `valid`. Its schema has no field for the constitution's
marker or for an inventory's verdict, so neither is in it.

### 5.3 The holds — every folder, at nen `0.31.0`

| Verb | Folder 001 | 002 | 003 | 004 | Constitution |
|---|---|---|---|---|---|
| `nen spec check` exit | 0 | 0 | 0 | 0 | 0 |
| findings (critical/high/medium/low) | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 |
| requirement lines (cited · marked · ruled) | 39 (2·35·2) | 26 (2·24·0) | 17 (1·16·0) | 18 (2·16·0) | 18 (11·1·6) |
| open markers: clarification · ruling · unverified | 25·12·0 = 37 | 15·10·0 = 25 | 11·6·0 = 17 | 10·7·0 = 17 | 1·0·0 = 1 |
| `nen spec cite-check --verify-excerpt` exit | 0 | 0 | 0 | 0 | — |
| citations resolving / total, excerpt mismatches | 292/292, 0 | 209/209, 0 | 142/142, 0 | 145/145, 0 | — |
| citation tiers: declared · observed · inferred | 214·75·3 | 156·50·3 | 106·34·2 | 120·24·1 | — |

- **97 open markers**: 96 in the four folders (61 clarification · 35 ruling · 0 unverified) and 1
  clarification on the constitution, added by round 1's constitution amendment (the constitution read 17 lines and 0
  markers before it). The folder results were identical when the holds were re-run after round 1.
- **Folder requirement lines: 100** = 78 requirements (63 FR + 15 SC) + 22 story lines.
- **788 citations, 788 resolving, 0 excerpt mismatches**: 596 declared · 183 observed · 9 inferred, every
  inferred one in a `research.md`. By member: A 289 · B 330 · C 169. The member checkouts were read through
  git objects only, and their working-tree status was byte-identical before and after.
- **Copied contracts: 20/20 verbatim**, each compared byte for byte with its member source at the pinned
  sha (`git cat-file blob`).

### 5.4 Index, trace, coverage, parity — dowsing-chain § 7

- `nen spec index --write` exit `0` and `nen spec trace --family <family> --write` exit `0`, both
  `current · action none`: **byte-identical on regeneration**, before and after round 1. The trace counts
  78 requirements.
- **Inventories** (`nen.spec.inventory/v0.1`): member A 3,617 rows, verdict **`partial`** (one build-config
  file that two targets list is not a file at the sha); member B 11,222 rows, `read`; member C 1,165 rows,
  `read`.
- `nen spec coverage` over the three inventories, exit `0`, covered/total per kind:

| Kind | Member A (`partial`) | Member B | Member C |
|---|---|---|---|
| screen | 0/44 | 0/29 | 0/35 |
| state | 0/48 | 0/19 | 0/25 |
| event | 0/unknown | 0/unknown | 0/0 |
| shifter | 0/48 | 0/19 | 0/33 |
| selector | 0/48 | 0/20 | 0/34 |
| producer | 0/56 | 0/21 | 1/34 |
| service | 0/39 | 0/22 | 0/43 |
| model | 0/8 | 0/31 | 0/6 |
| flag · strings · analytics | 0/unknown · 0/unknown · 0/unknown | 0/unknown · 0/unknown · 0/unknown | 0/unknown · 0/1 · 0/unknown |
| navigation | 0/unknown | 0/unknown | 0/0 |
| test | 6/3209 | 18/10850 | 9/927 |
| snapshot | 0/117 | 0/211 | 0/27 |
| requirements cited · tested · tasked | 7/78 · 2/78 · 64/78 | 6/78 · 6/78 · 64/78 | 5/78 · 2/78 · 64/78 |
| tasks traced | 149/149 | 149/149 | 149/149 |

  Coverage is reported for **all three members** (100% of the family), with member A's denominators from a
  `partial` inventory; **nothing here is complete**, and the numbers say so.
- `nen spec parity --family <family>` **exit `1`**, stated as such: unhandled rows are present, as expected
  before the rulings. **102/189 handled** — 59 present · 43 mirror · 0 map · 0 drop-with-note · 0
  target-only · 55 differs · 32 absent · 0 open · 0 malformed. Per folder: 001 38/75 · 002 26/48 · 003
  17/33 · 004 21/33.

### 5.5 Scans and other local checks

| Scan or check | Verdict |
|---|---|
| private-name guard, `--target` the spec repository, over the branch diff | exit `0`, **skipped by the script's rule: the target is `PRIVATE`** — not a content pass |
| secrets, range: gitleaks `8.30.1` (release asset SHA-256-verified, installed binary byte-identical), `detect --log-opts base..HEAD --redact --exit-code 1` | no leaks, exit `0`: 10 commits (~6.51 MB) first, then all 13 (~6.52 MB) after round 1 |
| secrets, staged: `protect --staged --redact --exit-code 1` | no leaks, exit `0`, before each of today's 3 commits. **Not evidenced for the earlier run's 10 commits**: nothing shows they were scanned staged, as dowsing-chain § 4 requires; the range scan covers those bytes after the fact |
| secrets, tree: `detect --no-git` over the spec, capture and constitution directories | 3 × no leaks, exit `0` |
| forbidden trailers (the CI-pinned reader, digest-verified, `--forbidden-only`) | 13/13 commits, exit `0` |
| `nen schema check` | exit `0`, one warning: the spec repository's `gates.json` `delivery.head_ref_prefixes` does not cover the branch's `claude/` prefix, so a PR from it is not a CON-40 delivery PR |
| `nen shu lint`, `build`, `test` | exit `4` each: declared unsupported on the spec lane, nen's reasons quoted |

**dowsing-chain § 6's challenge**: two settlement commits amend every folder's spec, plan, data model, parity and tasks;
round 1 names Lippo, Buhara, Bisky and Satotz, round 2 Lippo, Satotz and Buhara. Settlement was by
amendment: no folder's Clarifications section carries a reason line, and **the reviewer-owned
`checklists/capture.md` rows are all unticked** — they are the reviewers', not the author's, to tick.

### 5.6 The wave pull request

Before opening, the body was checked: process kind, jobs `schema` + `parity`; `nen pr body-check` exit `0`
(11/11), the section, Delivery, evidence and Development-link guards exit `0` (prose-budget warnings only).
Review routing: `nen review scopes --base origin/main` raises one scope, `code` (Nobunaga, budget 2),
claiming all 63 changed paths, 0 unclaimed. Review round 2 came back with 0 critical · 0 major · 1 minor ·
2 nits, all on the body and fixed there.

**The wave PR: spec PR 3**, opened 2026-11-30 on the wave branch's tip (the 13 commits), gate **G2**. Its
checks `readiness`, `forbidden-commit-trailers` and `trailer-policy-runner` read success, its merge state
`CLEAN`, 0 review threads, no reviewer requested. `nen pr ready`, exit `1`, verbatim but for the
repository's name:

```
<spec-repo>#3: not-ready: a configured reviewer's round is still owed at the current head (CON-32b): copilot (no round at head)
```

That is its one failing row of six. The Copilot and Bugbot rounds are waived by the maintainer (the waiver
reconfirmed on 2026-11-23).

**AC-3 is met under the maintainer's bot-round waiver**: the index and trace regenerate byte-identical,
coverage is reported per member, and the constitution (spec PR 2, merged) plus one wave of four folders
(spec PR 3, at G2; `nen pr ready` not-ready only on the waived Copilot row) stand as pull requests. Without the waiver, one Copilot round is owed on spec
PR 3.

**AC-4**: every requirement line in the four folders ends in a citation at a member sha with a tier, a
ruling, or exactly one marker (`nen spec check` exit `0` on each; 788/788 citations resolve with their
excerpts). Its
public half holds for this record: every file this change writes passes the private-name guard
(`scripts/private_name_check.sh`) and the product-term guard (`scripts/product_term_check.sh`, over a
scratch list of the family's names and codes; the maintainer's default list is absent on this machine, so
the default form exits `2`).

## 6. SC-2 — an open point for the maintainer

**SC-2** reads *1 first capture on 1 family ending with coverage reported for 100% of its members and
**4 pull requests** at their merge prompts.* dowsing-chain § 7 opens **one pull request per wave** of
`spec.capture.foldersPerPr` folders, and the spec repository declares `foldersPerPr: 4` (its
`nen/workflow.json`, read at its default-branch tip). A first capture is therefore **two** pull requests, the
constitution and one wave carrying four folders, which is also what AC-3 asks for (*the constitution plus
one wave of folders*). SC-2's *4 pull requests* matches neither, unless it counts folders.

What this capture shows against SC-2: coverage is reported for all three members (§ 5.4, member A's from a
`partial` inventory), and its pull requests are the constitution (spec PR 2, merged) and one wave PR
carrying folders 001 … 004 (spec PR 3, § 5.6). The issue's own *Failing run* section reads the same count
four ways: *a first capture should have read three members, written the constitution, captured folders in
waves of four and ended with four spec PRs at their merge prompts.*

This record does not choose a reading, SC-2 stays open as written, and the issue is not edited. **The
maintainer's call:** (a) SC-2 means four *folders* in one wave pull request, and is met with AC-3; (b)
SC-2 means four pull requests, and needs `foldersPerPr: 1` or four waves, against dowsing-chain § 7's
design; (c) SC-2 is amended to *the constitution and one wave pull request*.

## 7. What is left

- **Spec PR 3's G2 merge** — the maintainer's, after `nen pr ready` (§ 5.6), under the bot-round waiver.
- **The CON-40 head-prefix finding** — deferred to zheref/nen#657, owed a nen release and repin.
- **The clarification answers** — the 97 open markers (§ 5.3), asked under row `spec-clarify` within
  `spec.clarify.maxRounds` × `maxQuestions` (dowsing-chain § 5); each answer lands verbatim as a `CL-nnn`.
- **The parity rows** — 87 of 189 unhandled (§ 5.4), most waiting on those rulings.
- **Member A's full inventory** — its `partial` verdict (§ 5.4) bounds its coverage denominators.
- **Later waves** — the remaining capabilities in waves of four, each its own pull request at G2.
- **Dispatch** — `hatsu:dowsing-chain dispatch <family>` after a folder merges: the picker, then the
  filings (dowsing-chain § 8). Nothing is filed before it.
- **SC-2's reading** — this record's § 6, open.

## 8. Not proved here

- A capture session refusing a drifted member end to end (§ 3: the comparison is proved, the session
  around it is not).
- Staged secret scans before the earlier run's ten commits (§ 5.5: the range scan covers their bytes after
  the fact).
- The private-name scan of the spec repository's content: skipped by rule on a `PRIVATE` target (§ 5.5).
- The dowsing-chain § 6 examiner checklists: unticked, the reviewers' to tick (§ 5.5).
