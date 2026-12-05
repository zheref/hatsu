# `nen/gates.json` — who reviews, what approves, and which checks are watched

> **Lives in** the consumer repository · **Written by** the maintainer by hand; `hatsu:tenkai` routes the initial file to `nen scaffold init` and writes none of its values, and a ruling that changes what readiness reads lands here through [WORKFLOW § 4](../WORKFLOW.md) step 3 at the repository's own gate · **Validated by** the `nen/gates.json` row of `nen schema check --repo .` — every key in the file is nen's from `v0.21.0`, which refuses one it does not read — and the `gates/retired-keys` row of `scripts/tenkai_adopt.sh diagnose`, which names the migration for Hatsu's two retired keys · **Authority** [`docs/GATE-CONFIGURATION.md`](../GATE-CONFIGURATION.md)

## What it decides

`nen pr ready` evaluates five conjuncts and this file supplies the reviewer half of them: which logins count as a review round (`CON-32(b)`), whether an `APPROVED` review is also required (`CON-16`), how many rounds a run may ask for, which reported checks a maintainer has ruled out of the verdict, and how many bot reviewers' rounds suffice when one runs out of credits. Every skill that reads readiness reads it through the verb: `hatsu:pr-state` § 2 quotes the verdict, `hatsu:sharingan` § 6 requests the owed rounds inside its bounds, `hatsu:en` holds the PR to Ready, `hatsu:getsuga` § 6 reads its own release-proposal PR the same way, and `hatsu:tenkai` § 3 names a retired Hatsu key still in the file. The adopted readiness workflow passes `--gates "$PWD/.trusted/nen/gates.json"`, the copy on the base branch, so an edit here governs other pull requests only once it is merged (GATE-CONFIGURATION § 5).

When the file is wrong the failure is quiet: a reviewer pattern that never matches owes a round at every head and the gate never closes; a pattern that is too broad lets any comment satisfy a round; a wrong `head_ref_prefixes` classifies every delivery PR as not yours; an empty `default_approvers` without `approval_policy` is refused by the loader; a check excluded in chat rather than here reads red on every verdict. Copying `zheref/hatsu`'s file is the mistake GATE-CONFIGURATION § 1 exists to prevent: the identities in it are Hatsu's.

## Keys

### Top level

The file is one JSON object. Keys whose name starts with `$` are metadata nen preserves and never reads (`$comment`), save `$schema`, which nen 1.0 requires and reads as the file's contract id. **Every other key must be one the running nen reads**: from `v0.21.0` an unread key is refused by pointer (`pr ready`, `pr next-blocker` and `schema check` exit `2`), with a nearest-key hint for a misspelling (zheref/nen#310).

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `$schema` | string | `nen.gates/v1` · required from nen `1.0`; nen 0.31 reads it as metadata | the contract id the file is written to; nen 1.0 refuses a gates file without it, including the base's copy the readiness gate reads | `nen schema check`, `nen pr ready` |
| `version` | integer | `1` · required | the gates schema version | `nen schema check`, `nen pr ready` |

### `reviewers[]`

Who counts as a review round. One entry per identity, bot or human, declared the same way. Names declared here are what `base_reviewers` and `round_quorum.any_of` refer to.

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `name` | string | a short identity (`copilot`, `bugbot`) · required | the handle the other keys use | `nen pr ready`; `pr-state`, `sharingan`, `en`, `getsuga` through it |
| `kind` | string | `bot` or `human` · optional, from nen `0.24`; absent is unknown | what kind of reviewer this is. Under `nen/workflow.json` → `aiReviewers` `optional` or `off`, nen waives the round of a reviewer declared `bot` with an identical declaration (the parsed identity, never a `$comment`) at the PR's base and the default branch's tip (from nen `0.26`). A `human`, or an entry with no `kind`, binds. Hatsu's `copilot` is `bot` (zheref/hatsu#428). A consumer that sets `aiReviewers` below `required` declares each bot it enrols, and never a human | `nen pr ready`, `nen pr merge --release-unit`; [`PROCESS.md`](../PROCESS.md) § *AI reviewers per consumer* |
| `login_pattern` | `{pattern, ignoreCase}` | an anchored regex over the bot's exact logins · required | which GitHub login's review is this reviewer's round | `nen pr ready` (`CON-32(b)`) |
| `round_check_pattern` | `{pattern, ignoreCase}` | optional; absent for a reviewer that posts reviews | the check whose `SUCCESS` run is the round, for a bot that reviews as a check — for a CI reviewer lane, only one whose check concludes `NEUTRAL` or `SKIPPED` when it did not review (PROCESS, *Event-driven reviewer lanes*) | `nen pr ready`; counted by `round_quorum` |
| `bounded_policy_exempt` | boolean | optional | a reviewer nothing re-requests after a push, so only a pending request owes a round | `nen pr ready` under the `bounded` policy |
| `review_check_pattern`, `enrolment_check_pattern`, `approves_when_posted_at_head`, `delivery_holistic_pass` | pattern objects, booleans | optional; present in [`contracts/reference.gates.json`](../../contracts/reference.gates.json) | nen's per-reviewer options for check-shaped reviewers; their semantics are nen's and are not restated here | `nen pr ready` |

> A `round_quorum` member's `login_pattern` and `round_check_pattern` must be anchored (`^…$`) and bot-only: one member's round covers the group, so a broad pattern lets any matching login satisfy the whole quorum (GATE-CONFIGURATION § 3, *round_quorum*).

### `approval_policy`

The key that makes an empty approval set legal, load-bearing in both directions. Catalogue id `gates.approval_policy` ([`contracts/config-catalogue.json`](../../contracts/config-catalogue.json)).

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `approval_policy` | string | `required` \| `review-round-only` · no default: absent with an empty `default_approvers` is refused by pointer | whether readiness needs an `APPROVED` review from `default_approvers`, or only a completed reviewer round | `nen pr ready`; `sharingan`, `en` |

### `default_approvers[]` and `base_reviewers[]`

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `default_approvers` | string[] | logins; non-empty under `required`, deliberately empty and legal under `review-round-only` | whose `APPROVED` review satisfies the approve limb | `nen pr ready` (`CON-16`) |
| `base_reviewers` | string[] | names from `reviewers[]` | the identities a new PR requests | `nen pr request-reviews`; `hatsu:shibari`, `sharingan` § 6 |

### `delivery`

Which pull requests are the repository's own delivery branches, so the gate can tell them from everything else.

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `author_pattern` | `{pattern, ignoreCase}` | the maintainer's login, anchored | who authors a delivery PR | `nen pr ready` |
| `head_ref_prefixes` | string[] | the prefixes `branch.template` in `nen/workflow.json` produces | which head refs are delivery branches | `nen pr ready` |
| `labels` | string[] | `[]` when the repository has no delivery label | labels that identify a delivery PR | `nen pr ready` |

### `dependabot_carve_out`

Optional. A dependency-bump PR has its review rounds cleared only once the named check contexts have reported. Omit the block entirely to decline the carve-out: an absent block is a decision, an empty one is a hole.

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `author_pattern` | `{pattern, ignoreCase}` | `^dependabot(\[bot\])?$` | the bot author the carve-out applies to | `nen pr ready` |
| `satisfied_by_context` | string[] | non-empty; an empty list is refused by nen | the check contexts whose report clears the rounds | `nen pr ready`; `pr-state` names it beside the verdict |

### `round_policy`

Every field is nen's: `stallMinutes` from `0.11`, `minRounds` and `maxRounds` from `v0.21.0` (zheref/nen#240), adopted under the names Hatsu already used by the maintainer's ruling of 2026-10-04 (*retire 2, adopt 2*). nen validates them by pointer (non-negative integers, N ≤ M); a key absent here takes its canon default from [`contracts/round_policy.default.json`](../../contracts/round_policy.default.json) in the skills, and nen enforces no ceiling it was not given. Neither cap is a readiness conjunct.

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `stallMinutes` | integer | nen's built-in default; Hatsu's file says `30` | a pending review request older than this reads `not-ready: reviewer round stalled` | `nen pr ready`; `en` § 6 |
| `minRounds` (N) | non-negative integer | `1` from the canon default | the skills: once N rounds stand **resolved**, no further round is requested; nen: the **posted** rounds a reviewer stands owed, shown in `pr ready --explain` | `sharingan` § 6; `en`; `nen pr ready --explain` (`meta.roundCounts`) |
| `maxRounds` (M) | non-negative integer, N ≤ M | `3` from the canon default | the request ceiling: `nen pr request-reviews` refuses a bot's request past it at exit `2`, the lower of the base's and the default branch's value applied; M requested with fewer than N resolved is the reported blocker, quoted from `nen pr ready --explain` | `nen pr request-reviews`; `sharingan` § 6; `en` |

### `checks.excluded[]`

nen's key (from `v0.20.0`, zheref/nen#249): the one declared home of a maintainer's ruling that a named check is not watched. It replaces Hatsu's `check_exclusions`, retired by the ruling of 2026-10-04 (*retire 2, adopt 2*). `nen pr ready` and `pr next-blocker` read it **at the pull request's base**, never its head, and apply it themselves: no skill passes `--exclude-check` for it. An empty list is a decision.

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `name` | string | the check's rollup label, compared whole; a comma, bracket or quote is part of the name | the check left out of `CON-32(a)` | `nen pr ready`, `pr next-blocker`; `pr-state` § 2 quotes the verdict |
| `match` | string | `exact` (the default for a name with no `*`) \| `glob`; required when `name` carries `*`, and a glob needs 3 literal characters before its first `*` | how `name` is compared | `nen pr ready` |
| `reason` | string | free text | why; quoted beside every check it drops | `nen pr ready` |
| `ruled` | `YYYY-MM-DD` | strict; a date after today (UTC) is not yet in force | when the ruling was made | `nen pr ready` |
| `until` | `YYYY-MM-DD` or `{ "condition": "<text>" }` | a date is honoured through that UTC day; a condition until the file is edited, warned on at every evaluation; any other string is refused | when the ruling lapses | `nen pr ready` |

A malformed entry is refused by pointer (`checks.excluded[<i>].<field>`), so `nen schema check` fails the file. An entry the head declares and the base does not is named as not honoured until it merges. An empty rollup after exclusion is not-ready by nen's own rule.

### `round_quorum`

nen's key (from nen `0.17`; the rulings of 2026-09-29 and 2026-10-04). At least `minimum` of `any_of` must have a round; a met quorum fulfils the owed round of an unavailable member, never one whose round-check run at head is still in flight.

| Key | Type | Values · default | Represents | Read by |
|---|---|---|---|---|
| `any_of` | string[] | every name a `reviewers[]` entry; no duplicates | the group whose rounds count toward `minimum` | `nen pr ready` row 4 |
| `minimum` | integer | `1` to the group's size; `2` once two or more CI reviewer lanes are installed (ruling 2026-10-19) | how many members must have a round | `nen pr ready` row 4 |

## Example

Illustrative, for a plain product repository with one automated reviewer and a solo maintainer. Replace the login and the branch prefix with the ones your repository actually produces.

```json
{
  "$schema": "nen.gates/v1",
  "version": 1,
  "reviewers": [
    {
      "name": "copilot",
      "login_pattern": { "pattern": "^(copilot|copilot-pull-request-reviewer(\\[bot\\])?)$", "ignoreCase": true }
    }
  ],
  "approval_policy": "review-round-only",
  "default_approvers": [],
  "base_reviewers": ["copilot"],
  "delivery": {
    "author_pattern": { "pattern": "^<your-login>$", "ignoreCase": true },
    "head_ref_prefixes": ["<your-branch-prefix>/"],
    "labels": []
  },
  "round_policy": { "stallMinutes": 30, "minRounds": 1, "maxRounds": 3 },
  "checks": { "excluded": [] },
  "round_quorum": { "any_of": ["copilot"], "minimum": 1 }
}
```

Validate it, then read it against a real pull request:

```bash
nen schema check --repo .
nen pr ready <n> --gh-repo <owner/name> --explain
```

Every refusal names the pointer (`at approval_policy`, `at default_approvers`); exit `1` on `pr ready` is not-ready, the common case, not an error.

## When a skill needs a value that is not set

- **The file is absent.** `nen schema check` reports `warn`, and `nen pr ready` cannot judge the repository: without `--gates` or `--reviewers` it refuses with `no reviewer identities`, naming the locations it looked in. `hatsu:tenkai` § 3 routes the file to `nen scaffold init` behind its § 1 confirmation and copies nothing from Hatsu; the content is the maintainer's (GATE-CONFIGURATION § 6). Only the frozen reference repository is read with `--gates "$hatsu_root/contracts/reference.gates.json"` (`pr-state` § 2).
- **A reviewer identity, an approval policy or a check ruling is missing.** `missing-configuration` under [WORKFLOW § 4](../WORKFLOW.md) *Ask, set up, continue*: asked through the surface's picker, written into this file at the repository's gate, re-read by the verb, never carried in prose or a subagent brief (zheref/hatsu#104). The catalogue rows `gates.reviewers` (external: install the reviewer, confirm its login on a test PR) and `gates.approval_policy` (enum) carry the question Tenkai § 6d asks.
- **`round_policy.minRounds` or `.maxRounds` is absent, not a non-negative integer, or N > M.** Per key, `sharingan` § 6 takes the value in `contracts/round_policy.default.json` and names that file as the source; the run never raises a number in-session. `stallMinutes` absent takes nen's own built-in default.
- **`checks.excluded` is absent or `[]`.** Nothing is excluded. A lapsed entry is ignored and reported expired by `nen pr ready`; a malformed one is refused by pointer, and the maintainer removes or re-rules it.
- **The file still carries `check_exclusions` or `reviewer_fallback`.** nen `v0.21.0` refuses it (exit `2`, naming the key); `tenkai_adopt.sh diagnose` reads `drift` on `gates/retired-keys` and names the move: each `check_exclusions` row into `checks.excluded` (a `condition: <text>` `until` becomes `{ "condition": "<text>" }`), and `reviewer_fallback` deleted — `round_quorum` replaces it.
- **`round_quorum` is absent.** The verdict is nen's without the quorum clause; every declared reviewer's round is owed on its own.
- **`dependabot_carve_out` is absent.** No carve-out; a dependency bump owes the same rounds as any PR.

## Sources

- [`../GATE-CONFIGURATION.md`](../GATE-CONFIGURATION.md): the authority, §§ 1–6
- [`../../nen/gates.json`](../../nen/gates.json): Hatsu's own file and its `$comment` rationale
- [`../../contracts/round_policy.default.json`](../../contracts/round_policy.default.json): the canon default for N and M
- [`../../contracts/reference.gates.json`](../../contracts/reference.gates.json): the frozen reference repository's identity file, with nen's optional per-reviewer keys
- [`../../contracts/config-catalogue.json`](../../contracts/config-catalogue.json): rows `gates.approval_policy`, `gates.reviewers`
- [`../WORKFLOW.md`](../WORKFLOW.md) § 4 *Ask, set up, continue*
- [`../PROCESS.md`](../PROCESS.md) § *Reviewer rounds and review threads*
- [`../../claude/skills/pr-state/SKILL.md`](../../claude/skills/pr-state/SKILL.md) § 2 · [`../../claude/skills/sharingan/SKILL.md`](../../claude/skills/sharingan/SKILL.md) § 6 · [`../../claude/skills/en/SKILL.md`](../../claude/skills/en/SKILL.md) §§ 5–6 · [`../../claude/skills/getsuga/SKILL.md`](../../claude/skills/getsuga/SKILL.md) §§ 3, 6 · [`../../claude/skills/tenkai/SKILL.md`](../../claude/skills/tenkai/SKILL.md) §§ 3, 4a, 6d
- [`../../scripts/tenkai_adopt.sh`](../../scripts/tenkai_adopt.sh): the `gates/retired-keys` item
- [`../../templates/pr-readiness.yml`](../../templates/pr-readiness.yml): the trusted `--gates` path
- `nen schema check --help`, `nen pr ready` as read at the pinned build
