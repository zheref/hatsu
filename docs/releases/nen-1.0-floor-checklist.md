# The nen 1.0 floor: Hatsu's repin checklist

**A document only, and an input for the W3 stability-contract draft.** It lists what a future Hatsu
pull request must change when Hatsu moves its nen pin from `0.31` to `1.0`, and the order that move
needs. This pull request moves no pin, no digest and no `pinned_ref`. Each step below is its own pull
request, and each merge, tag and publish needs the maintainer's own yes. The repin pull request folds
what is still true here into [`docs/history/nen-repins.md`](../history/nen-repins.md) § v1.0.0 and
removes this file (§ 2, row 16), so the repin notes keep one home.

Read with: [`docs/NEN-CONTRACT.md`](../NEN-CONTRACT.md) § *The range* and § *Where `nen` is installed*,
[`docs/history/nen-repins.md`](../history/nen-repins.md), and [`nen/contract.json`](../../nen/contract.json)
→ `dependency`. Facts below were read at Hatsu `main` `95426bc0` and nen `main` `29416509`, on
2026-12-04.

## 1. What must already be true before the repin

| # | Precondition | How to check it |
|---|---|---|
| 1 | Hatsu absorbs nen's three unreleased breaking notes while both are still on `0.x` | nn-366: absorbed in v0.188.8. nn-389: no change needed (proof below). nn-445: the pull request that adds this file. That pull request is published in a Hatsu release before nen 1.0 is installed anywhere |
| 2 | nen v1.0.0 is a **published GitHub Release** with all three binaries and `SHA256SUMS`, not just a tag | `gh release view v1.0.0 -R zheref/nen`. [`nen/contract.json`](../../nen/contract.json) → `dependency.pinned_ref_bootstrap_caveat`: a tag with no Release fails bootstrap |
| 3 | nen 1.0 still prints the `[--trailer "Key: alias"]` catch-up usage that ao § 3 and `scripts/publish_gate.sh` probe | `nen wc --help` on the v1.0.0 binary. If the usage line changed, the probe in both places changes in the repin pull request |

**nn-389 proof** (2026-12-04, a nen `main` build at `29416509` compiled into a scratch directory, never
linked on the host). `nen direct registry --registry contracts/direct.registry.json --repo .` exits `0`.
`nen direct matrix` exits `0`. `nen direct resolve --kind process --lang prose --job backlog` exits `0`
with winner `SEMANTIC_FRONTIER` and the new `fallback` key present. `scripts/canon_contracts_check.sh`
exits `0`. `scripts/direct_matrix_doc.sh --verify` exits `0`, with 2019 printed claims agreeing. The same
build refuses a scratch copy of the registry with `aliases.SEMANTIC_MAX.line` removed, at exit `1`
(*"at aliases.SEMANTIC_MAX.line, expected a non-empty string"*). So the validation is live, and Hatsu's
registry passes it. The two aliases with no `line`, `PR_QUALITY_REVIEW` and `PR_SECURITY_REVIEW`, are
reviewer aliases, which nn-389 still allows.

## 2. What the repin pull request changes

| # | File | Change at the floor |
|---|---|---|
| 1 | `nen/contract.json` → `dependency.minimum` | `"0.31"` → `"1.0"`. From major 1 this means `>=1.0.0 <2.0.0`, and the floor is not consulted |
| 2 | `nen/contract.json` → `dependency.zero_major_caveat` | Retire it, or rewrite it as history. Its `from_1_0_onward` reading becomes the rule. The block says it is bumped "when nen's own line gets there". This is that bump |
| 3 | `nen/contract.json` → `dependency.minimum_semantics` | Drop the 0.x floor wording; state the 1.x reading |
| 3a | [`docs/config/contract.json.md`](../config/contract.json.md) | The `minimum_semantics` and `zero_major_caveat` rows, which spell out the 0.x acceptance arithmetic. No guard ties this doc to the keys, so it changes by hand with rows 2 and 3 |
| 4 | `nen/contract.json` → `dependency.pinned_ref` and `pinned_ref_semantics` | `v0.31.0` → `v1.0.0`, with the three platform SHA256 digests copied from the published Release's `SHA256SUMS`, never typed from memory |
| 5 | `nen/contract.json` → `dependency.bootstrap.sha256`, `scriptSha256Provenance`, and `scriptSha256` if `bootstrap/nen.sh` changed | Move with the pin in the same pull request. `scriptSha256Provenance` moves even when the script bytes do not: `scripts/bootstrap_integrity_fixture.test.mts` requires its `ref` to equal `pinned_ref`, so its `ref` and `commit` become the v1.0.0 tag's, with its `sha256` still equal to `scriptSha256`. The three bootstrapping workflows compare the linux-x64 binary with **`main`'s** copy of the digest (`docs/NEN-CONTRACT.md` § *The range*), and the trusted workflows read their pin from `.trusted`, which is `main`. So the repin pull request's own trusted checks still install and run the **old** 0.31 pair, and prove nothing about 1.0. Prove 1.0 locally, on a binary built or bootstrapped into a scratch directory, and treat the first runs on `main` after the merge as the first 1.0 runs in CI |
| 6 | [`docs/NEN-CONTRACT.md`](../NEN-CONTRACT.md) § *The range* | The echoed pin line (`nen >= 0.31`, `v0.31.0` → `nen >= 1.0`, `v1.0.0`), which `scripts/plugin_version_refs.sh --check-nen-pin` holds to the contract. Add a table row for a **`0.31` pin read by a 1.x binary**: refused, *repin to `1.0`*. Today the table has only the `1.4` row. Retire the "the contract is bumped to say so when nen gets there" sentence |
| 7 | `docs/NEN-CONTRACT.md` § *Bootstrap integrity and ownership* | The reviewed tag, its commit and the digests |
| 8 | [`docs/history/nen-repins.md`](../history/nen-repins.md) | A new `v1.0.0` row (minimum `1.0`, nen floor `1.0`), and its section naming nn-366, nn-389 and nn-445 as absorbed, with the Hatsu pull request for each |
| 9 | `docs/using/cursor.md` | The cloud install literals that copy `zheref/nen@v0.31.0`, `bootstrap.scriptSha256` and `bootstrap.sha256["linux-x64"]` |
| 10 | `scripts/workflow_runner_policy_check.rb` | The `PINNED_REF` fixture value `v0.31.0`, if the check reads the live pin |
| 11 | `claude/skills/ao/SKILL.md` § 3 and `scripts/publish_gate.sh` gate 1 | Once `minimum` is `1.0`, every binary that satisfies the pin requires `--trailer` on a merge. The "nen 0.31.0 has no such flag" branch and the `nen wc --help` probe can then go, and the flag becomes unconditional. Keep the probe if the repin must still serve a 0.31 host during the overlap (§ 4) |
| 12 | `docs/ROSTER.md` HR-255 | Its sentence *"Those catch-up merge commits carry no `Hatsu-Agent:` trailer… the verb writes git's own merge message"* is already false on any host running an nn-445 build, and false everywhere at the floor: nn-445 nen writes `Merge origin/<base>` with the trailer. This is a ruling's text. Annotate it through a ruling record the maintainer makes, before the floor if they rule so; do not edit it silently |
| 13 | `scripts/plugin_bump_check.sh` (and the same sentence in [`CONTRIBUTING.md`](../../CONTRIBUTING.md)) | The refusal text says *"on a 0.x plugin, the MINOR carries these, per SemVer 2.0.0 clause 4"*. This sentence moves at **Hatsu's own** 1.0, not at nen's. If both land on the same day, retire it in the Hatsu 1.0 proposal: from then on a breaking change is a major |
| 14 | Plugin manifests | A minor bump at least (the floor is a behaviour change for every installed copy), in all three manifests, read live against `main` and every open pull request's claim |
| 14a | The `/v1` input flip (HATSU-W15, HA-PR-#651) | nen 0.31 refuses `/v1` and nen 1.0 refuses `/v0.1` in the inputs Hatsu ships, so they flip in the repin commit itself: `nen/decisions.json` (contract and `$schema`), `contracts/prose.lint.json` `$schema`, `templates/graph.example.json`, `templates/report-examples/*.json`, and a `"$schema": "nen.gates/v1"` in `nen/gates.json` and `contracts/reference.gates.json` (W3 § 1.2.4), with their docs (`docs/config/decisions.json.md`, `prose.lint.json.md`, `workflow.json.md`'s `canon.lint` row, WORKFLOW's decisions line). HA-PR-#651 carries the readers that accept both ids, and the lane's lockstep patch carries the flip. Per the 2026-12-04 ruling relayed in the W15 lane's status, the repin commit rides on HA-PR-#651's branch rather than in a separate pull request; check that home again before writing the repin |
| 15 | `changelog.d/` | A fragment under `### Breaking` naming the new pin, and what a consumer pinned at `0.x` must do (§ 4) |
| 16 | This file | Fold what is still true into `docs/history/nen-repins.md` § v1.0.0 (row 8) and delete it. `docs/NEN-CONTRACT.md` § *The range* links here for the probe (row 11); remove that paragraph in the same pull request |

## 3. Release order

This repeats the W3 draft's § 2.4 for the Hatsu half. Each step is a separate yes.

1. **This pull request** (nn-445 absorbed on Hatsu 0.x), merged and **published** in a Hatsu 0.x release.
2. nen's 1.x refusal message and its own docs row (nen work; W3 § 2.2 *Message gap*).
3. nen v1.0.0 cut and **published**, with `COMPATIBLE_MINOR_FLOOR` `"1.0"` in the same commit as the version.
4. The Hatsu repin pull request (§ 2), then Hatsu v1.0.0, on the same day.
5. Handbooks v0.13.0 published, then its own nen repin, then the Hatsu canon pin.
6. Consumer waves A, B and C, one yes per repository.

**Do not install nen 1.0 as the default `~/.local/bin/nen` until step 4 is published.**

## 4. Upgrade path, given that a nen 1.0 binary refuses every 0.x pin

A 1.0 binary reads a `"0.31"` pin as `>=0.31.0 <0.32.0` and does not satisfy it. `nen shu tools`
reports the `nen` row `present-but-wrong-version` at exit `5` (W3 § 2.2, from `src/shu/toolchain.ts`
under a simulated 1.0.0 build). This is a deliberate major break, and there is no compatibility switch
unless the maintainer rules for one (W3 § 2.3, option 3, not recommended).

**The host-link thrash (W3 § 2.3).** `scripts/nen_global.sh` keeps one `~/.local/bin/nen` link per
machine. Its *kept-newer* rule keeps a newer binary only when it is the same major as the pin and still
satisfies it. A 1.0 binary does not satisfy `"0.31"`. So a session in a repository still pinned at
`v0.31.0` relinks the host to 0.31.0, and the next session in a repository pinned at `v1.0.0` relinks it
back. Both binaries stay in the cache (`${XDG_CACHE_HOME:-$HOME/.cache}/nen/zheref_nen/<ref>/`); only
the link flips.

What an operator does during the overlap:

1. Keep the waves short, so the overlap is short. This is W3 § 2.3 option 1, the recommendation.
2. On a machine with both kinds of checkout, opt out of the global link: `HATSU_NEN_GLOBAL=0`, or put
   `off` as the first word of `${XDG_CONFIG_HOME:-$HOME/.config}/hatsu/nen-global`. Call each
   repository's binary from the cache by its full path, until every checkout on the machine is on 1.x.
3. Never delete the `v0.31.0` cache slot while any checkout on the machine still pins it.
4. A consumer that calls `nen wc catch-up` itself adds `--trailer "Hatsu-Agent: <persona>"` first,
   while it can still test against 0.31 (W3 § 3.1 step 3), **behind the same capability check ao § 3
   uses**: pass the flag only where `nen wc --help` prints `[--trailer "Key: alias"]`. nen 0.31.0
   refuses the flag at exit `2`, so an unconditional flag breaks catch-up during the overlap. **The W3 draft's § 3.3 step 10 writes
   `Hatsu-Agent=<responsible-persona>`. nen refuses that form:** a nen `main` build answers
   *"--trailer must be one Key: alias line"* at exit `2`. Use the colon form, and the key the
   consumer's `nen/workflow.json` → `commits.allowedAttributionTrailers` admits.
5. Roll back only by restoring the last published 0.x pin and treating it as an incident (W3 § 3.6):
   a host-global 1.0 link refuses the restored pin again.

**Plugin update.** Installed Hatsu copies pick up the new pin only after a plugin update
(`hatsu:bakuryuha`), because the plugin cache is keyed on the manifest version. Then run `hatsu:ten`,
and confirm that `nen shu tools --repo <hatsu>` reports the `nen` row satisfied.
