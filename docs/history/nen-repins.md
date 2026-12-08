# Nen repins — one row per pin

This file holds the per-repin narrative that `nen/contract.json` → `dependency.minimum_semantics` used to
carry as one string. **The contract is the authority on the current values** (`dependency.minimum`,
`dependency.pinned_ref`); every row below is history and stays true of the pin it names.
[`docs/NEN-CONTRACT.md`](../NEN-CONTRACT.md) § *The range* explains how the two values move.

## The rule

`minimum` is a MAJOR.MINOR capability minimum, checked by `nen shu tools` against the installed binary
and its compatibility floor. Raise it for either a breaking compatibility floor or a newly adopted
feature unavailable in earlier releases. **A minimum names the OLDEST release carrying every verb Hatsu
executes, so it moves to the newest adoption and never back.** Never treat an older binary that accepts
unknown JSON keys as proof it executes the new capability. Nen kept its compatibility floor at 0.7
through 0.16.x and raised it with each breaking line after that (the floor column below).

## The pins

Date and commit are the Hatsu commit that moved `pinned_ref` (`git log -G'"pinned_ref": "v' --
nen/contract.json`); PR is the Hatsu pull request that landed it. A pin with no section below carried no
adoption narrative in the contract.

| Pin | Minimum | Nen floor | Date | Commit | PR | Adopted / breaking notes |
|---|---|---|---|---|---|---|
| `v0.3.0` | 0.3 | — | 2026-09-08 | `4563aad94` | #28 | — |
| `v0.4.0` | 0.4 | — | 2026-09-10 | `3c8060770` | #30 | — |
| `v0.6.0` | 0.6 | — | 2026-09-10 | `cc69215d3` | #37 | — |
| `v0.7.0` | 0.7 | — | 2026-09-10 | `ae64a6ad6` | #39 | — |
| `v0.8.0` | 0.7 | 0.7 | 2026-09-10 | `94e917a6d` | #42 | the pin read against nen's compatibility floor |
| `v0.9.0` | 0.9 | 0.7 | 2026-09-12 | `21d5acc9a` | #50 | — |
| `v0.10.0` | 0.10 | 0.7 | 2026-09-12 | `60adabf43` | #55 | — |
| `v0.11.0` | 0.11 | 0.7 | 2026-09-19 | `a39b1ac58` | #87 | [§ v0.11.0 and v0.12.0](#v0110-and-v0120) |
| `v0.12.0` | 0.12 | 0.7 | 2026-09-20 | `40335ab32` | #91 | [§ v0.11.0 and v0.12.0](#v0110-and-v0120) |
| `v0.13.0` | 0.13 | 0.7 | 2026-09-20 | `b16308114` | #94 | [§ v0.13.0](#v0130) |
| `v0.14.0` | 0.14 | 0.7 | 2026-09-22 | `0975a314e` | #109 | [§ v0.14.0](#v0140) |
| `v0.15.0` | 0.15 | 0.7 | 2026-09-27 | `0b12b8dd1` | #114 | [§ v0.15.0](#v0150) |
| `v0.15.1` | 0.15 | 0.7 | 2026-09-28 | `d72adcd41` | #114 | the v0.15.0 verbs, fail-closed |
| `v0.16.0` | 0.15 | 0.7 | 2026-09-29 | `6b0fd663c` | #134 | [§ v0.16.0](#v0160) |
| `v0.18.0` | 0.18 | 0.18 | 2026-09-30 | `fd4d7f3a9` | #174 | [§ v0.18.0](#v0180) |
| `v0.18.1` | 0.18 | 0.18 | 2026-09-30 | `676d37dc5` | #174 | — |
| `v0.18.2` | 0.18 | 0.18 | 2026-09-30 | `dcf8f9321` | #184 | — |
| `v0.19.0` | 0.19 | 0.19 | 2026-10-04 | `53ac0e30e` | #226 | [§ v0.19.0](#v0190) |
| `v0.20.0` | 0.20 | 0.20 | 2026-10-04 | `98b3e6630` | #231 | [§ v0.20.0](#v0200) |
| `v0.21.0` | 0.21 | 0.21 | 2026-10-11 | `a03865101` | #245 | [§ v0.21.0](#v0210) |
| `v0.22.0` | 0.22 | 0.22 | 2026-10-18 | `f58d5a683` | #315 | [§ v0.22.0](#v0220) |
| `v0.24.0` | 0.24 | 0.24 | 2026-10-20 | `d9645c8e3` | #374 | [§ v0.24.0](#v0240) |
| `v0.26.0` | 0.26 | 0.26 | 2026-10-22 | `333117c7c` | HA-PR-#422 | [§ v0.26.0](#v0260) |
| `v0.28.0` | 0.28 | 0.28 | 2026-10-25 | `5141c8ee3` | HA-PR-#485 | [§ v0.28.0](#v0280) |
| `v0.30.0` | 0.30 | 0.30 | 2026-11-05 | `e5a88dc59` | HA-PR-#568 | [§ v0.30.0](#v0300) |
| `v0.31.0` | 0.31 | 0.31 | 2026-11-25 | `d766c3e71` | HA-PR-#636 | [§ v0.31.0](#v0310) |
| `v1.0.0` | 1.0 | 1.0 | 2026-12-04 | this repin commit | HA-PR-#651 | [§ v1.0.0](#v100) |
| `v1.1.0` | 1.0 | 1.0 | 2026-12-06 | this repin commit | HA-PR-#661 | [§ v1.1.0](#v110) |
| `v1.2.0` | 1.0 | 1.0 | 2026-12-08 | this repin commit | zheref/nen#742 | [§ v1.2.0](#v120) |

One move had no pin: the minimum rose to 0.16 at `a228b0855` (2026-09-29, `hatsu:limbo`) with
`pinned_ref` unchanged at `v0.16.0`.

The minimum's own path, as the contract recorded it: 0.13, then 0.14, 0.15, 0.16, 0.18, 0.19, 0.20,
0.21, 0.22, 0.24, 0.26, 0.28, 0.30, 0.31 and 1.0. Nen raised its floor to 0.17 at v0.17.0, to 0.18 at v0.18.0 (the maintainer's
ruling of 2026-09-30: nen commit format's new exit 2 on an unreadable commitlint config with prose lines
over 100, zheref/nen#302, is breaking), to 0.19 at v0.19.0, to 0.20 at v0.20.0, to 0.21 at v0.21.0, to
0.22 at v0.22.0, to 0.24 by v0.24.0, to 0.26 at v0.26.0, to 0.28 at v0.28.0, to 0.29 at v0.29.0, to 0.30 at v0.30.0, to 0.31 at v0.31.0 and to 1.0 at v1.0.0, where the floor stops being consulted. So 0.18 was the minimum on both counts at that repin, the
feature and the floor, as 0.19 was at the v0.19.0 repin, 0.20 at the v0.20.0 repin (the classify and
direct families), 0.21 at the v0.21.0 repin (the floor and nen's gates keys), 0.22 at the v0.22.0 repin
(v0.22.0 moved the floor to 0.22 and Hatsu adopted the list slots and backlog filters), 0.24 at the
v0.24.0 repin, 0.26 at the v0.26.0 repin (the floor and `nen review ledger`), 0.28 at the v0.28.0 repin (the floor, nen canon lint and the spec family) and 0.30 at the v0.30.0 repin (the floor alone: no new verb).


## v1.2.0

[Nen v1.2.0](https://github.com/zheref/nen/releases/tag/v1.2.0) adds the
Antigravity persona map. The bootstrap moves first so trusted checks can read future
agent overrides. The existing tiers still work with a 1.0 minimum. Nen’s compatibility floor remains 1.0.
Tag `6a36a734` points to `dcd10716`. All three binaries matched the release
manifest. The unchanged bootstrap installed the same macOS arm64 binary
in a fresh cache and the binary reported `1.2.0`.

## v1.1.0

Hatsu 1.0.4 installs [Nen v1.1.0](https://github.com/zheref/nen/releases/tag/v1.1.0).
The minimum stays at 1.0. The bootstrap script is unchanged. All three platform digests
come from the published release manifest. The new binary adds a desk starter, improves
readiness messages and frees run slots after Git confirms local integration.

## v1.0.0

This repin moves Hatsu onto nen's first stable major and uses the published
[Nen v1.0.0 release](https://github.com/zheref/nen/releases/tag/v1.0.0). On 2026-12-04 its three
platform digests were read from the attached `SHA256SUMS` (itself
`5db3702be425ec10c4192e036a5840c98591983f2078a42f57ca2f6a684dd446`), through `gh api`; the downloaded
darwin-arm64 asset passed verification and printed `1.0.0`. The annotated tag `18064a19` peels to
`07024648bb3109c5dfbb59d820071a0f25b6e4a1`. Its `bootstrap/nen.sh` SHA-256 is unchanged at
`abf2bde0ebc207588bd078acbf861377d4755562514aec26d070aafd1267ba70`, and that script, run as two steps,
bootstrapped `v1.0.0` into a scratch cache at exit `0`. The contract, script provenance, binary digests,
the `NEN-CONTRACT` echo and the Cursor Cloud install example move together. The plugin moves to
`0.202.0`: a minor, because the pinned dependency and caller behaviour change for every installed copy.

From major 1, `minimum` `1.0` reads `>=1.0.0 <2.0.0` and nen's compatibility floor is not consulted.
`dependency.zero_major_caveat` became `zero_major_caveat_retired`, a history note: a 1.x binary refuses
every 0.x pin, so the 0.x arithmetic no longer decides anything.

It rides on HA-PR-#651 (HATSU-W15), by the ruling of 2026-12-04 09:42 COT: one PR carries the `/v1`
readers and the repin. nen 0.31 refuses `/v1` in Hatsu's inputs and nen 1.0 refuses `/v0.1`, so the
lockstep flip lands in the repin commit itself: `nen/decisions.json` (contract and `$schema`),
`contracts/prose.lint.json`, `templates/graph.example.json`, `templates/report-examples/*.json`, a new
`"$schema": "nen.gates/v1"` in `nen/gates.json` and `contracts/reference.gates.json`, their docs, and the
two skill lines that tell a model to write a `nen.report.graph` document.

### Breaking / consumer notes absorbed

| Nen note | Hatsu caller and adoption |
|---|---|
| Floor 1.0; every Nen id at `/v1` | The readers of HA-PR-#651 accept `/v0.1` and `/v1` (a closed set); the lockstep flip above. `nen schema check` on the 1.0.0 binary exits `0` on the tree. |
| `nen tag cut` requires `--previous-tag`, and checks more | getsuga § 4 passes `--previous-tag <vPrev>`, the § 2 range's start (release mode), and lists 1.0's other preconditions: `RELEASE_HOLD` read through `gh`, `--trunk` equal to origin's default branch, one origin push destination, and in release mode PR reconciliation on a full clone. `dist_tag.sh` in marker mode therefore also needs `gh` auth and a `branch.base` that is the default branch. `scripts/dist_tag.sh` cuts in `--mode marker` with the nearest `v<digit>…` release tag the built commit carries, and refuses at exit `2` when there is none; its self-test adds both cases. Release mode would demand a CHANGELOG section naming the distribution tag. |
| `nen wc catch-up` requires `--trailer` on a merge; subject `Merge origin/<base>` | Absorbed before the pin as nn-445 (HA-PR-#652, plugin 0.195.0): ao § 3, murasaki and `publish_gate.sh` gate 1 pass the trailer where `nen wc --help` advertises it, which the 1.0.0 binary does. The probe stays through the overlap (below). Nothing in Hatsu matches either merge subject. |
| `nen wc squash` rewrites a one-commit range | aka always passes a message file carrying the trailer, on an unpublished range, so neither new refusal fires; the one commit is reworded to that message. |
| A declared-unsupported `nen shu` seat prints on stdout | No caller parses the old stderr sentence; kagutsuchi, mugetsu and tsukuyomi quote it without naming a stream, and `amaterasu_preview.mts` builds its own exit `4`. |
| `nen direct` validates the registry on load | `direct registry` and `direct matrix` exit `0` on the 1.0.0 binary, and `direct_matrix_doc.sh --verify` agrees on 2019 claims (nn-389: no change needed, proven in HA-PR-#652). |
| `nen parse` (zheref/nen#366) | Absorbed before the pin in HA-PR-#645 (v0.188.8): every skill with an unbracketed leading literal decides its bare form before parsing; every bracketed introducer's exit `2` is asked (ren § 1 now names `--profile` with no value). The 0.31-only clauses retire: hiraishin's dangling-`to` guard (`docs/config/ports.md`), senkaimon, jusshin, direct and `docs/PROCESS.md`. None of the 35 grammars mixes a word and a symbol introducer. |
| Floor checklist row 10 (`workflow_runner_policy_check.rb` `PINNED_REF`) | No change: the value at its lines 3017 and 3022 is a synthetic environment for the drift-guard self-test and never reads the live pin. |
| Git 2.44 / 2.45 for `tag cut`, `release preflight --expect-tag-at`, `release compare`, `wc ahead` | Every workflow runs on `ubuntu-latest`; no workflow calls those verbs. The operator's host needs Git 2.45 or later for getsuga's cut and `dist_tag.sh` (both `tag cut`); getsuga § 4 and `dist_tag.sh`'s header say so. |

### Kept for the overlap, and owed elsewhere

- **The catch-up probe stays.** Every binary that satisfies `nen >= 1.0` prints `[--trailer "Key: alias"]`,
  so on a satisfied host the flag is always passed. A machine whose other checkouts still pin `v0.31.0`
  can hold a 0.31.0 host link, which refuses the flag; ao § 3 and `publish_gate.sh` keep the probe until
  no checkout this plugin serves pins a 0.x nen.
- **This repin's own CI proves nothing about 1.0.** The three bootstrapping workflows compare the
  linux-x64 binary with `main`'s copy of the digest, and the trusted workflows read their pin from
  `.trusted`, which is `main`. 1.0 was proven locally on the bootstrapped binary, called by full path; the
  first runs on `main` after the merge are the first 1.0 runs in CI.
- **The host link is not flipped here.** `scripts/nen_global.sh` keeps one `~/.local/bin/nen` per machine,
  and a 1.0 binary does not satisfy a `"0.31"` pin, so mixed checkouts thrash it. During the overlap set
  `HATSU_NEN_GLOBAL=0` (or `off` in `${XDG_CONFIG_HOME:-$HOME/.config}/hatsu/nen-global`) and call each
  repository's binary from the cache by full path; never delete the `v0.31.0` cache slot while a checkout
  pins it. A consumer that calls `nen wc catch-up` itself adds `--trailer "Hatsu-Agent: <persona>"`
  (colon form) behind the same help probe. Roll back only by restoring the last 0.x pin as an incident.
- **Delta review rows** (hanten § 2) need a nen that reads them, 0.31 or later; every binary satisfying `nen >= 1.0`
  does, so the 0.31 deferral recorded in the previous pin's `pinned_ref_semantics` is met and not restated.
- **Installed copies** take the pin at their next plugin update (`hatsu:bakuryuha`), then `hatsu:ten`,
  which should read the `nen` row satisfied.
- **Owed, not here:** HR-255's sentence that catch-up merges carry no `Hatsu-Agent:` trailer is false on
  any nn-445 nen; it is a ruling's text and changes only through a ruling record the maintainer makes.
  `plugin_bump_check.sh`'s "on a 0.x plugin, the MINOR carries these" sentence moves at Hatsu's own 1.0,
  not nen's. Release order: Hatsu v1.0.0 the same day as this merge, then bankai-handbooks v0.13.0 and its
  own repin, then the consumer waves, one yes per repository.

This section replaces `docs/releases/nen-1.0-floor-checklist.md`, the pre-release repin checklist,
which this repin removes.


## v0.31.0

This repin raises minimum and floor to 0.31 and uses the published
[Nen v0.31.0 release](https://github.com/zheref/nen/releases/tag/v0.31.0).
On 2026-11-25 its three platform digests were read from the attached `SHA256SUMS`;
the downloaded darwin-arm64 asset passed verification and printed `0.31.0`.
Tag target: `a9b41c756d0b7e090c79df8d389bd95a2d8d7a3a`. Its `bootstrap/nen.sh`
SHA-256 remains `abf2bde0ebc207588bd078acbf861377d4755562514aec26d070aafd1267ba70`.
The contract, provenance and Cursor Cloud install example move together. Both plugins move
to 0.178.0: a minor because the bootstrapped dependency and caller behavior change.
The original 0.177.0 choice was overtaken by main’s 0.177.1 bump in zheref/hatsu#635;
CONTRIBUTING’s parallel-bump rule requires both manifests strictly above the fresh base.

### Breaking / consumer notes absorbed

| Nen note | Hatsu caller and adoption |
|---|---|
| Floor 0.31 | `ten` reads minimum 0.31 and bootstrap ref v0.31.0 from the contract; the previous 0.30 pin is refused by the new binary. |
| zheref/nen#622: attention markers no longer release slots | `en` § 5 records `nen stop --prompt-shown` after showing the prompt, with the manifest effort id, PR, judged full head and G2/G4. Futon § 6 and Kazaana § 3 call `futon_effort_record.mts slots`, which derives each canonical PR's gate from both sides of its changed paths (consumers remain G2), calls `nen loop slots --from-run --prompt-gate` once per gate group and selects only that group's Nen decisions. Claims count once; unread claims hold; changing heads/bases or manifests refuse composition. The idle permission exemplars and WORKFLOW rules describe the same path. |
| zheref/nen#655: sixth-stop handoff | En preserves `request-reviews --json` results and head-pinned, base-gated watch windows, then records `--sixth-stop-from` after the prompt receipt. Nen verifies `nen.stop.sixth-stop/v0.1` and releases the slot while readiness remains `not-ready`. Missing evidence, moved heads, another failed readiness row and `--repair-hold` hold it. Futon selects Nen's per-effort decisions for the derived gate; it never reconstructs readiness or prompting. Optional/off hanten prompts do not qualify as required-policy sixth-stop evidence. |
| zheref/nen#655: additive JSON | Searches of scripts/fixtures and en, sharingan, shibari, tensho, jujisho, limbo and ren found no whole-document exact-equality reader of `request-reviews` or `watch until`. Preserve `repo`, `pr`, `requestHead`, `exitCode`, resolved `unrecordedBots[].login`, `intervalMs` and `sixthStopObservations` in evidence; do not project them away. |
| zheref/nen#643: Expo detection | Hatsu is not an Expo application. `okiro` § 4 consumes detection after setup/prebuild in consumer repositories, including Expo; it already accepts the exact approved proposal and withholds absent seats. `senkei` and `dowsing-chain` inventory proposals and withheld rows without asserting fixed commands. No caller assumes those five rows exist, so no code change is required. |
| zheref/nen#596: dry-run suffixes | No script/fixture compares `labels sync` or `classify install --sync` output by exact equality. Classify/Tenkai show the verb's output; `(was: color …)` and `(was: description "…")` are retained. The default-branch refusal's `nen labels sync … --ref <branch>` advice is passed through. |
| zheref/nen#641: 32,768-byte Codex limit | The published binary refused the original 152,769-byte appendix at exit 2, naming Illumi and byte 32768. Authored `claude/agents/*.md` now retain routing metadata and mandatory links to the full protocols in `docs/personas/*.md`; the generator reads those entries. Regeneration with 0.31.0 produces an appendix below the limit, preserving every protocol outside the automatically loaded appendix. Placed copies resolve protocols from the installed root and stop if unreadable. |
| zheref/nen#678: stored delta rows | The pin permits reading ledgers containing `outcome: "delta"`. This PR does not adopt delta writes. Do not write them until this pin is on main and every Hatsu runner has bootstrapped 0.31.0; older nen refuses such ledgers as inconsistent history. |

### Other reached consumer boundaries

Nen's released commit/squash change (zheref/nen#594) adds exit 4 and `stripped[]`.
Kokusen, Aka, WORKFLOW and AGENT-ATTRIBUTION treat it as committed and never retry it;
exit 3 still wins if a refused key remains. This repin does not enable the opt-in or edit hooks.
The added schema delivery-prefix row is advisory; schema checks do not compare the complete
checks array. Hatsu's current prefix warning is recorded, with no gate-policy edit here.

### Mirror binary choice

HA-PR-#568 rejected regenerating with the incoming binary because trusted CI used the base pin.
Here the explicit acceptance check requires the published 0.31.0 binary for generation and check:
retaining an oversized appendix until after merge would leave every subsequent generation refused.
No CI workflow is changed. The plugin-bump guard now includes `docs/personas/**`. The source split is compatible with the previous generator;
both pins' mirror checks are compared before publication. The bankai-handbooks v0.12.0 pin stays
outside this repin. Akatsuki-ai, bankai-handbooks and kro-spec still owe their own repin work.


## v0.30.0

The v0.30.0 repin (HA-PR-#568, no tracking issue; the commit that moved `pinned_ref` is `e5a88dc59`) absorbs
released v0.29.0 (release unit NN#581, published 2026-10-29) and v0.30.0 (release proposal NN#633 merged by the
maintainer, the raced fragment folded through NN#640, the tag cut at the fold's judged head `1e2217a2` rather than
the merge commit, published 2026-11-05 on the maintainer's go). nen's floor moved to 0.29 and then to 0.30 because
each release changes verdicts, exits or output shapes a consumer already reads; **no new verb is adopted** (Hatsu calls
none of the 0.29/0.30 verbs `audit deps`, `wc ahead`, `tests map`, `pr edit-title`, `shu typecheck`,
`scaffold migrate`), so the minimum moves for the floor alone. Run under the 0.30.0 binary at this head:
`nen shu tools` → `ok nen 0.30.0 pinned >=0.30.0 <0.31.0`; `nen schema check` exit 0; `plugin_version_refs
--check-nen-pin` agrees; `prose_ambiguity_check` 0 new; the `issue-shape` and `criteria` lanes exit 0; a
fresh-consumer bootstrap of the contract's URL verified the script and the binary against the contract's digests
and printed 0.30.0; `surface_mirror_check.sh` reads exactly one file stale, `surfaces/antigravity/hooks.json`
(the hook-mirror note below). Absorbed, note by note, against Hatsu's callers:

- **v0.29.0 — `pr ready` no longer reads a readiness placeholder as green** (a check whose record only says the
  verdict did not report reads undetermined, and `not-ready` can replace `ready` on the same bytes): `en`,
  `sharingan` and `rikugan` quote the verdict line and match no string, so a placeholder now holds a PR at its
  gate where it used to pass it, the reading readiness-needs-the-quoted-verdict already asked for.
- **v0.29.0 — `parse izanami` classifies bare `run verify` and `run budget` as mutating**; only their
  `--dry-run` forms read as read-only, and the run verbs refuse a symlinked manifest, legacy manifest or runs
  directory at exit 1. The caller this reaches is `hatsu:izanami`'s read-only loop: a loop carrying a bare
  `run verify` or `run budget` is now refused whole (`nen parse izanami` prints `[mutating] nen run verify …`
  and refuses the run, exit 1), so such a loop must name the `--dry-run` forms. `futon` § 2 and `kazaana` call
  the bare verbs directly, outside any read-only loop, and are unaffected; Hatsu's allowlists (`contracts/
  permissions.json` `nen *`, the Cursor `Shell(nen:*)` row) are wildcards that never consult izanami's
  classification, so nothing prompts. The izanami loop grammar naming `--dry-run` is a follow-up harvested at
  this sitting's wrap-up (`third-hand`); no issue is filed in this PR.
- **v0.29.0 — one criterion-id grammar, blocking where it used to clear**: `pr converge`, `pr body-check
  --criteria*` and `pr merge --delivery` block on a closing issue stating one id on two rows, and a verify row's
  prefix is the catalogue's acceptance prefix. Hatsu's catalogue (`contracts/issue-sections.json`) keeps the
  `AC` prefix, so `| AC-1 |` rows still cover; a `- AC-1-2:` row that `pr converge` used to block as
  unrecognised now reads as the criterion `AC-1-2`, so `en` §§ 4–5, `shibari` § 4 and `rikugan` § 3 read
  coverage on an Akatsuki epic row (`AC-{epic}-{nnn}`, HA#411) where they read a block. The `criteria` lane
  (`scripts/pr_criteria_fixture.mts`) pinned the 0.28 wording of the duplicate-row miss ("repeats an earlier
  row's number"); 0.29+ says "id", so the fixture admits both, green under 0.28.0 (CI's binary until this
  merges) and 0.30.0; the `number` alternative is dropped at the next repin.
- **v0.29.0 — the private-name guard's hits gain `form` and `class`, and a bare ordinary word is reported
  under `ruled`, not refused**: the one Hatsu reader of nen's `privateNameCheck` is `hatsu:file` § 4, which
  reads `privateNameCheck.result` and never a hit by exact equality; the ruling of 2026-10-25 (Mark/Friday as
  ordinary words) already asked for the `ruled` reading. `scripts/private_name_check.sh` is Hatsu's own
  scanner (BC-11), not a nen reader, and is unaffected.
- **v0.29.0 — `surface mirror generate` writes Antigravity hooks in their native named-definition format**
  (zheref/nen#560: the `$generated` key and the `hooks` wrapper go, the inner arrays flatten, `PreInvocation`
  becomes `SessionStart`), so a committed hook mirror reads `stale` under 0.29+ until regenerated. This PR's
  mirrors are regenerated at stamp 0.163.0 with the 0.28.0 binary, because `surface-mirror-check.yml` bootstraps
  `main`'s pin until the repin merges (the v0.28.0 precedent below). **Between the merge and the authored
  regeneration, every PR's `surface-mirror-check` reads exactly one file red, `surfaces/antigravity/hooks.json`**
  (advisory: `main`'s required checks are `check` and `prose-size-check`). The merge itself triggers
  `surface-mirror-regenerate.yml` (its paths include `nen/**` and `.claude-plugin/**`), which refreshes the bot's
  `bot/surface-mirror-regenerate` branch (HA-PR-#486 at this writing) with the 0.30 shape and no bump; that PR is
  closed unmerged as before, since an unbumped mirror reaches no installed copy. **Owner:** the first authored Hatsu
  PR after the merge regenerates with 0.30.0 at its own bump, the very next landing. Whether a repin that changes
  the generator's output shape belongs as a `docs/GATE-CONFIGURATION.md` two-step-landing entry is a handbook
  question for the maintainer at this PR's G4; this page records the precedent, never the rule.
- **v0.29.0 — the worktree-local ledger fallback § v0.28.0 said "goes in 0.29.0" did not go**: at 0.30.0 nen still
  reads the legacy home (`src/ledger/home.ts` `WORKTREE_LEGACY_REMOVED_IN = "0.29.0"` names the intent, the read
  stays), so `scripts/pr_delivery.ts`'s "(through 0.28)" comment is a lower bound; the removal moved to a later
  release.
- **v0.30.0 — `parse futon` reads `--dry-run` as a scope flag and refuses flag-shaped words** (an `=<value>`
  token, an unknown `--option`, text after a bare `--`, `--dry-run` after `then` or typed twice, a repeated
  `--idle`): `futon` § 1 and `kazaana` relay the parse echo verbatim; a label that carries `--dry-run` inside
  it must be quoted to keep it. `--json` gains `dryRun`. `futon` § 1 still strips `--dry-run` itself before
  the parse call ("minus the prefix and a --dry-run"), a job nen now owns and whose refusals the strip skips; letting
  nen own it is a follow-up beside the izanami one, not this repin.
- **v0.30.0 — `loop slots` frees a merged local effort with no PR and counts claims**: under `--from-run` a
  claimed effort in the manifest's `claims[]` with no PR holds a slot (unreadable claim rows force `free: 0` at
  exit 1; a `parked[].at` that is not an ISO-8601 instant is refused). No Hatsu writer records `claims[]` (nen's
  own manifests read "claims: not recorded"), so `futon` § 6's sum of the verb's count plus the claimed efforts
  with no PR double-counts nothing today; that addend drops once a writer records claims (WORKFLOW § *Idle batches*
  rule 4 says so). The HR-372 slot reader owed to `senkei` reads the same verb.
- **v0.30.0 — a test report whose files failed to load is no longer a green run**: `shu test-report` and every
  reader of its parsers count a load failure as one failed row named for the file, so `kotoamatsukami`, `rasengan`,
  `mukai`, `tsukuyomi` and `shibari`'s `nen spec coverage --test-report` read red where they read nothing.
- **v0.30.0 — `classify labels --json` adds `families` and a per-label `family`**; every `wc` verb other than
  `ahead` refuses `--of` and `--head` by name at exit 2. `scripts/canon_contracts_check.sh` reads the verb's
  exit, not its JSON by equality, and no Hatsu caller passes `--of` or `--head` to any `wc` verb.
- **Dropped at this repin, as promised at v0.28.0**: `scripts/issue_sections_fixture.mts` (lane `issue-shape`) no
  longer reads the open-question exit off `nen --version`; every pin CI can now install answers 1.
- **Prose copies of the pin**: the twelve lines that called 0.28 "the pin" (ren, mukai, jutaisho, futon, WORKFLOW,
  AGENT-ATTRIBUTION, decisions.json and its page) now read "from nen 0.28", a historical attribution the contract's
  authority clause does not police; WORKFLOW's pin-history parenthesis points at this page instead of growing.

## v0.28.0

zheref/hatsu#449 adopts released v0.28.0 (release unit NN#534, published 2026-10-25; v0.27.0 was never
published and carried no breaking note). nen's floor moved to 0.28 because six changes alter what an exit or
an output means. Absorbed, note by note, against Hatsu's callers at this repin:

- **`issue questions` exits 1 on an open question** or an unread issue (0.26 exited 0 whatever the counts):
  `file` § 4 calls the single `--body-file` form and now states the exit-1 reading (an open row, never a refusal);
  `futon` § 2 and WORKFLOW § *Idle batches* rule 9 park an exit `1` whose document is printed as `needs-clarification`
  and only a document-less exit `1` as `g5-shape-unread` (Bugbot on HA-PR-#485);
  `scripts/issue_sections_fixture.mts` (lane `issue-shape`) pinned exit 0 on an open question and now reads the
  exit off `nen --version` (1 from 0.28.0), because `unit-tests.yml` installs the BASE contract's pin until this
  PR merges; the version branch is dropped at the next repin, as `scripts/pr_criteria_fixture.mts`'s is.
- **`wc overlap` retires `overlap(<paths>)`**: `futon` cites the verb's verdict and never matched the word;
  a shared path with no chain reads `stack(...)` at the same exit 1.
- **One effort-id grammar**: `direct` and `stop answer` refuse ids with a space, a leading `.`, a `-` start or
  a character outside the alphabet; `phase` and `usage` admit `#` and `:`. Hatsu's effort ids are branch
  names and `HA-IS-#<n>` forms, admitted on both sides.
- **The phase, usage, session and direct ledgers live in `<git-common-dir>/.nen/`**: `scripts/pr_delivery.ts`
  reads the direct record at `<root>/.nen/direct/` still (the 0.28 line reads an old location in place and
  moves it on the next write; the fallback goes in 0.29.0) — the durable-home read is HA-PR-#463's, landing
  after this repin. `nen report data` without `--effort` now reads every effort of the repository:
  `spiritual-message` § 4 and `shibari` § 3 pass `--effort <branch>` (their spend is one effort's);
  `scripts/pr_body_delivery_check.sh` passes `--base` alone and `scripts/pr_delivery.ts` filters the rows by effort (since zheref/hatsu#492 the guard passes `--effort <current branch>` itself);
  `rikugan` and `backlog-board` keep the whole-repository read on purpose (their scope is many objects).
- **`pr converge` and `issue criteria` blocking lines quote the row**; `pr converge` exits 0 on a non-default
  base whose body names no closing issue, and `--composite` adds exit 3. `en` §§ 4–5, `shibari` § 4 and
  `rikugan` § 3 quote the verdict line and match no string; the `criteria` lane holds Hatsu's wiring only.
  `scripts/pr_criteria_fixture.mts` (lane `criteria`) pinned the 0.26.0 miss of a raw U+202E in `issue criteria
  --json`; 0.28.0 neutralises it, and the fixture now asserts the fix (SEC-15).
- **Changed reads**: `spec check` refuses a spec repository's unparseable `nen/workflow.json`; `issue
  body-check`, `issue questions` and `issue criteria` refuse a non-UTF-8 `--body-file` at exit 2; **`surface
  mirror generate` writes every Antigravity persona's `tools` as a list of Antigravity names** (and, from
  v0.27.0, `readonly: true` on the Cursor mirror of a read-only persona), so the committed mirrors read
  `stale` or `hand-edited` under 0.28 until regenerated: 24 files at this head, the 17 Antigravity agents and the
  7 Cursor agents of read-only personas (bisky, buhara, illumi, leorio, lippo, satotz, shizuku). This PR's mirrors are
  regenerated at stamp 0.143.0 with the 0.26.0 binary, because `surface-mirror-check.yml` bootstraps `main`'s pin
  until the repin merges. The 0.28 shape lands in the first AUTHORED pull request after the merge, regenerated with
  0.28 at its own version bump (HA-PR-#462's catch-up onto `main`), never through `surface-mirror-regenerate.yml`'s
  automatic PR: that PR carries no bump (`scripts/plugin_bump_check.sh` refuses it, 0.143.0 -> 0.143.0), so its
  mirrors would reach no installed copy; it is closed unmerged. Between the merge and that authored PR every PR's
  `surface-mirror-check` reads those 24 files red.

Adopted as declarations: `canon.lint` (`nen canon lint --repo <hatsu>` reads rules, baseline and skill
paths from `nen/workflow.json`; parity with `scripts/prose_ambiguity_check.mts` checked on this tree, both
0 new), `review.excludedPersonas` (the four intake examiners), and `precedenceRestatedIn` (WORKFLOW's
restatement row on `nen schema check`). The unlocked verbs HA-PR-#462 and HA-PR-#463 adopt land after this
repin, caught up onto `main`.

## v0.26.0

zheref/hatsu#216 adopts released v0.26.0 (release PR NN#499, published 2026-10-22): `nen review ledger
init|ensure|decide|record|show|recover-first` (zheref/nen#346, NN-PR-#471) replaces
`scripts/hanten_cycle_ledger.sh` in hanten §§ 1–2b, breath § 3b and tenkai's review-ledger row; the script,
its late-persona fixture and lane `ledger-guard` retire. The verb reads the roster and maxima from
`review.scopes` alone (no built-in personas or fallback budgets) and has no late-persona exception: an
unstamped ledger missing a declared reviewer's row refuses at exit `2` and is restored by hand. nen's mutex
does not exclude the script's OS lock, so legacy writers stop first: WORKFLOW § *The review ledger's exits*
(*Switching writers*) names how a stale installed copy is found and drained. The pin
crosses v0.25.0 (no breaking notes, floor 0.24) and v0.26.0 (floor 0.26). Absorbed, note by note:

- **`pr open` adopts an open PR at exit `0`** (`existing: true`) for the same head, base and head commit:
  shibari § 4 says so.
- **`--json` refusals arrive as one `nen.refusal/v0.1` envelope on stdout** for `issue file`, `idea file`,
  `canon resolve` and `commit format`: file § 4 reads `refused[]` instead of stderr (emperor-time cites file
  § 4); no Hatsu caller reads `canon resolve` or `commit format` refusals under `--json`.
- **Ledger homes in the git common directory**: the loop ledger is `<git-common-dir>/.nen/loop/<id>.json`
  of `--repo` (izanagi § 3 and WORKFLOW § *`monitor`* updated; en already said so); stop answers and run
  manifests move to `<git-common-dir>/.nen/stops/` and `.nen/runs/`, under the common-dir `.nen/` cleanup § 4 now keeps as records;
  no Hatsu skill reads them yet.
- **`parse --grammar` refuses an unintroduced later slot**: the 36 (skill, grammar) pairs this run extracted return the
  same exits on 0.24.0 and 0.26.0 (144 runs, none differing).
- **`pr ready` and `pr merge --release-unit` read `aiReviewers`**: no Hatsu change here; getsuga § 3a's and
  kazaana § Residue's "owed to nen" clause is zheref/hatsu#380's to rewrite.
- **`pr converge` exits**: adopted by en §§ 4–5, shibari § 4 and rikugan § 3 in the PR that delivers
  zheref/hatsu#413, with `nen issue criteria` read by the `criteria` lane; the interim
  Hatsu coverage guard retired. **`repo classify`'s spec role**: no Hatsu caller
  (`nen/repos.json` declares no families).

v0.25.0's `pr sections resolve` envelope fix (NN#464) makes the retirement of Hatsu's interim PR-section
resolver possible; that retirement is separate and not adopted here.

## v0.24.0

HA321 adopts released v0.24.0 (NN#437/PR439, release PR462, published 2026-10-20): phase/usage --dial,
session record/show and report data sessions[]. This crosses v0.23 and v0.24 breaking notes: base-pinned
gate policy; guarded public-text writes and their private-name refusal exits; default label ledgers;
stricter undeclared flags, selector/prune arguments and deletion-only release paths; schema mirror row.
Hatsu keeps explicit paths/flags and authenticates guarded writes; schemas are checked at this released
binary. PR-section resolver retirement is separate; Hatsu retains its interim resolver because released
0.24 has the envelope defect tracked as NN#464.

## v0.22.0

Hatsu adopts, FROM v0.22.0 (zheref/nen#411..#414 and #422, released by #423, published 2026-10-18 UTC;
zheref/hatsu#297): nen parse list slots ({+}, {&}) and three-way alternations, read through the
alternative and items fields of a parsed slot, and the --label/--severity filters on nen backlog fetch
and nen report data -- hatsu:backlog-state and hatsu:backlog-board execute them, so the minimum was 0.22:
a 0.21 binary refuses g4+g5 as one enumerated value and --label as an undeclared flag, which is the
fail-closed reading a minimum exists to give.

**Breaking notes absorbed.** The same repin crosses the 0.22 line's compatibility floor (v0.22.0's
consumer notes are breaking, so every 0.22+ build refuses a 0.21 pin at exit 5): a --grammar template
using | or {...} outside <...> changes meaning (no Hatsu template does; checked 2026-10-17); = is an
exact-path marker in release.unitPaths, review.scopes and report tiers (Hatsu's entries are bare
prefixes); lane cwd declarations and dependabot_carve_out.author_pattern are validated at load (Hatsu's
declarations pass schema check under 0.22.0, checked 2026-10-18); threads settle screens bodies for
credential shapes; and wc squash --message-file requires an admitted agent trailer (aka passes
Hatsu-Agent).

## v0.21.0

Hatsu adopted, FROM v0.21.0 (zheref/nen#381..#401, released by #402, published 2026-10-11 UTC;
zheref/hatsu#227): nen's own reading of the two gates keys Hatsu used to keep for itself --
checks.excluded (from v0.20.0, zheref/nen#249) replaces Hatsu's retired check_exclusions, and
round_policy.minRounds/.maxRounds become nen keys (zheref/nen#240), maxRounds refused past by pr
request-reviews at exit 2 -- under the maintainer's ruling of 2026-10-04, 'retire 2, adopt 2'
(zheref/nen#310), so the minimum was 0.21: a 0.21 build refuses every nen/gates.json key it does not
read (pr ready, pr next-blocker and schema check exit 2 naming it), and only a 0.21+ build reads
minRounds/maxRounds as its own; a 0.20 binary reads Hatsu's file without the ceiling, which is the
fail-closed reading a minimum exists to give.

**Breaking notes absorbed.** The same repin crosses the 0.21 line's compatibility floor (v0.21.0's
consumer notes are breaking, so every 0.21+ build refuses a 0.20 pin at exit 5): Hatsu's
nen/gates.json carries only keys nen reads, reviewer_fallback deleted (round_quorum and zheref/nen#361
supersede it); runner pools gain their own pool-<id> label, last (Hatsu declares no runners; jusshin's
consumers relabel through nen runner relabel); pr body-check without --requirements-from derives the
requirement set from the PR template (Hatsu's callers pass the flag); a shu step running past 30 s
prints heartbeat lines on stderr (stdout and --json unchanged); a select block on any verb but test
fails the contract (Hatsu declares none); pr open reports a PR gh created as opened at exit 1 when gh
then fails; and every thrown message is printed with control, bidi and zero-width characters stripped.

## v0.20.0

Hatsu adopted, FROM v0.20.0 (zheref/nen#370/#371, carried to main by #380, released by #384, published
2026-10-05 UTC; zheref/hatsu#168): the nen classify family (labels, install, status, apply) that
hatsu:classify executes (from Hatsu 0.87.0) and the nen direct family (registry, resolve, answer) that
hatsu:direct executes (from 0.88.0) -- until this repin both skills ran under row missing-tool -- and
round_quorum fulfilling its members' rounds (zheref/nen#359, the maintainer's ruling of 2026-10-04, the
canon Hatsu 0.91.0 recorded), so the minimum was 0.20: a 0.19 binary refused nen classify and nen direct
as unknown commands, which is the fail-closed reading a minimum exists to give.

**Breaking notes absorbed.** The same repin crosses the 0.20 line's compatibility floor (v0.20.0's
consumer notes are breaking, so every 0.20+ build refuses a 0.19 pin at exit 5): nen shu tools exits 7
with a BEHIND row when the host nen satisfies the minimum but sits below pinned_ref (ten section 1 reads
the row and routes it to section 2's install; nen_global.sh reads only satisfied on a strictly newer
host and is unchanged); nen wc catch-up exits 3 when every conflicted path is in a declared mechanical
set (ao section 3's table carries the row; Hatsu declares no mechanical block, so its own catch-ups
still stop at 1); pr ready answers ready where an unavailable any_of member's round is excused once the
quorum is met; stage triage refuses --nul (Hatsu passes none; the NUL list is stage list --nul); nen
issue file, comment and edit-body exit 4 before writing a private repository's name to a public target,
and their dry runs read visibility (file section 4 reads the exits and passes the guard's ignore file,
which nen reads by no default; mugetsu, sharingan and backlog-synthesis point there, and
private_name_check.sh stays the first guard); issue file --body-file resolves a relative path against
--repo; issue edit-body --json names v0.3; and report data's repo is the hosted owner/name or null.

## v0.19.0

Hatsu adopted, FROM v0.19.0 (zheref/nen#333, released by #358/#362): the interactive runner mode --
nen/workflow.json runners.pools[].mode (service | interactive; an interactive Windows pool's labels are
exactly [self-hosted, Windows, <arch>, desktop]), runner plan's nen.runner.plan/v0.2 with mode and
dailyAccount, runner script's logon-task rendering and --accept-daily-account, and runner workflow's
eighth placeholder MODE, which templates/runner-preflight.yml uses (zheref/hatsu#206) -- so the minimum
was 0.19: a 0.18 binary leaves that placeholder standing and refuses the rendering at exit 1, which is
the fail-closed reading a minimum exists to give.

**Breaking notes absorbed.** The same repin crosses the 0.19 line's compatibility floor (v0.19.0's
consumer notes are breaking, so every 0.19+ build refuses a 0.18 pin by name): nen pr ready reads a
draft, an all-skipped head and a queued re-run as not-ready (shibari names nen pr mark-ready,
zheref/nen#355, for the draft transition); nen runner enable certifies only a default-branch
workflow_dispatch run (jusshin section 8 already passes that run); nen runner plan names contract v0.2;
nen commit write and nen wc squash exit 3 when the written commit carries a refused trailer, the commit
left in place (kokusen section 5 and aka section 4 map it, retiring the tip read-back, zheref/nen#273);
nen wc squash loads nen/workflow.json on every run; and the codex mirror's summary line gains quotes
once regenerated (zheref/nen#343).

## v0.18.0

Hatsu adopted, FROM v0.18.0 (zheref/nen#305): the nen runner family -- inventory, plan, script, verify,
workflow, preflight, enable -- and the nen/workflow.json runners block ({naming, pools[]}, one preflight
workflow per pool) -- hatsu:jusshin executes them, so the minimum was 0.18. A 0.17 binary refuses nen
runner as an unknown command, which is the fail-closed reading a minimum exists to give.

**Breaking notes absorbed.** The same repin crosses the 0.17 line's compatibility floor: v0.17.0 moved
the floor to 0.17 because its consumer notes are breaking, so every 0.17+ build refused Hatsu's 0.16 pin
by name (nen shu tools: "Repin to '0.17'"), and Hatsu absorbs those notes with this repin -- nen wc
publish on a branch whose upstream names another branch exits 2 unless --set-upstream (and nen shu
warmup cuts branches with --no-track); a round check counts only a SUCCESS conclusion; nen commit format
and nen commit write read nen/workflow.json on every run (a malformed file exits 1, a nonexistent --repo
exits 2, and nen: warning: lines print at exit 0); nen pr request-reviews exits 9 for an unrecorded bot;
nen pr ready --exclude-check may repeat and splits on commas outside brackets; case-colliding product
codes are refused at exit 2; a non-string scenario on a maintained_tools row stops registry loading; nen
surface mirror check reports a mirror generated by an older build as stale; and changelog completeness
and release preflight exit 0 on a range whose only uncited PR is the release PR. v0.17.0's additions
(round_quorum in nen/gates.json, commits.subjectCase, unrecordedBots, <CODE>#<n> on pr merge and
unit-check, scenario on maintained_tools rows, link re-aiming in surface mirror generate, zheref/nen#270)
arrive with the pin.

## v0.16.0

Hatsu adopted, FROM v0.16.0 (zheref/nen#272/#274/#278, released by #281): nen canon pin, and nen canon
mirror generate|check with --surfaces (the per-surface canon mirror -- AGENTS.md as one managed block,
.cursor/rules/*.mdc, .agents/rules/*.md, .claude/rules/*.md -- with the generated-from marker as the
ownership claim) -- hatsu:limbo executes them, so the minimum was 0.16. A 0.15 binary refuses canon pin
as an unknown subcommand and the --surfaces form as an unknown flag, which is exactly the fail-closed
reading a minimum exists to give; Hatsu 0.59.0 moved the pin first and left the minimum at 0.15 on
purpose, because no skill on main executed those verbs until limbo.

## v0.15.0

Hatsu adopted, FROM v0.15.0 (zheref/nen#265, released by #266): nen parse futon label selectors,
then-clause skill chains and the futon.advanceGo gate, nen repo classify's declared project.kind
(library), nen release unit-check and nen pr merge --release-unit -- futon, getsuga and mugetsu execute
them, so the minimum was 0.15.

## v0.14.0

Hatsu adopted, FROM v0.14.0 (zheref/nen#242): nen wc swap and nen wc worktrees, the
hatsu:amenotejikara engine.

## v0.13.0

Hatsu adopted, FROM v0.13.0 (zheref/nen#227): the antigravity and claude-code surface rows with
--models, --permissions, --hooks, --rules and --stamp, nen surface mirror check --installed, nen usage
record, shu step durations in the phase ledger, phases[] and usage[] in report data, nen wc catch-up,
nen wc publish, nen commit write, nen pr open and the profile key -- so its minimum was 0.13 then.

## v0.11.0 and v0.12.0

PRIOR ADOPTION, from v0.12.0 (zheref/nen#220): objects[] in nen report data, nen review scopes, nen pr
threads, nen report render --variant and --graph, nen report mermaid; from v0.11.0 (zheref/nen#216) and
still required: the decision matrix (nen/decisions.json), the rich stop (nen stop
--options/--propose-issue, nen.stop.mark/v0.2), nen shu warmup --carry, nen repo classify, nen surface
capabilities and nen phase.
