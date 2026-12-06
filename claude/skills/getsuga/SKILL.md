---
name: getsuga
description: Cut a release tag locally, end to end — preconditions, one folded release-proposal PR merged inside § 3a's bounds (or by the maintainer where they do not hold), the post-merge tag, then the CON-22 fan-out. Use when the maintainer invokes hatsu:getsuga [<hash | branch-name | main | last-commit | checkout>], or asks to cut a tag, cut a release, or ship a version. The cut point is never required: with no token it is origin/<branch.base> from nen/workflow.json (plain main when none is declared), stated with its source; a typed token overrides, and a version-shaped token names the tag. An off-main target is driven to main first; susanoo builds the release unit. Merges only its own release-proposal PR, inside § 3a's bounds, never a delivery PR; never publishes a release (mugetsu's, per target, at G3); never tags a commit unreachable from origin/<branch.base>.
---

**Shared policy location:** `docs/DISCOVERY.md`, `docs/WORKFLOW.md`,
`docs/LAUNCH-MIGRATION.md`, `docs/STANDALONE-ENTRY.md`, `docs/PROCESS.md`, `docs/using/README.md` and `docs/using/mirrors.md` belong to the resolved **Hatsu plugin
root**, not the consuming repository. On an installed surface, use the absolute root printed by
`ten` to read those files (re-resolve through that skill if unavailable). Relative links
below identify source locations; a missing consumer `docs/` copy is not a missing policy and must not
trigger a duplicate filing. Never copy or invent a second policy in the target repository.



# Getsuga — one command from "cut it" to a tag on `main`

**Nature: Emitter.** The release-tag cut is Kurapika's own duty (`CON-33(b)`/`CON-41`); the merges
and the publish are not.

> **Say this on invocation, before anything else:** what the resolved target is, and — when the
> target is not already on `main` — that **this run will build and ship it, not just tag it**. The
> verb reads narrower than it acts, and a maintainer who typed "cut a tag" should not discover
> forty minutes later that they started a delivery.

---

## Composition — the phases this skill already is

Read from the phase lattice rather than from this file's own numbering, getsuga is the **release half**
of the line: everything that happens once the delivery work is already on `main`, ending at the
**post-merge tag** and the fan-out. It is **not** invoked after a release proposal has been merged — it
is what *opens* that proposal and then **merges it itself** through § 3a's bounded verb, standing at
the maintainer's declaration gate only where one of that verb's gates fails:

> [`susanoo`](../susanoo/SKILL.md) *(builds the release unit)* → the **release-proposal PR** (§ 3) →
> **the merge of that PR** — § 3a's `nen pr merge --release-unit`, or the maintainer's where it fell
> back → the **post-merge tag** (§ 4) → the `CON-22` fan-out (§ 7)

**"Post-merge" qualifies the tag, not the phase.** § 4 cuts at a commit reachable from `origin/<branch.base>`,
which is exactly why the merge stands in the middle of that chain rather than before all of it.

**This is a restatement, and it changes no mechanics.** Every section below stands exactly as it is
written: § 2's whole preflight table, § 3's one folded PR, § 4's pinned `--at` cut, § 5's `G5` ask,
§ 6's off-main drive, § 7's fan-out and § 7a's printed deploy plan. What the line adds is *where each
of them lives* once the lattice is the map.

**Three consequences follow, and none of them is new:**

- **Getsuga runs after a merge; it does not replace one.** What § 3 opens is a *proposal*; it is
  merged by `nen pr merge --release-unit` inside § 3a — its five gates green, this run's own PR —
  or else stops at the **declaration gate** (**G4** in a canon
  repository, **G2** in a consumer one) for the maintainer, and only then does this skill tag the immutable
  commit selected under § 4. A tag cut
  without a merged release PR would be a tag on a commit nobody approved, which is the whole reason
  `CON-33(b)` asks for the PR first.
- **The release unit is [`susanoo`](../susanoo/SKILL.md)'s, not this skill's.** Where the repository
  declares an `archive`, producing the distributable is that phase — the declared verb, run locally,
  uploading nothing — and getsuga consumes the unit rather than building it. A lane whose `archive`
  is a seat answers exit `4` with the declaration's own reason and **that is the whole report** for
  such a repository; verified live, by 2026-09-10, at `0.3.0` against this plugin's own `plugin` lane
  (`docs/ab/getsuga.md` § 2.7).
- **The release itself is never getsuga's.** Publication is [`mugetsu`](../mugetsu/SKILL.md)'s phase,
  per target, at **G3**, on the maintainer's own go (mugetsu § 0); a non-production upload is
  [`kagutsuchi`](../kagutsuchi/SKILL.md)'s, per target, equally the maintainer's own call. **Neither
  ever runs from inside this skill**, from any path — § 7a prints a plan and stops for exactly that
  reason, and § 8 already names it as a *Never*. A futon chain that lists one **after** getsuga runs
  it as its own later step on the advance go (mugetsu § 3), once this skill has cut the tag.

**Its resume record is its GitHub state** ([HR-400](../../../docs/ROSTER.md#hr-400)): getsuga keeps no
phase ledger. Re-invoked with the same line, it reads what it already published before any write: the tag
(`git ls-remote --tags origin <vX.Y.Z>`) and the release-proposal PR, matched by **title equality, never a
free-text hit**, and by its head and author:

```bash
gh pr list --repo <owner/name> --state all --search 'in:title "propose <vX.Y.Z>"' --json number,state,title,headRefName,author \
  --jq '.[] | select(.title == "chore(release): propose <vX.Y.Z>")'
```

The match must also carry a head branch ending `/release-<vX.Y.Z>` (`branch.template`) and the
authenticated login as author (`gh api user --jq .login`); a PR failing either is not this skill's, is
reported, and is never continued. Then:

- **An open proposal** is never opened a second time and **never merged by the resumed session**: § 3's
  record (the PR number, its head SHA, `<preflightTip>`) died with the first session, so § 3a falls back to
  the declaration gate, the PR named.
- **A merged proposal**: § 3a's judged head died with the first session too, so the resumed run reads the
  merge commit against the proposal's last head (`gh pr view <N> --json mergeCommit,headRefOid`, then
  `git diff --quiet <headRefOid> <mergeCommit>`). Exit `0`, the merge carrying nothing but that head,
  continues at § 4 as before; anything else is the raced-cut case and **holds at G5**, named with both
  SHAs, never resolved from a record that no longer exists (§ 4).
- **A tag already on origin** is § 2's *Tag does not already exist* row on a resume: the cut is named as
  done, never re-cut, and the run continues at § 7.

So the tag and the proposal are never published twice. **§ 7 is not idempotent yet** (§ Residue, *the
fan-out on a resume*): a re-run may open a **second repin PR** in a consumer and append a **second `nen
fanout record` entry**. Before § 7 the resumed run says so and lists each affected consumer's open PRs whose
head branch names `<newTag>` (`gh pr list --repo <consumer> --state open --json number,headRefName`), so the
maintainer sees them; it skips nothing on its own (`docs/ab/getsuga.md`).

---

## 1. Invocation

**P1 — this run opens with `hatsu:ten getsuga`** ([`ten`](../ten/SKILL.md) § 6 catches up this phase's
missing prerequisites under its own name; the phases this run calls skip theirs).

```
hatsu:getsuga [<hash | branch-name | main | last-commit | checkout>]
```

| Token | Resolves to |
|---|---|
| *(none)* | **the configuration default**: `origin/<branch.base>`'s tip, re-fetched, `branch.base` read from `nen/workflow.json` — `main` here; plain `main` when the key or the file is absent |
| `main` | `origin/<branch.base>`'s tip, re-fetched — the trunk the configuration names, whatever it is called (`main` itself here) |
| `last-commit` | the tip of `origin/<branch.base>` — the same commit, named the way people say it |
| `<hash>` | that commit |
| `<branch-name>` | that branch's tip |
| `checkout` | the current working copy's `HEAD` |

**The cut point is never required** (maintainer's ruling of 2026-09-28, [`ROSTER.md`](../../../docs/ROSTER.md)
§ Rulings of 2026-09-26/27/28, rulings 7 and 9). getsuga always *accepts* an override and never
*asks* for one: with no token the run's **first line after the mode header** states the cut point and
its source — `cut point: origin/develop (configuration default: nen/workflow.json branch.base =
develop)` or `cut point: origin/main (no branch.base declared: main)` — and proceeds. `branch.base` is
the same key breath fast-forwards and ao pulls from, so the default is the trunk the whole workflow
already agrees on, **and the ancestry check below uses that same trunk** (`--trunk <branch.base>`). A
typed token always overrides it.

**A version-shaped token** (`v?\d+\.\d+\.\d+`; a missing `v` is normalised, `0.47.0` → `v0.47.0`)
is checked **against the tags first**: `git rev-parse --verify -q refs/tags/<vX.Y.Z>` succeeding means
the tag exists and the run is **refused — a tag is never re-cut**. Absent as a tag and resolving to no
commit or branch, it is read as **the tag name to cut**, with the cut point defaulted as above, and the
first line after the mode header says so: `tag: v0.47.0 (from the token) · cut point: origin/main
(configuration default …)`. A tag name that disagrees with the version the manifest and changelog
carry (`.claude-plugin/plugin.json` `version`, the top `CHANGELOG.md` section) **stops, naming both**
— the maintainer reconciles, never the skill. Any other token that resolves to nothing is refused
naming the five valid forms.

**Reached as a [`futon`](../futon/SKILL.md) `then` step on an advance go** — the definition is
[`mugetsu`](../mugetsu/SKILL.md) § 3's and is not restated here: the step's `@<target>` is the token
above, the configuration default with none. Everything here is unchanged by it — the same preconditions, the
release-proposal PR merged by § 3a or else standing at its declaration gate, the same fan-out, no
publication of its own; a later step of the same chain is that skill's own run, never this one's.

A missing argument or configuration item **other than the cut point** is asked for and set up inline
(`missing-argument`, `missing-configuration`; [`WORKFLOW.md`](../../../docs/WORKFLOW.md) § 4 *Ask,
set up, continue*) — **the maintainer's word, never derived** (row `missing-maintainer-choice`)
still holds for everything else here: a version the changelog and manifest do not settle, a go, a
destination. The cut point alone is the configuration's, by ruling. A missing registry or
declaration item is set up through its owner (`nen scaffold init`, or `nen/repos.json`'s own key).

**Resolve, then test reachability — this is the load-bearing check**, and it is one verb now, not
two hand-run `git` commands:

```bash
git rev-parse --verify -q '<token>^{commit}'   # a hash or branch token only; non-zero → refuse: unresolvable, the five forms named
nen release resolve-target --repo <path to the checkout> --token <token> --trunk <branch.base>   # no token typed: --token main
```

**The `rev-parse` runs first because `resolve-target`'s exit `1` conflates an unresolvable token with
a resolved commit that is not an ancestor** — the two need different answers (a refusal naming the
forms, versus § 6); a distinct exit code is a nen residue, filed as an issue. `--trunk <branch.base>`
is required, not decoration: nen's `--trunk` defaults to `main`, so in a repository whose
`branch.base` is `develop` the documented default was refused as *NOT an ancestor of the trunk*
(`scripts/getsuga_default_cut_point_red.sh`, green since ruling 9). **With no token typed the token
passed is the LITERAL `main`**: nen maps it to the re-fetched `origin/<trunk>` tip, whatever the
trunk is called, whereas `--token <branch.base>` would resolve a possibly stale LOCAL ref — a typed
token is passed through only as the explicit override it is. The verb re-fetches `origin/<trunk>`
itself, runs `git merge-base --is-ancestor <resolved> origin/<trunk>`, and refuses a
dirty `checkout` outright (uncommitted work is not in any commit, so there is nothing to tag). Verified live, by 2026-09-02, against the real `<reference-repo>` (`docs/ab/getsuga.md`
§ 2.1): `--token main` and `--token last-commit` both resolve to the freshly re-fetched
`origin/main` tip and report `an ancestor of the trunk -- safe to cut`; a branch token pointing at a
live `integration/*` branch reports `NOT an ancestor of the trunk -- it has to reach the trunk first
before it can be tagged` — exit `1`, never a refusal to run.

- **Exit `0`** → an ancestor. Proceed to § 2.
- **Exit `1`** → not an ancestor (the `rev-parse` above already excluded *unresolvable*). It has to
  reach `<branch.base>` first (§ 6). **Do not refuse, and do not tag it where it stands.**

**A dirty `checkout` is never the cut point.** Hand it to
[`hatsu:tensho`](../tensho/SKILL.md), which is the verb for that, and resume once its PR lands.

**The phases this composite calls SKIP their own `## 0. Standalone entry` sections.** [`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md) is the
contract for a phase the maintainer types into an arbitrary checkout; a phase reached from here inherits P1–P4
from this run — the warm-up, the orientation, the change set and every derived argument — and
re-deriving them would produce a second answer to a question this composite already settled. Each phase
says which composite is holding it instead.

## 2. Preconditions — all of them, before a single write

`nen release preflight` folds the whole table into one call, and reports it **whole**, never the
first failure:

```bash
"$hatsu_root/scripts/gh_token_env.sh" nen --repo <path to the checkout> release preflight \
  --repo-slug <owner/name> --tag <vX.Y.Z> --range <vPrev>..<cut-point> \
  --changelog <path to CHANGELOG.md at the cut point> --owner-repo <owner/name> \
  --critical-issues <n,n or ''> --live-chores-from <path>
```

**`--critical-issues` and `--live-chores-from` are gathered by the caller, never invented by the
verb** — `nen` owns the AND-logic and the "not supplied — not checked" honesty; it does not own the
GitHub reads that produce the raw facts:

- **Critical issues**: `gh issue list --repo <owner/name> --label "bankai:severity/critical" --state
  open --json number`. **The label is the full `bankai:severity/critical`, never the bare
  `critical`** — a bare `critical` label does not exist in `nen/labels.json`,
  and the query silently returns zero matches rather than erroring, which would defeat this precondition without
  ever surfacing a mistake (regression caught in review; re-verified live, by 2026-09-01, with `--state all` that
  the corrected query returns the real historical criticals — `docs/ab/getsuga.md` § 2.2). Pass the
  numbers, or `--critical-issues ''` to assert there are none — never omit the flag, which reports
  the row as **not checked** and fails the table.
- **Live chores (`CON-36`'s three-part test)**: per candidate `integration/<chore>` branch, gather
  `{ name, issueOpen, integrationBranchExists, openPrTargetsIntegrationOrMain }` — the chore
  issue's state (`gh issue view <n> --json state`), whether the branch exists
  (`git branch -r --list origin/integration/<chore>`), and whether any open PR targets it *or*
  targets `main` from it (`gh pr list --state open --json baseRefName,headRefName`). `nen` computes
  the AND per chore and the "none live" verdict; point the file at `[]` to assert none are live.

Verified live, by 2026-09-02, against the real `<reference-repo>` backlog (`docs/ab/getsuga.md` § 2.2 —
zero open `critical` issues, `RELEASE_HOLD` read as `false`, sixteen historical `integration/*`
branches gathered and fed through, one of them — `879-g2-gate-definition` — carrying a genuinely
open chore issue but no PR targeting it or `main`, so the three-part AND still reads **not live**):
every row the table used to check by separate hand-run command now comes back in one report.

> **Finding this port filed against `v0.1.0`, closed by nen `v0.2.0` (zheref/nen#63, closes zheref/nen#23):
> `RELEASE_HOLD` is now parsed for truthiness, not mere presence.** At the port, `<reference-repo>`'s
> `RELEASE_HOLD` Variable — literally the string `"false"`, meaning *not* held under the old
> `scripts/tag_cut.sh` semantics — reported `FAIL  RELEASE_HOLD -- HELD: RELEASE_HOLD = 'false'`, so a
> repo that had ever set the Variable to `false` read permanently HELD (`docs/ab/getsuga.md` § 2.2.1).
> At `v0.3.0` the rule is the old script's own, stated in `nen release --help` (verified): *"Case-
> insensitive `true`/`1`/`yes` reads as a recognized active hold; `false`/`0`/`no` (or an unset
> variable) reads as not held; any OTHER non-empty value (an arbitrary hold message) is not recognized
> and fails closed as an active hold."* So `RELEASE_HOLD=false` no longer holds a release, and the
> "delete the Variable rather than set it false" workaround is retired. **Relay the row exactly as `nen`
> prints it** (per § 2's own instruction to honour a HELD row and say who set it); a HELD row on an
> arbitrary message is the fail-closed branch doing its job, not the old defect. Not re-run live at
> `v0.3.0` (the row is a `gh variable get` read); the `--help` text and the `v0.2.0` changelog are the
> evidence.

> **A second, safer divergence: `nen release preflight`'s `RELEASE_HOLD` read fails CLOSED on an
> unreachable `gh`, where the old `scripts/tag_cut.sh` failed OPEN.** Verified live, by 2026-09-01 (`docs/ab/getsuga.md`
> § 2.2.2): with `gh` made unreachable, `nen` reports `FAIL  RELEASE_HOLD -- could not be read:
> Executable not found in $PATH: "gh"` and the whole table exits `1` — a `gh` outage refuses the
> release rather than silently waving it through. The old script's own `hold_value="$(gh variable
> get RELEASE_HOLD 2>/dev/null || true)"` (`scripts/tag_cut.sh`, read at the frozen `v0.11.3`
> snapshot) instead swallows the failure into an empty string, which `hold_active("")` reads as
> *inactive* — a `gh` outage under the old mechanics let a release proceed unheld. Stated for
> awareness, not as a rule to follow: this divergence needs no operational instruction, since the
> safer behavior is also the one that fires automatically.

> **Maintainer-awareness note, not a routed path: the old `scripts/tag_cut.sh --mode marker` escape
> hatch (`CON-7`) has no `nen` equivalent.** No `getsuga` path — this port, or any real cut recorded
> in `docs/ab/getsuga.md` — has ever used it; stated here only so its absence is a known gap, not a
> silent one, should the maintainer ever reach for it.

| Precondition | On failure |
|---|---|
| `RELEASE_HOLD` | **Honour it as printed.** Stop and say who set it. (`false`/`0`/`no`/unset is not held since nen `v0.2.0`; any other non-empty value fails closed as held) |
| Open `critical` issues | **Stop.** A release shipping past an open `critical` is the failure the severity exists to name |
| `CON-36` live chores | **Hold**, unless none has partial scope on `main` — and that reading is a `G5` ask for the maintainer, never your call (§ 5) |
| `changelog.d/` empty at the cut point | Collate — § 3 (`nen/decisions.json` row `release-precondition-red`: reconciled in the same chunk, never a stop) |
| `CON-33(c)` reconciled | Back-fill — § 3 |
| Tag does not already exist | Stop. Re-tagging is never the fix. **On a resume** (§ *Composition*, the resume record): the cut is named as done and the run continues at § 7 |

**Check the cut point, not the tip.** `--range`'s second half and `--changelog` must both name the
**cut point**, not `main`'s current tip — `main` moves while a release is assembled (RR-IS-#683 has
run six laps on exactly this), and a precondition checked against a tip that has since moved was
never verified at all.

## 3. The release unit — fold everything that can fold into ONE PR

> **In phase-lattice terms, and changing no mechanics below: the release unit is *built* through
> [`hatsu:susanoo`](../susanoo/SKILL.md)** — the declared `archive`, run locally, uploading nothing —
> **which landed at Hatsu `v0.6.0`.** Where a repository declares no `archive`, or declares it as a
> seat, § 6's off-main path builds through the repository's own declared verbs exactly as it already
> says, and that seat's own reason is the report. **`kagutsuchi` (non-production upload)
> and `mugetsu` (publication, **G3**) never run inside this skill**, from any path: each is the
> maintainer's own per-target call — typed by name, or as a later futon `then` step on an advance go
> (mugetsu § 3), run by that skill after this one's tag exists — and § 7a already prints a deploy
> *plan* and stops for that reason.

`CON-33(b)` wants a release PR merged before the tag cuts — **this skill's own, and from the
maintainer's ruling of 2026-09-26 this skill merges it itself** (§ 3a; [`docs/ROSTER.md`](../../../docs/ROSTER.md) § *Rulings of 2026-09-26/27/28*). **One PR carries all of it:**

1. **Collate** every `changelog.d/` fragment into a dated `### vX.Y.Z — <theme>` section:

   ```bash
   nen changelog collate --version <vX.Y.Z> --theme "<text>" \
     --changelog <path to CHANGELOG.md> --fragment-dir changelog.d [--write]
   ```

   **Without `--write`, this only previews** — the rendered result, with neither `CHANGELOG.md` nor
   `changelog.d/` touched. **With `--write`, it rewrites `CHANGELOG.md` in place and deletes every
   collated fragment** — verified live, by 2026-09-01, against a constructed fixture (`docs/ab/getsuga.md` § 2.3):
   never hand-write the section, never leave a fragment behind.

   > ### RETIRED at nen `0.7`: the manifest that disagreed with the write
   >
   > **The printed manifest and the written section now agree, and the manifest is the one that
   > moved.** Through the pinned `v0.6.0` the manifest was printed in `readdirSync` order while the
   > section was rendered by the fragment sort — newest-first by the leading `<n>-` prefix,
   > `CON-33(b)`'s own convention — so the two disagreed **by construction, at any fragment count**.
   > Verified live, by 2026-09-10, the same fixture through both binaries (`docs/ab/getsuga.md`
   > § *Retired at nen 0.7*):
   >
   > ```text
   > v0.6.0  collated 3 fragment(s) …        0.7.0  collated 3 fragment(s) …
   >           10-a.md                                 30-c.md
   >           20-b.md                                 20-b.md
   >           30-c.md                                 10-a.md
   > ```
   >
   > while **both** wrote `FRAG-30, FRAG-20, FRAG-10` into the section. `--json`'s `fragments[]` is
   > read off the same sorted list, so the machine form carries the fix too — it was the consumer
   > least able to notice the disagreement.
   >
   > **Nothing was ever dropped, duplicated or misattributed and the written content was always
   > right**; what was wrong is the record a caller cross-checks the section against, and getsuga
   > relays this manifest to the maintainer as the answer to *"did my fragment land where I
   > expected"*. **So relay the manifest as the record it now is** — and § Hard limits' rule stands
   > unchanged for the other reason it was written: **never re-order the written section by eye**,
   > because the written order was correct all along and hand-reordering it would corrupt a real
   > changelog into oldest-first.
   >
   > `CON-33(c)` — cited in an earlier draft of this finding — governs the *completeness check*'s own
   > ascending numeric comparison (§ 3.3 below), not this body-rendering order; the clause that
   > governs the written section's newest-first placement is `CON-33(b)`.

2. **Back-fill anything stranded.** A fragment present at the *previous* tag but never collated into
   that tag's section belongs **in the previous section**, not this one — decide it with
   `git ls-tree -r <prevTag> -- changelog.d`, never with file timestamps. **No `nen` verb owns this
   placement decision** — it stays a direct `git` read plus judgment (residue, `docs/ab/getsuga.md`
   § 3).
3. **The `CON-33(c)` release unit** — every PR merged in `<vPrev>..<cut-point>`, numeric order:

   ```bash
   nen changelog completeness --range <vPrev>..<cut-point> \
     --changelog <path to CHANGELOG.md> --owner-repo <owner/name> [--fragment-dir changelog.d]
   ```

   Verified live, by 2026-09-02, against the real `<reference-repo>` range `v0.11.2..v0.11.3`
   (`docs/ab/getsuga.md` § 2.4): **same verdict** as the old
   `scripts/changelog_release_completeness_check.sh v0.11.2 v0.11.3` run read-only side by side —
   both report every merged PR reconciled, exit `0`. Since nen `v0.2.0` (zheref/nen#83) `--fragment-dir` defaults
   to `changelog.d` here **and** in `release preflight` — the two verbs reconcile the same range and
   can no longer disagree about where fragments live — and an **empty** value, or a path that is not a
   directory, is refused; a directory that does not exist contributes no fragments. Omit the flag or
   pass a real directory; never `""`.
4. **Bump `latest`** in the registry — `nen/repos.json`, which at the pinned build is the ONLY
   file nen reads it from. No `nen` verb owns this write — residue, a direct edit — **so make
   sure it lands in the file nen reads**: `nen schema check --repo <path>` prints the row
   (`ok nen/repos.json …`, or a FAIL naming the migration where a copy sits only under `schemas/`).
   **RETIRED at nen `0.5`: there is no *shadowed leftover* FAIL any more**, because there is no read
   to protect — `nen/` is the only file anything reads. A `schemas/` copy sitting beside a loaded
   `nen/` one is a `warn` **leftover** naming the `git rm` that clears it, and whether its bytes
   still agree no longer changes the verdict. Edit `nen/repos.json`; delete the stale duplicate.
5. **Bump the version manifest** — same reasoning as the old skill: a cached plugin would report
   consumers current while they sit a tag behind. No `nen` verb owns this write either — residue, a
   direct edit; bump — the `no plugin bump:` line is not accepted over a shipped path (zheref/hatsu#171). **Where the generated surface manifest's
   own version follows `plugin.json` and the delivery PR carries the bump — hatsu, by the maintainer's ruling of
   2026-09-28 ([`docs/ROSTER.md`](../../../docs/ROSTER.md) § *Rulings of 2026-09-26/27/28*) — this step is a no-op**: the release PR
   touches the changelog only, and `release.unitPaths` says exactly that.

**What cannot fold: the `CON-22` repin PRs.** They target *other repositories*. One PR per affected
consumer, after the tag, § 7.

> **Self-enumeration is a fact to check, not a habit.**

```bash
nen release self-check --repo <path> --pr-merge-sha <sha> --previous-tag <vPrev> --cut-point <vNew>
```

True iff the release PR's own merge commit is reachable from `--cut-point` and **not already**
reachable from `--previous-tag` — a git-mechanical fact, never a judgement. Verified live, by 2026-10-22 (`docs/ab/getsuga.md` § 2.4b), against
the real `v0.11.3` release PR (RR-PR-#916): `nen` reports it **should list ITSELF** against
`v0.11.2..v0.11.3` (correct — that PR's merge is the cut point), and **should NOT list itself**
against `v0.11.3..v0.11.3` (correct — already reachable from its own tag). Four hand-run laps got this
wrong in `<reference-repo>` (RR-PR-#651, RR-PR-#679, RR-PR-#682, RR-PR-#691) before this existed.

> **Collation manufactures contradictions — look for them.** Two fragments written weeks apart are
> each true when written and become **simultaneous claims** in one dated section. Before opening the
> PR, read the assembled section for entries that contradict each other. **Reconcile in place; never
> delete the superseded entry.** State the **net effect** so nobody has to reconcile two entries
> themselves. This stays judgment — no verb reads intent.

**A stacked proposal is retargeted before anything else happens to it** (zheref/hatsu#98). A proposal
opened while § 6 was driving an off-`main` target sits on that delivery branch, and **GitHub retargets a
pull request only when its base branch is deleted** — zheref/nen#232 merged into
`fable/kurapika/surfaces-spend-speed` 71 minutes after that branch had merged, zheref/nen#222 the same
shape, and `main` was hand-carried (zheref/nen#234). **The mechanism is authored once, in
[`jujisho`](../jujisho/SKILL.md) § *State the cost in both bodies*** — `nen pr retarget --target
<owner/name> --pr <N> --base <branch.base>`, `<owner/name>` from `nen repo resolve --from <checkout>`,
the read-back `gh pr view <N> --repo <owner/name> --json baseRefName -q .baseRefName` as named residue —
and this skill adds the proposal's own rule: **while the read-back prints anything but `branch.base`, the
proposal is handed to no one and presented nowhere** — not to `en`, not to § 3a (whose `release unit-check`
reads `release.unitPaths` at the PR's **base**), not at the declaration-gate ask (§ 3a: G4 in a canon
repository, G2 in a consumer), which names the retarget as the blocking step. Retrospective check a
reader can run: `gh pr view 232 -R zheref/nen --json baseRefName` and the same for `222` both return a
`fable/…` branch — this rule would have stopped both merges.

**The proposal closes no issue, so its body's `## Associated issues` section reads exactly `No associated
issue.`** — each collated PR closed its own issues when it merged, and a closing keyword here would claim
a closure that is not this PR's (zheref/hatsu#203). **Where `branch.base` is the default branch**, the
Development guard passes such a body with `0`:
`"$hatsu_root/scripts/pr_development_link_check.sh" --body <file> --target <owner/name>` before the open,
then `--pr <owner/name#N> --base <branch.base>` after it, after the retarget read-back and after every
`edit-body` ([`shibari`](../shibari/SKILL.md) § 4). **Where it is not** (case (3) of
[`docs/WORKFLOW.md`](../../../docs/WORKFLOW.md) § *Build accountability and issue associations*), the
`--pr` run prints `not-applicable` and exits `1`: en hands that line back, quoted, in the guard's place,
and § 3a — whose gate is the guard's `0` — does not merge; it falls back to the declaration gate with
that line quoted, en § 5's merge prompt presenting it in the `0`'s place.

**Then run `hatsu:en` on the proposal to its G2 readiness gates, then merge through § 3a — and under
getsuga, en returns a verdict, never a bell** (zheref/hatsu#103). An excerpt of the maintainer's words of
2026-10-01 (`docs/ROSTER.md` § *Rulings of 2026-09-30 — En never merges*, the release-proposal
exception): *"… run proper 'en' against the proposal PR and iterate on it until resolving all G2
readiness gates …"*. So the
invocation is the real skill, never a watch or a snapshot hand-rolled in its place (zheref/hatsu#207).
Once the base reads `branch.base`, `hatsu:en on <CODE>#<N>`: en runs its steps 1–5
— the landing report, the drive, catch-up when behind, the drive again, and the observation hold over
the required checks, the asynchronous reviewer round `nen/gates.json` configures (Copilot's lands minutes
after a request or a push; a proposal opened minutes ago is not ready while it is outstanding, `nen pr
ready` row 4) and every thread — and **hands its quoted `nen pr ready` verdict back to this skill. Its
step 6 bell and `MERGE` ask are not rung**, because § 3a is this PR's merge (the maintainer's ruling of
2026-09-26, ROSTER ruling 4: *"completely autonomously"*; kept on 2026-10-01: *"… one of the exceptions
where agent (as emitter) is enabled to merge on my behalf …"*). It is the one PR into `main` an agent
merges; every delivery PR ends at en § 5's merge prompt. The bell rings only where § 3a falls back to
the declaration gate, and that stop's line is the verdict, **quoted** — never "green", never
`gh pr checks`, never a delegate's "checks passed". En's Ready is a verdict, not a human gate.

### 3a. The release-proposal PR merges itself — bounded

> **Maintainer's ruling of 2026-09-26** ([`docs/ROSTER.md`](../../../docs/ROSTER.md) § *Rulings of 2026-09-26/27/28*)**:** *"If I call getsuga, I don't expect to be called just to
> approve and merge a PR that is only touching hatsu-related changes … I expect getsuga to handle
> that itself and then get to the actual tag completely autonomously."*

So this skill merges **one PR and one only**: the release-proposal PR **it opened in this run**, and
it merges it through **the one bounded merge nen performs**, never a raw `gh pr merge` — **unless the repository keeps that merge** (`release.proposalMerge`;
the read, its exits and the fall-back are [`workflow.json.md`](../../../docs/config/workflow.json.md)
§ `release`'s, stated once there). It is read at the re-check moment below, after its `git fetch
origin`, at the `<baseNow>` SHA:

```bash
"$hatsu_root/scripts/config_values.sh" get --repo <path> --id workflow.release.proposalMerge --ref <baseNow> --json
```

Anything but exit `0` with `.value` `"self"` and `.state` `declared` or `default` is **no merge**: the
declaration gate below, quoting the JSON's `value`, `state` and `sha` (zheref/hatsu#414). Otherwise:

```bash
"$hatsu_root/scripts/gh_token_env.sh" nen pr merge <n|owner/name#n> --release-unit --requirements-from <path> --repo <path>         # the plan
"$hatsu_root/scripts/gh_token_env.sh" nen pr merge <n|owner/name#n> --release-unit --requirements-from <path> --repo <path> --run   # the merge
```

**The verb bounds the diff; this skill bounds which PR.** Record, when § 3 opens the proposal, **its
PR number and head SHA**, plus **`<preflightTip>`** — `origin/<branch.base>`'s SHA as fetched when § 2's
preflight ran, the one point the merge-time re-check below measures from — and **re-record the head at en's hand-back**: the pair § 3a merges is the PR
number plus the `judged head:` en's `ready` verdict names, because en may have pushed a fix to settle a
thread (a fix on a release proposal stays inside `release.unitPaths`, or the proposal falls back to the
maintainer). That pair, and no other object, is what § 3a may merge, and only once § 3's three conditions
hold (the base reads `branch.base`; en's returned verdict is `ready`, a `ready` that rests on nen's waiver of a declared bot round (a `waived bot round:` line)
included, [HR-333](../../../docs/ROSTER.md#hr-333), under kazaana or not, when Hatsu's own two-ref `aiReviewers` read is not stricter (HR-333; the Hatsu line quoted in en's hand-back, and a hand-back without it fails this condition); the Development guard's `0`, quoted
in en's hand-back) — stated in the report, never
re-derived here. A hand-back carrying the guard's `not-applicable` (`branch.base` is not the default
branch, § 3) fails the third: **no merge**, the declaration gate with that line quoted. The verb then runs **five gates** in order, every one regardless of an
earlier failure, and prints every verdict line verbatim — **quote those lines in the report**, never a
summary of them:

1. **`pr ready`** — `CON-32` readiness, naming the exact commit it judged.
2. **head pin** — the PR's head still matches that judged commit (both SHAs printed on a mismatch);
   the merge argv carries `--match-head-commit`, so GitHub itself refuses a head that moved after the
   read.
3. **`pr body-check`** — against the PR's **live** body and the repository's own
   `--requirements-from` ([`tensho`](../tensho/SKILL.md) § 6's `{name, pattern}` array).
4. **`release unit-check`** — every changed path inside the **release unit**, `release.unitPaths` as
   read at the PR's **base** commit (never this checkout's file, never a policy the PR itself edits):
   the paths § 3 writes, declared once there and restated nowhere. `outside: <path>` lines name what
   fell out; an undeclared key is this gate failing, not a usage error.
5. **whose pr** — the PR is not from a fork and its author is the `gh` viewer.

**Re-reconcile at the moment of merge, never only at the cut point** (zheref/hatsu#140). **One
reference moment, the re-check**: immediately before the `--run` — and, on a fall-back, before the
declaration-gate ask is presented — `git fetch origin` and read `origin/<branch.base>`'s SHA **once**
as `<baseNow>`, and run the `release.proposalMerge` read above at it; every "the base moved" below means `<preflightTip>` ≠ `<baseNow>`, nothing else. Then
run, against the proposal's own `CHANGELOG.md` at the judged head, **only the PRs merged since the
preflight** — a whole `<vPrev>..` range re-reports what § 3 already reconciled — **from a checkout
detached at the judged head** (`git worktree add --detach <hd> <judged head>`, removed after), never this one:

```bash
nen changelog completeness --repo <hd> --range <preflightTip>..<baseNow> \
  --changelog <hd>/CHANGELOG.md --owner-repo <owner/name> --json
```

`--fragment-dir` defaults to `changelog.d/` under `--repo`, and a PR with a fragment there counts as
reconciled: from a checkout holding the new PRs' fragments (a pulled `main`) the re-check would pass
while the judged head's `CHANGELOG.md` lacks them. The judged head's `changelog.d/` is empty (asserted
below), so from `<hd>` the verdict reads the `CHANGELOG.md` alone.

| The re-check reads | Then |
|---|---|
| exit `0`, JSON `"ok": true` (an unmoved base is an empty range, and passes) | continue to the re-assertions below |
| exit `1`, JSON `"ok": false` whose `missing[]` names PRs | those PRs merged while the proposal waited: **no merge, no ask** — route back (below) |
| anything else — no JSON, `ok: false` with an empty `missing[]`, any other exit | the verb did not decide (a bad ref, a git failure, a usage error): **no merge, no ask** — stop at the declaration gate quoting its output |

At the same moment **re-assert § 2's `changelog.d/` row and § 1's tag check** at the judged head:
`changelog.d/` holds no fragment, and the tag name still agrees with `.claude-plugin/plugin.json`
`version` and the top `CHANGELOG.md` section. A fragment there routes back exactly as a `missing[]`
does; a tag mismatch stops naming both, as § 1 does.

**Route back** means, in order: bring the recorded `<baseNow>` SHA itself into the release branch
([`murasaki`](../murasaki/SKILL.md), as en step 3 does, passed the SHA — never `origin/<baseNow>`, a ref that
does not exist, nor `origin/<branch.base>`, which may have moved again — the moved PRs' `changelog.d/` fragments are on
the base, not the branch, so collating without this collates nothing); § 3 item 1 (`collate --write`;
in a direct-entry repository, an entry under the open dated section instead); then item 3
(completeness over `<vPrev>..<baseNow>`), which **must exit `0` before the push**. Push, let en re-judge
the new head, re-record it, and only then set `<preflightTip>` to that `<baseNow>` — the item-3 pass is
what still covers the PRs the advanced range drops — and run the re-check again.
**Two laps, then stop**: one lap absorbs one base move, so a third route-back stops at the declaration
gate naming the PRs that moved — a base that keeps moving is the maintainer's to time, not a loop's.

**The body says whether the base moved, every time** — `<preflightTip>`, `<baseNow>`, and the PRs
added (or "none") — so a maintainer merging at the fall-back sees it. `nen pr edit-body` **replaces
the body outright**: read the live body (residue — `nen pr fetch` returns none:
`gh pr view <N> --repo <owner/name> --json body -q .body > <file>`), amend that section in `<file>`,
and write the whole of it back with `nen pr edit-body --body-file <file>`, then re-run the Development
guard `--pr`: anything but its `0` is **no merge**, a stop at the declaration gate quoting its line. An
`edit-body` failure is its own row — **no merge**, stop at the declaration gate quoting it. A PR that
merges after `<baseNow>` was read slips past this check by design; **§ 4's re-verification of § 2 at the
cut SHA is the backstop** for that window. A second same-window release PR for PRs that merged before the first
one's merge was requested is this check failing.

**Go to § 4 only on the verb's `merged:` line** — GitHub's own MERGED state, re-read after the run.
`queued (auto-merge or merge queue):` or anything unconfirmed → re-read the PR's state and wait; never
cut until MERGED, else fall back. **Exit `1` — a gate did not pass:** fall back to the stop this
section used to be, the declaration-gate prompt for the maintainer's merge, naming the failing gate
by its own line. **Exit `2` — usage:** a missing `--release-unit` or `--requirements-from`, a ref that
is not `--repo`'s own origin, or `--admin`/`--auto`, which the verb does not declare — there is no
bypass to reach for. **Exit `5` — `gh` refused the merge** (branch protection, a required approving
review this session cannot give itself): a **G5** with the stderr and the exact command nen printed,
handed over, never routed around. **Exit `6` — `gh` could not run at all:** a **G5** handing over the
same command. **The `main` ruleset is admin-bypassable, so the verb's gates are the real bound**, not
the branch protection. **Never self-reviews, never approves its own PR** (`claude/agents/kurapika.md`),
and **only this PR**: a delivery PR — futon's, build's, anything a `then` chain drove — still waits
for the maintainer at its gate; `--release-unit` is the verb's own refusal of anything else.

**Under [`kazaana`](../kazaana/SKILL.md) § 5 the proposal is never the maintainer's to merge — this paragraph is
the one statement of that rule** (the maintainer's ruling of 2026-10-13, [`docs/ROSTER.md`](../../../docs/ROSTER.md)
§ *Rulings of 2026-10-13*, 2; kazaana cites it). **Transient conditions are held, never surfaced**: a pending required
check, a round requested inside `round_policy`'s caps, a head en just pushed — en's observation hold runs them out,
bounded as en § 6 and § 7 bound it (the acting cap on acts, the six stops, the session boundary; a quiet observation
spends no cycle), and § 3a merges on the verb's `merged:` line. **Every stop this section and § 3 otherwise send to
the declaration gate is, under kazaana, a G5 halt**: the verb's own line (or the failing condition's) quoted and the
exact `nen pr merge … --release-unit --run` command handed over — never `nen stop --gate G4|G2` with a `MERGE` ask,
never a picker carrying the merge. Enumerated: a `release.proposalMerge` read other than exit `0` `"self"` (declared or default); § 3's three conditions failing (en's verdict not `ready` at its cap, or a waiver-backed `ready` with Hatsu's two-ref read stricter or its Hatsu line missing;
the guard's `not-applicable`; a base not read back as `branch.base`); the re-check's undecided row; a tag mismatch;
the third route-back lap; an `edit-body` failure or a guard line other than `0` after it; `queued` never confirming
`merged:`; exit `1` (a gate failed), exit `2` (usage); exits `5` and `6` are G5 already. **The `aiReviewers` case**:
under an effective `aiReviewers: optional | off`, `nen pr ready` and `nen pr merge --release-unit` (nen `0.26`) waive
the round of a reviewer `nen/gates.json` declares `kind: "bot"` at the base and the tip, so a proposal owing only
Copilot's round reads `ready` and merges here (HR-333, ruled 2026-10-22), unless its request has stalled: `round-stalled` still binds under the waiver. HR-333's getsuga limb carries no hanten condition; § 3a's bounds still bind ([`PROCESS.md`](../../../docs/PROCESS.md) § *AI reviewers per consumer*, stated once there). A round nen does not waive leaves en a `not-ready` verdict on
`rounds-owed` ([`PROCESS.md`](../../../docs/PROCESS.md) § *AI reviewers per consumer*), and § 3's second condition
fails before the verb runs: the same halt, as under `required`. Outside kazaana, the paragraph below stands as written.

A fall-back **stops at the declaration gate** (`nen/decisions.json` row `canon-merge` in a canon
repository, `merge` in a consumer) with the banner, the board and `en` § 5's merge prompt for the
proposal — this skill owns that stop — **`G4` in a canon repository
(`nen repo classify` → `role: canon`, read from `nen/repos.json`'s `maintained_tools`, never a list
remembered here), `G2` in a consumer one**, because a release proposal in a repository whose product is not the process
is that repository's own configuration:

```bash
# resolve <gate> from the TARGET's role first — G4 in a canon repository, G2 in a consumer one
nen stop --who kurapika --gate <G4|G2> <efforts.md>
```

The maintainer's answer is recorded through `nen stop answer --gate <G4|G2>` before the run acts on it
([`WORKFLOW.md`](../../../docs/WORKFLOW.md) § 4 *Every picker answer is recorded*).

**`--gate` is not a constant here.** A hard-coded `G4` prints a canon-repository banner over a
consumer's release proposal, which is the misclassification the 2026-09-18 ruling exists to remove
([`docs/ROSTER.md`](../../../docs/ROSTER.md) § *Rulings of 2026-09-18 — G4 is the repository's role,
not the file's kind*). Outside § 3a's gates every PR into `main` is the maintainer's to merge, at `en` § 5's merge prompt
(ruling 2026-09-30) — the 2026-09-18 ruling moves the gate, and the ruling of 2026-09-26 ([`docs/ROSTER.md`](../../../docs/ROSTER.md) § *Rulings of 2026-09-26/27/28*)
opens exactly one PR's worth of it, at `merge` and at `canon-merge` alike, through
`nen pr merge --release-unit` and nothing else.

## 4. The cut

After the release PR merges — by § 3a, or by the maintainer where § 3a fell back — re-fetch and
retain both its merge SHA and § 3a's recorded `judged head`. The ordinary cut point is the merge
SHA. **An intervening delivery can make that SHA carry a later, unreconciled release state:** on
[HA-PR-#363](https://github.com/zheref/hatsu/pull/363#issuecomment-6291575435), the maintainer ruled
the reviewed head `017a2bd` as the `v0.124.0` cut after HA-PR-#367 put `0.125.0` and an uncollated
fragment into the merge. In that raced case the cut point is the recorded judged head, provided
it remains reachable from `origin/<branch.base>` and passes § 2 there; the later delivery ships in
the next release. A moved trunk tip alone does not establish this case.

**Mechanical decision — owned dependency, not implemented at Nen 0.28.0.** No public verb compares
the merge SHA's release state with the recorded judged head. `release resolve-target` decides
reachability, `release preflight` checks § 2 at one commit, `release self-check` decides whether the
proposal lists itself, and `release unit-check` bounds its changed paths; none decides this equality.
The missing predicate is [NN-IS-#572](https://github.com/zheref/nen/issues/572). Until it ships and
Hatsu adopts its named verb, **do not choose the raced cut
point by eye or improvised shell**. Hold the raced case at G5, report both SHAs and the missing
predicate, and obtain the maintainer's cut-point ruling as HA-PR-#363 did. This is a machinery dependency,
not an additional merge bound in § 3a; its evidence is in [`docs/ab/getsuga.md`](../../../docs/ab/getsuga.md)
§ *Dated verification, 2026-10-27 — the merge races a later delivery*.

At the selected immutable SHA, check out that commit and re-run **the whole § 2 preflight**, with
`--repo` naming that checkout, `--range <vPrev>..<selected SHA>` and `--changelog` naming its own
`CHANGELOG.md`; refresh the caller-gathered critical and live-chore inputs as § 2 requires. Then cut
with `nen tag cut`, which enforces reachability itself:

```bash
nen tag cut --repo <path> --name <vX.Y.Z> --at <selected immutable SHA> \
  --previous-tag <vPrev> --trunk <branch.base> [--message "<text>"] --push
```

`--previous-tag <vPrev>` is the § 2 range's own start, and nen 1.0 requires it (exit `2` without it). The
default `--mode release` then checks it is published on origin and an earlier ancestor of the cut, that
`changelog.d/` is empty, that `CHANGELOG.md` opens with this version's dated section, and that every PR in
`<vPrev>..<sha>` reconciles with that section, on a full (not shallow) clone. In both modes nen 1.0 also
reads `RELEASE_HOLD` through `gh` (held: exit `1`; unreadable: refused), requires `--trunk` to be origin's
**default** branch, and with `--push` one origin push destination on the fetch URL's repository. Git 2.45 or
later on the host that cuts.

`--trunk <branch.base>` is required here for the same reason as in § 1: the verb's reachability check
defaults to `main`, so on a repository whose trunk is `develop` the cut would refuse every commit. From nen
1.0, `--trunk` must also be origin's default branch: a `branch.base` that is not the default refuses the cut
(exit `1`), and that is a maintainer's call, not a flag to route around.

> ⚠️ **Pin the commit explicitly — never `HEAD`.** `--at` is required and never defaulted;
> `nen tag cut --help` states this outright. "Cut from `main`" is not an instruction the verb can
> follow: if `main` advanced between the merge and the cut, `HEAD` is a *later* commit, and the tag
> then covers PRs whose fragments are still uncollated. **Check out the selected immutable SHA and
> cut there**, after re-verifying § 2 at that SHA — exactly how the `v0.10.0` window kept re-filling
> (RR-IS-#683).

- **Cut the reconciled commit, not necessarily the tip.** Verify § 2 again at that exact SHA before
  cutting; if either the `changelog.d/` or `CON-33(c)` row fails there, the cut needs another
  collation lap.
- **A cut away from the merge SHA is reported explicitly:** the tag name and full tagged commit,
  the proposal's judged head and merge SHA, the cut-point ruling, and the later commits and PRs left
  out. Say that those omitted changes ship in the next release; a later trunk tip is never silently
  included. Quote § 2's result at the selected commit and its reachability verdict.
- **`--at` not an ancestor of `origin/<branch.base>` → refused, never tagged off-trunk.** **The tag name
  already existing, locally or on origin → refused, never re-tagged.** Both verified live, by 2026-10-22, in a
  disposable scratch repo, never against `<reference-repo>` or `hatsu` (`docs/ab/getsuga.md` § 2.5):
  cutting at an unreachable commit refuses with `is not an ancestor of origin/<trunk> ... Use 'nen
  release resolve-target' first`; re-cutting an existing name refuses with `already exists locally
  -- never re-tagged`.
- **The tag is created LOCALLY ONLY unless `--push` is passed — verified live, by 2026-09-01**: without `--push`,
  `git ls-remote --tags origin` on the scratch remote stayed empty after the cut; with `--push`, the
  annotated tag reached origin and nothing else did. **A tag getsuga cuts is meant to resolve for
  consumers — pass `--push`**, the same effective outcome the old `scripts/tag_cut.sh` always
  produced by pushing unconditionally; the verb just makes the push an explicit, visible step rather
  than an implicit one (`docs/ab/getsuga.md` § 2.5, § 3).
- **If the tag capability is refused, HALT and hand the maintainer the exact command.** Never
  improvise, never switch mechanisms — a REST tag-ref create is a bypass, not a workaround — and
  **never write `latest` or a dated CHANGELOG section for a tag that does not resolve** (`CON-14`).
- **Never re-tag, never move a tag, never force a tag** — `nen tag cut` itself refuses all three;
  there is no flag that overrides it.

## 5. The one judgement this skill must not make alone

`CON-36` clause 4 says a tag proceeds "only when no such branch is live **for the change being
released**", and also that liveness is "detected **mechanically** (no judgement call)". When
`nen release preflight`'s mechanical three-part test reports live chores but none has partial scope
on `main`, those two halves disagree. **That is a `G5` ask, put through the harness's question
interface, with the chores named, what each carries, and a recommendation** — never a call getsuga
makes on its own and mentions afterwards. Record the ruling in the release PR body.

## 6. An off-main target — build it, then tag it

The maintainer's ruling: an unreachable target is **driven to `main` first**, not refused.

1. **Say what is about to happen** — this is now a delivery, and it stops at their gate partway.
2. **Get it onto a PR.** An existing open PR for that branch is used as-is. A branch with **no** PR
   needs one — check that branch out first, then hand it to
   [`hatsu:tensho`](../tensho/SKILL.md), which works on **the current checkout**, not on a branch
   named as an argument. Its § 2 (`nen wc classify`) then sees "on a branch, clean" and opens the PR.
3. **Drive it to `CON-32` readiness.** Hand it to [`hatsu:sharingan`](../sharingan/SKILL.md) — its full
   engine, not a substitute for one: the first-blocking-condition diagnosis, thread stewardship,
   the wake channel, the adversarial confirmation pass and the escalation ladder are all that
   skill's, and getsuga does not restate or reimplement any of them. Invoke it as
   `hatsu:sharingan <CODE>#<N> to <G2|G4>` against the gate `nen gate derive` named, and take its
   stop-at-the-gate report as the readiness call.
   *Fallback only if `sharingan` cannot run at all* (an unresolvable code, say): the readiness call by
   itself is [`hatsu:pr-state`](../pr-state/SKILL.md)'s verb — `nen pr ready <ref> --explain`, run
   through `scripts/gh_token_env.sh`, quoted verbatim. **The identities come from [`sharingan`](../sharingan/SKILL.md)
   § 4's rule, never from memory:** the target's own `nen/gates.json` first, with no `--gates` at all
   — the `schemas/gates.json` location is not a fallback at the pinned build, REMOVED at
   `v0.4.0`, so a gates file only there is refused exactly like one carrying none; `--gates
   "$hatsu_root/contracts/reference.gates.json"` (absolute — `$hatsu_root` SET IN THAT SAME SHELL by the
   explicit-input line `hatsu_root='<the absolute path § 0 printed>'`, the value
   [`ten`](../ten/SKILL.md) § 0 prints already single-quoted with any `'` escaped, pasted
   quotes included, or by `pr-state` § 2's resolver; never a variable carried from another shell, never a
   raw path embedded in the command text, never `$CLAUDE_PLUGIN_ROOT` alone, which is Claude Code's) ONLY
   where the target is frozen
   `<reference-repo>` itself; every other target that ships no gates file gets `--reviewers` plus explicit
   `--approvers` supplied by hand — reviewer identities from its `CODEOWNERS` or the PR's own requested
   reviewers, approval policy from an authoritative target declaration or maintainer ruling. A repository is never judged
   by another repository's reviewers. On that hand-supplied path, **Nen 0.10.0 defaults omitted
   `--approvers` to the reviewer set**. Pass the target's declared approvers explicitly, or
   `--approvers ""` only for a declared `review-round-only` policy, and state the policy source on the
   page — while `contracts/reference.gates.json` carries its own `default_approvers` (`sasuke`,
   `tenma`), so the `--gates` form is a real approver check even with no `--approvers` flag. That is
   a **check**, not a drive: it reports where the PR stands and nothing moves it.
4. **Stop at G2/G4.** The maintainer merges.
5. **Re-resolve the target** — it is now a commit on `main`, and a *different* commit than the
   branch tip was (a merge commit). Tag that. Then § 2 from the top, because every precondition must
   hold at the **new** cut point.

## 7. Fan-out (`CON-22`), after the tag

Compute the affected set with one verb:

```bash
nen --repo <path> fanout compute --range <vPrev>..<newTag>
```

`changed-workflows(vPrev..newTag)` intersected against each registered consumer's `consumes` from
`nen/repos.json` — every consumer comes back `AFFECTED`
with the workflow basenames that hit it, or an implicit N/A. Verified live, by 2026-09-01, against the real range `v0.11.2..v0.11.3`
(`docs/ab/getsuga.md` § 2.6): `nen`'s output reproduces the historical `CON-22` determination
hand-recorded at that release's own registry entry (RR-PR-#916) **exactly** — `<product-repo-A>`
affected via the same five files, `<product-repo-B>` via the same four, `<scaffold-repo>` via the
same one. **Record every unaffected consumer as an explicit N/A with its basis** — an
unstated N/A is indistinguishable from an unswept repo.

**An empty affected set is a real and common result.** Say so with the basis; do not go looking for
something to repin.

`nen fanout record --range <vPrev>..<newTag> [--ledger <path>]` appends the same computation to an
audit ledger — it **never opens a repin PR itself**, per its own `--help`; this is a mutating write
(a local ledger file, not GitHub) and was A/B'd by contract inspection only, never exercised against
a live repo (`docs/ab/getsuga.md` § 3). **Opening the repin PR in each affected consumer remains
this skill's own action** — it targets *other repositories*, which no `nen` verb here does.

**§ 7's last line — a hand-forward, not a step** (zheref/hatsu#90): when the target's own `origin`
(`nen repo resolve --repo <path> --from <path>`) resolves to the plugin's `nen/contract.json` →
`dependency.source`, the tag this skill just cut is this session's own `nen`, and the binary on `PATH`
predates it. **The host re-pin is [`mugetsu`](../mugetsu/SKILL.md) § 7's**, after its § 5 attaches
the release assets — nothing here waits on mugetsu (§ Composition: it never runs from inside this
skill) — so this skill says one line and stops: `session nen: <version> on PATH, pre-release; the
session re-pin is mugetsu § 7's once the assets attach; the host link follows the contract's pin (ten
§ 2)`. `nen/contract.json`'s pin is not touched by either skill: a
repin of `minimum` or `pinned_ref` is a pull request at the declaration gate (ten § 1).

## 7a. A deploy — the plan is printed at G3; the run is the maintainer's

A tag is not a release, and a release is not a deploy. Where the repository being cut **declares** a
`deploy` verb and a named destination in its `nen/contract.json` (`project.verbs.<lane>.deploy` plus a
key of `project.targets` — nen `v0.3.0`), the G3 stop carries the plan beside the preflight table:

```bash
nen shu deploy --repo <path> --lane <lane> --target <name>      # the plan: exit 0, nothing sent
```

Without `--run` the verb prints the fully resolved plan — the destination's `args` substituted into the
lane's own argv, every precondition and `requiresEnv` variable **asserted** (never read or printed),
each step as `would run:` — and spawns **nothing**, at exit `0`; `--target` is required with no default,
even for a single declared destination, and `--run --dry-run` together is exit `2`. Exit `0` is the plan
on a host that could send it: an unsatisfied precondition — the lane's own, or a variable the target's
`requiresEnv` names that is not set here — is exit `2` **with the report** (the plan still prints, the
failing rows marked `FAIL`, and the last line says how many preconditions are unmet; observed live, by 2026-09-09 with no evidence file kept, at
`v0.3.0`: *"1 precondition on lane 'site' is not satisfied. nen ASSERTS a precondition and never performs
it"*), and a `--target` naming no declared destination is exit `2` listing the declared ones. A G3 stop
carries whichever of those the host produced, never a plan rewritten to look sendable. **`--run` is the
maintainer's word at G3 (`CON-6`), per target, recorded in the release PR body — never this skill's.** A
lane whose `deploy` is a seat answers exit `4` with the declaration's own reason whatever `--target`
says (observed live, by 2026-09-08 with no evidence file kept, at `v0.3.0` on a scaffolded `nextjs` tree: *"'deploy' is unsupported on lane
'nextjs' … The declaration's own reason: PROPOSED SEAT — replace it …"*), and that is the whole report
for such a repository: it declares no deploy. A repository with no declaration at all is not deployed
through nen and this section does not apply. `<reference-repo>` is machinery and declares none.

## Residue

The shape [`docs/PROCESS.md`](../../../docs/PROCESS.md) § *The skill shape* asks for, written from what
the steps above already state; each item cites its issue or the literal `unfiled`, per that document's
§ *Residue and owned dependencies* (owed since HA#502; this skill was next edited by HA#530).

- **The pre-resolve read.** `git rev-parse --verify -q '<token>^{commit}'` runs before
  `nen release resolve-target` because that verb's exit `1` conflates an unresolvable token with a
  resolved commit that is not an ancestor, and the two need different answers (§ 1); the missing
  distinction is owed to nen — `unfiled`.
- **The registry and manifest writes.** No `nen` verb owns `nen/repos.json`'s `latest` bump (§ 5,
  step 4) or the version manifest's bump (step 5): both are a direct edit, and the second is a no-op
  wherever the delivery PR already carried it — `unfiled`.
- **The back-fill placement.** Which CHANGELOG section a fragment stranded at the previous tag belongs
  to stays a direct `git ls-tree -r <prevTag> -- changelog.d` read plus judgement (§ 5, step 2;
  [`docs/ab/getsuga.md`](../../../docs/ab/getsuga.md) § 3); never a file timestamp — `unfiled`.
- **The reads around the proposal.** The base read-back `gh pr view <N> --json baseRefName` is named
  residue (§ 3), and a release PR's live body is read directly because `nen pr fetch` returns none
  (§ 3a) — `unfiled`.
- **The fan-out on a resume.** `nen fanout` has `compute` and `record` (which appends) and no verb that
  reads the fan-out ledger back at 0.30.0, so a resumed § 7 cannot tell which consumers it already
  recorded or repinned: re-run, it **may open a second repin PR in a consumer and append a second `nen
  fanout record` entry**. The resumed run names that risk before § 7 and lists each consumer's open repin
  PRs by head branch (§ *Composition*); it adds no skipping of its own. Not idempotent until such a read
  exists ([HR-400](../../../docs/ROSTER.md#hr-400)) — `unfiled`.
- **The raced cut point — an owned dependency, not residue.** No public verb compares the merge SHA's
  release state with § 3a's recorded judged head (§ 4); the missing predicate is zheref/nen#572
  ([NN-IS-#572](https://github.com/zheref/nen/issues/572)), and until it ships the raced case is held
  at G5 and never chosen by eye.
- **A distinct exit code this skill asks of a verb it drives is filed, never worked around** (§ 1) —
  `unfiled` until one is owed.

## 8. Authority

> A command handed to the maintainer here is one complete `bash` block per command, where to run it said — WORKFLOW § 4's hand-over rule (ruling of 2026-10-17, zheref/hatsu#295).

- **Permitted:** the tag cut (`CON-33(b)`/`CON-41` — Kurapika's own duty, **not** a `CON-25`
  delegation), the release PR, the repin PRs, and printing a declared deploy's **plan** (§ 7a).
- **No routing and no release delegation — none, including while driving.** Driving an off-`main`
  target runs entirely through [`hatsu:tensho`](../tensho/SKILL.md) and
  [`hatsu:sharingan`](../sharingan/SKILL.md), and **neither of those releases anything** (`CON-25`, fourth
  carve-out). If a target genuinely needs an issue routed or released to reach `main`, that is
  [`hatsu:build`](../build/SKILL.md)'s job and its own invocation — **say so and stop**, rather
  than borrowing its authority from inside this run.
- **Never:** merge `main` — save its own release-proposal PR through § 3a's `nen pr merge
  --release-unit`, never a delivery PR; publish a GitHub Release or authorize a release (**G3 is the
  maintainer's**, `CON-6`, and the phase itself is [`mugetsu`](../mugetsu/SKILL.md)'s, per target);
  run `nen shu deploy --run`, in any spelling — that is [`kagutsuchi`](../kagutsuchi/SKILL.md)'s
  phase, per target, and equally the maintainer's own call; move or delete a tag; write `latest` for
  a tag that does not resolve; apply a G1 mode label.

## 9. Hard limits

- **Never tags a commit unreachable from `origin/<branch.base>`** — `nen release resolve-target` and
  `nen tag cut`'s own `--at` check both enforce this; verified live, by 2026-09-01 (`docs/ab/getsuga.md` § 2.5), in scratch, never against
  `<reference-repo>` or `hatsu`.
- **Never tags past an open `critical`, an active `RELEASE_HOLD`, or an unreconciled `CON-33(c)`** —
  and read the `RELEASE_HOLD` row exactly as printed: since nen `v0.2.0` `true`/`1`/`yes` is held,
  `false`/`0`/`no`/unset is not, and any other non-empty value fails closed as held (§ 2).
- **Never deploys.** § 7a's plan is the most this skill prints; `--run` is the maintainer's at G3,
  through [`kagutsuchi`](../kagutsuchi/SKILL.md) (non-production) or
  [`mugetsu`](../mugetsu/SKILL.md) (production), per target, never from here — a futon chain's later
  step is that skill's own run on the advance go, not this skill's.
- **Never hands the proposal to en, presents it at a gate, or runs § 3a while its base is not
  `branch.base`** — a stacked proposal is retargeted and read back first (§ 3, the mechanism jujisho's);
  **never calls a release PR ready on CI alone** — its readiness is en's `nen pr ready` verdict, quoted,
  returned to this skill without en's bell (§ 3).
- **Never merges past § 3a**: not a PR it did not open in this run (the recorded number and head SHA),
  never by a raw `gh pr merge`, never on a `nen pr merge` that read anything but `merged:`, never
  where `release.proposalMerge` does not read `self`, never around a protection rule, and never with a review or approval of its own.
- **Never rules on `CON-36` clause 4 itself** — that is `G5`.
- **Never deletes a superseded CHANGELOG entry** to resolve a contradiction.
- **Never publishes the release.** Preparing it is the job; G3 is not — publication is `mugetsu`'s
  phase, on the maintainer's own go (mugetsu § 0).
- **Never routes around a refused capability.**
- **Never re-orders `nen changelog collate --write`'s written section by eye.** The written body is
  already correct (newest-first, `CON-33(b)`) — verified live, by 2026-09-01 (`docs/ab/getsuga.md` § 2.3.1), against the old script's own written
  output, byte-for-byte. **RETIRED at nen `0.7`: the printed manifest no longer disagrees with the
  write** (§ 3), so relay it as the record of what landed rather than as a defect to note — and the
  rule against re-ordering the section stands on its own, unchanged.
