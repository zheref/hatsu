# A/B evidence — `dowsing-chain` (zheref/hatsu#446)

`claude/skills/dowsing-chain/SKILL.md`: a product family's members read into one private Spec Kit canon in
its spec repository, the constitution merged first, then folders in waves at **G2**. zheref/hatsu#446 asks
for **the first capture and its proof in this file**: the family declared on every member and on the spec
repository (HR-16), a member that differs refused by name, and a first capture ending with an index,
coverage per member and its pull requests at their merge prompts. **This file is the dated record**,
criterion by criterion: each command as it ran, its exit code and its output. **A stale record is a
finding** — the date is part of it.

**Redaction** ([`PUBLIC-REDACTION.md`](../PUBLIC-REDACTION.md)). The family is private and so are its
four repositories, so this public file names none of them: *the spec repository*, *member A* (platform
`apple`), *member B* (`web`) and *member C* (`android`). The letters are this file's ordinals, **not** the
legend's `<product-repo-A>` … `<product-repo-E>` letters, and they map onto nothing else. In output,
`<family>`, `<spec-repo>`, `<member-A>` … `<member-C>` and `<code-A>` … `<code-C>` stand for the family's
slug, the repositories' slugs and their registry codes; `<scratch>` is the run's scratch directory. Pull
requests in the private repositories are named by ordinal (*spec PR 1*), never by number or link. Commit
shas are kept: a sha identifies nothing on its own, and it keeps the record checkable against itself.
Platforms, dates, counts and the maintainer's login are not redacted.

## 1. Run conditions

**Run: 2026-11-30 (UTC, about 20:50), nen `0.31.0` on PATH, host `darwin` (arm64), from the effort
`claude/cc-bankai/ha446-first-capture-proof` cut at `9a5d31873` (plugin `0.182.0` on `main`).** Every read of
the family is a GitHub read through the maintainer's own credentials (`gh api`, `gh repo view`, `gh pr
list`), its result written only to `<scratch>`. **Nothing was written to any of the four repositories**,
and no checkout of them was opened. Each registry was read from its repository's default branch (`main`
on all four) and re-read at the tip sha below, byte-identical:

| Repository | Default-branch tip read | Tip committed |
|---|---|---|
| the spec repository | `79045016a` | 2026-11-17 |
| member A (`apple`) | `2dac70b19` | 2026-11-10 |
| member B (`web`) | `15fd6719f` | 2026-11-17 |
| member C (`android`) | `551b25f80` | 2026-11-15 |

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

All three members read `private` too (`gh api repos/<member> --jq .visibility`, exit `0` each); § 1 drops
a `PUBLIC` member, so none is dropped.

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
  <code-A> <member-A> apple
  <code-C> <member-C> android
  <code-B> <member-B> web
exit=0
```

*The same declaration* is § 3's green run: the four copies of `families[]` agree.

## 3. AC-2 — a member whose declaration differs is refused, the member and the difference named

**AC-2** — *given a member whose declaration differs from the spec repository's, when a capture starts,
then the capture refuses with the member and the difference named.*

dowsing-chain § 1 reads the spec repository's `families[]` as the truth and refuses a member's differing
copy (HR-16). Before this record that refusal had no runnable form that named anything: lane
`spec-family-guard` compared the fixture's two copies inline and printed only an exit code, and no nen verb
compares two registries (`nen repo family` reads one). **This change adds the comparison § 1 now cites,
`scripts/spec_family_agree.mts`** ([`spec-repo.md`](../config/spec-repo.md), the paragraph *Why the member
and folder lists are flags*): read-only, exit `0` every member agrees, exit `1` the refusal
(`missing-configuration`, each differing path printed with both values), exit `2` a wiring fault. Lane
`spec-family-guard` proves it over the fixtures, green and red.

**Green — the four real copies, read from each default branch into `<scratch>`:**

```
$ node scripts/spec_family_agree.mts --spec <scratch>/spec/nen/repos.json \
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

**Red — a scratch copy of member B's registry with one field changed** (its own `platform`, `web` →
`desktop`, at `families[0].members[2].platform`; the real repository untouched):

```
$ node scripts/spec_family_agree.mts --spec <scratch>/spec/nen/repos.json \
    --member member-A=<scratch>/member-A/nen/repos.json \
    --member member-B=<scratch>/red-member-B/nen/repos.json \
    --member member-C=<scratch>/member-C/nen/repos.json
ok       member-A: families[] equals the spec repository's
refused  member-B: families[] differs from the spec repository's in 1 place(s)
         families[0].members[2].platform: spec "web" · member "desktop"
ok       member-C: families[] equals the spec repository's
spec-family-agree: refused -- 1 of 3 member(s) differ from the spec repository's families[] (missing-configuration, HR-16: a declaration PR at G2)
exit=1
```

The refusal names the member (`member-B`; a live run passes the registry code as the label) and the
difference (the path, the spec repository's value, the member's value). **AC-2 holds for the comparison
§ 1 runs, on the real copies.** Not run: a capture session started against a drifted member. No real member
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

**The constitution: spec PR 2, merged by the maintainer on 2026-11-17 12:30 UTC** (`gh pr list --state all`
on the spec repository, exit `0`). It merged before any folder, as dowsing-chain § 3 requires.

> **PLACEHOLDER — the wave-1 facts are not in yet.** Wave 1 (four folders, `INDEX.md`,
> `traceability.md`) is being verified and published as one spec pull request in a separate session; at
> this record's date no wave pull request is open on the spec repository (`gh pr list --state open`, exit
> `0`, empty). This section is filled from that session's redacted fact sheet — the verbs run and their
> exit codes, coverage covered/total per kind per member, marker counts per folder, citation tiers, the
> pull request's `nen pr ready` verdict quoted — and **no number here is written before it arrives**.

**AC-4's public half** holds for this record: every file this change writes passes the private-name guard
(`scripts/private_name_check.sh`) and the product-term guard (`scripts/product_term_check.sh`); the
verdicts are in the pull request's evidence. Its spec half (citations and tiers inside the folders) is the
placeholder's.

## 6. SC-2 — an open point for the maintainer

**SC-2** reads *1 first capture on 1 family ending with coverage reported for 100% of its members and
**4 pull requests** at their merge prompts.* dowsing-chain § 7 opens **one pull request per wave** of
`spec.capture.foldersPerPr` folders, and the spec repository declares `foldersPerPr: 4` (its
`nen/workflow.json`, read at `79045016a`). A first capture is therefore **two** pull requests, the
constitution and one wave carrying four folders, which is also what AC-3 asks for (*the constitution plus
one wave of folders*). SC-2's *4 pull requests* matches neither, unless it counts folders.

This record does not choose a reading and the issue is not edited. **The maintainer's call:** (a) SC-2
means four *folders* in one wave pull request, and is met with AC-3; (b) SC-2 means four pull requests,
and needs `foldersPerPr: 1` or four waves, against § 7's design; (c) SC-2 is amended to *the constitution
and one wave pull request*.

## 7. What is left

- **The wave pull request's G2 merge** — the maintainer's, after its `nen pr ready` verdict (§ 5).
- **The clarification answers** — the wave's open markers, asked under row `spec-clarify` within
  `spec.clarify.maxRounds` × `maxQuestions` (§ 5 of the skill); each answer lands verbatim as a `CL-nnn`.
- **Later waves** — the remaining capabilities in waves of four, each its own pull request at G2.
- **Dispatch** — `hatsu:dowsing-chain dispatch <family>` after a folder merges: the picker, then the
  filings (skill § 8). Nothing is filed before it.
- **SC-2's reading** — § 6's open point.

## 8. Not proved here

- A capture session refusing a drifted member end to end (§ 3: the comparison is proved, the session
  around it is not).
- Everything in § 5's placeholder.
