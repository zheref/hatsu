#!/usr/bin/env bash
# plugin_bump_check.sh — plugin-version bump guard for Hatsu.
#
# THE MECHANISM THIS PROTECTS
# Claude Code keys its plugin cache on `.claude-plugin/plugin.json`'s `version`
# field. Change a plugin-shipped surface without changing that field and the
# change is real in the repository and invisible on every machine that already
# has the plugin installed: the cached copy is never refreshed, so the fix ships
# to nobody. There is no error, no warning, and no way to tell from the PR that
# it happened.
#
# THE INCIDENT RECORD (inherited, kept deliberately)
# This guard is a port of the frozen reference implementation's own
# `scripts/plugin_bump_check.sh`, filed there after a prior incident in which a
# single PR changed four plugin-shipped surfaces — an agent definition, a skill,
# a script, and the registry read at warm-up — without bumping the version. The
# fix never reached an installed plugin until a later PR bumped it retroactively.
# The guard moves to Hatsu because guards live beside the surface they guard, and
# this is now that surface (zheref/hatsu#3; the migration plan, private).
#
# WHAT IT DOES
# A PR whose diff touches a plugin-shipped surface but leaves
# `.claude-plugin/plugin.json`'s `version` unchanged FAILS. There is no opt-out
# for a shipped path (zheref/hatsu#171): a `no plugin bump: <reason>` line in the
# PR body is honoured only where NO path in PLUGIN_SURFACE_GLOBS changed, which is
# exactly where this guard does not apply. When the version is not bumped, over a
# shipped path the line is REFUSED BY NAME, listing the shipped paths; beside a
# bump the line is inert, and the pass line says it was ignored. An installed copy reads
# every one of them and README's rule makes even a wording change a patch bump.
# The record that ruled it: every opt-out over a shipped path the guard ever
# trusted (HA-PR-#163, #173, #233) skipped a bump the policy asked for, and every
# legitimate one (#130, #137, #187) sat over unshipped paths only, where the
# guard already passes. A PR whose version DID
# increase is then read a second time for the CODEX OVERLAY: Codex keys its own
# plugin-cache slot on `.codex-plugin/plugin.json`'s name and version, so an
# overlay lagging the Claude manifest fails BY NAME. The head tree for that read
# is the directory two levels above <head-plugin-json>
# (`<root>/.claude-plugin/plugin.json`); a detached head manifest has nothing to
# read and says so.
#
# IT NO LONGER SCANS THE MIRRORS' STAMPS (zheref/hatsu#530). Through 0.154.1 a
# bump restamped all 252 files under `surfaces/`, and this guard carried
# `surfaces_stamp_scan` to blame the bump rather than a source edit for the
# drift that followed (zheref/hatsu#99). `--stamp` is gone from the generator
# calls, so a bump now rewrites one mirror file — the surface manifest that
# genuinely declares a version — and there is no lag left to explain. The
# mirrors' correctness is `surface-mirror-check`'s byte comparison, as it always
# was; the scan this replaces proved nothing that comparison does not.
# A bumped PR that changes a declared spec path also owes a changed, surviving
# changelog.d/ fragment, following contracts/pr-composition.json. An integration
# PR with its own CHANGELOG.md section uses that contract's directSection line.
#
# SHAPE
# Comparison logic above and in scripts/changelog_fragment_guard.ts; CLI at the bottom. Everything above the
# `BASH_SOURCE` guard runs without git, gh or a network, so it can be sourced
# and exercised directly (see docs/ab/plugin-bump-guard.md for the recorded
# refuse/pass transcripts). The CLI is what
# `.github/workflows/plugin-bump-check.yml` calls, after that workflow has already
# computed the changed-files list, the base `plugin.json` and the PR body from the
# event payload and the API.
#
# Strict mode is gated to the EXECUTED path: sourcing this file to exercise
# the pure functions must not mutate the caller shell's options (an inherited
# `-u`/`-e` in a sourcing harness is a side effect, not a safety).
if [ "${BASH_SOURCE[0]:-}" = "${0}" ]; then
  set -euo pipefail
fi

# --- The plugin-shipped surface ---------------------------------------------
# Derived from what `.claude-plugin/plugin.json` actually declares, plus the
# files an installed copy READS AT RUN TIME. Staleness in either is the same
# failure: the repository is right and the installed plugin is wrong.
#
#   .claude-plugin/*  — the manifests themselves (plugin.json, marketplace.json).
#   .codex-plugin/*   — the Codex-facing plugin manifest overlay (plugin.json).
#                       Codex keys its OWN plugin-cache slot on this file's
#                       `version`, exactly as Claude Code keys its cache on
#                       .claude-plugin/plugin.json's — see version_bumped's
#                       caller below, which fails a bump whose head tree
#                       carries this overlay out of step with it (name not
#                       `hatsu`, or a version that does not equal
#                       .claude-plugin/plugin.json's). A copy that lags, or
#                       whose name is wrong, leaves every Codex install
#                       pinned to the wrong slot with no error anywhere else.
#   claude/*          — everything plugin.json points at: `agents` (kurapika,
#                       gon, hisoka, phinks, uvogin, and — from Hatsu 0.5.0 —
#                       feitan, chrollo, illumi; from Hatsu 0.25.0, netero; from 0.67.0, leorio), `commands` (/kurapika), and
#                       `skills` (forty-nine skill directories, `ten` among
#                       them — 35 until Hatsu 0.6.0 added susanoo, kagutsuchi
#                       and mugetsu, 38 until 0.24.0 added byakugan, 39 until
#                       0.27.0 added third-hand, 45 until 0.60.0 added limbo,
#                       46 until 0.66.0 added bakuryuha, 47 until 0.68.0 added
#                       jusshin, 48 until 0.73.0 added rikugan), plus
#                       `templates/` where a skill renders from one.
#   nen/*             — the D10 dependency contract, `nen/contract.json`. Read
#                       at run time through `$CLAUDE_PLUGIN_ROOT/nen/contract.json`
#                       by the warm-up skill and by the agent definitions, and it
#                       is the single source of truth for the pinned nen ref. A
#                       stale copy pins an installed plugin to the wrong nen
#                       build. (It was `nen.contract.json` at the root until
#                       Hatsu 0.3.0; the directory is nen's own location for a
#                       repository's contract and taxonomy, so the glob covers
#                       any taxonomy file that ever lands beside it.)
#   contracts/*       — `reference.gates.json`, passed as `nen pr ready
#                       --gates "$CLAUDE_PLUGIN_ROOT/contracts/…"` by pr-state,
#                       drive, backlog-state, futon and tensho. Stale reviewer
#                       identities produce a wrong readiness verdict, silently.
#                       Likewise `pr-composition.json` and
#                       `pr-body.requirements.json` (zheref/hatsu#171), the
#                       inputs shibari and tensho hand nen's body-check, gate
#                       derive and fragment-required on every PR: a stale copy
#                       checks a body, or derives a gate, by the old rule.
#   docs/ROSTER.md    — cited by `claude/agents/kurapika.md` and
#                       `claude/commands/kurapika.md` as *the authority* on who
#                       exists and what standing they have. An installed plugin
#                       reading a stale roster can act as an agent whose row was
#                       changed, or miss one that was added.
#   docs/delegation-grammar-DRAFT.md
#                     — SAME CRITERION AS ROSTER, and it was wrong to exclude it
#                       for being "a draft": `claude/agents/gon.md` § mandates
#                       "Read `docs/delegation-grammar-DRAFT.md` before your
#                       first act of any run", and `claude/agents/kurapika.md`
#                       cites it for the unratified-grant rule. An installed
#                       copy reads it AT RUN TIME. Being a draft is a statement
#                       about its authority, not about whether it ships — a
#                       stale draft is exactly as invisible as a stale roster.
#   docs/WORKFLOW.md  — the two-file configuration model and workflow authority
#                       read by phase skills. A stale installed copy can apply
#                       an obsolete workflow rule.
#   docs/DISCOVERY.md — the shared discovery and filing protocol linked by the
#                       filing, review, and orchestration surfaces. A stale copy
#                       can repeat an unreconciled external write.
#   docs/LAUNCH-MIGRATION.md
#                     — the launch/extraction transition and current release
#                       boundary linked by launch skills. A stale copy can
#                       suggest an unsupported migration or release state.
#   docs/AGENT-ATTRIBUTION.md
#                     — the PR-body participant ledger canon linked by commit
#                       and PR skills. A stale copy can misstate who acted.
#   hooks/*           — the harness hooks, discovered by Claude Code at the
#                       plugin's default `hooks/hooks.json` and executed on
#                       EVERY session: a Stop bell and a PreToolUse refusal to
#                       commit on the trunk (Hatsu 0.4.0). The glob predated
#                       them by a version, deliberately — a guard that had to be
#                       remembered on the day the first hook landed is a guard
#                       that is not there.
#   templates/*       — the report templates a skill renders from through
#                       `$CLAUDE_PLUGIN_ROOT/templates/<name>.html`
#                       (`nen/workflow.json` → `reports.template`). SAME
#                       CRITERION AS docs/ROSTER.md: an installed copy reads it
#                       at run time, so a stale template renders a stale report
#                       on every machine that already has the plugin.
#   surfaces/*        — the GENERATED Codex and Grok Build mirrors (Hatsu 0.7.0).
#                       SAME CRITERION AS templates/ AND docs/ROSTER.md, and it
#                       is the run-time read that puts them here rather than
#                       their being generated: on Codex and Grok Build there is no
#                       plugin loader, so `ten` § 5 reads
#                       `$CLAUDE_PLUGIN_ROOT/surfaces/<surface>/` and links (or
#                       copies) it into the repository the session is standing
#                       in. An installed copy whose mirrors are stale therefore
#                       serves stale skills to two of the three surfaces —
#                       invisibly, because the SOURCE under claude/skills/ is
#                       right and only the mirror is wrong, which is the harder
#                       version of the failure this guard exists for. And
#                       BECAUSE they are generated, they change on exactly the
#                       PRs that change claude/**, which the glob above already
#                       covers: this row is what makes a regeneration-only
#                       commit (a mirror re-run with no source edit) bump the
#                       version too.
#   scripts/nen_global.sh
#                     — the host nen linker (ten § 2 (the host default), the maintainer's
#                       ruling of 2026-09-30). hooks/session-start.sh runs it
#                       first on every session from the installed copy; a stale
#                       copy would bind the wrong nen, or none, on every machine.
#                       Its fixture beside it is test-only and is not covered.
#   scripts/surface_bootstrap.sh
#                     — the one non-skill first-run installer for Codex and
#                       Grok Build. It is invoked from an installed checkout before
#                       ten can be discovered, then by that warm-up for
#                       each complete surface refresh. A stale installed copy
#                       recreates the first-run failure this guard exists to
#                       prevent, so this one runtime script is covered; the
#                       fixture check beside it is test-only and is not.
#   scripts/surface_marker.sh
#                     — the one reader of a placed copy's generated marker
#                       (zheref/hatsu#531), sourced by the session-start hook,
#                       scripts/surface_bootstrap.sh and scripts/permissions_pack.sh
#                       on every installed copy; a stale copy judges ownership and
#                       adoption by the old rule.
#   scripts/branch_authorship_check.sh
#                     — the authorship gate (zheref/hatsu#170), run from
#                       `$hatsu_root/scripts/` at hanten § 4's return and before
#                       every post-review push (aka § 7, murasaki § 6); a stale copy
#                       pushes a foreign commit a fixed one stops.
#   scripts/hatsu_plugin_update.sh
#                     — the plugin-source updater (Hatsu 0.31.0). Warm-up § 4b
#                       runs it with --auto from `$hatsu_root/scripts/` on every
#                       session; a stale copy would skip the refresh or apply the
#                       wrong channel, so this runtime script is covered; the
#                       fixture check beside it is test-only and is not.
#   docs/PROCESS.md   — the shared phase conventions every skill points at
#                       by section (Hatsu 0.45.0). Binding exactly as if written
#                       in each skill, read from the plugin root at run time:
#                       same criterion as docs/WORKFLOW.md.
#   scripts/report_time.sh
#                     — the report clock (Hatsu 0.45.0). Every report page
#                       runs it from `$hatsu_root/scripts/` to fill
#                       generatedAtLocal; a stale copy says the wrong time.
#   scripts/pr_body_evidence_check.sh
#                     — the UZF-26 evidence-table check (Hatsu 0.45.0),
#                       run from `$hatsu_root/scripts/` before every PR body
#                       write; a stale copy passes a body a fixed one refuses.
#   scripts/pr_development_link_check.sh
#                     — shibari § 4's Development-link guard (zheref/hatsu#203),
#                       run from `$hatsu_root/scripts/` before every PR body write
#                       and after every open and body edit, and quoted by en and
#                       sharingan; a stale copy passes a PR whose closing issues
#                       are unlinked, or a body a fixed one refuses.
#   scripts/gh_token_env.sh, scripts/nen_reach_probe.sh
#                     — the GH_TOKEN wrapper and ten § 2c's login-shell probe
#                       (zheref/hatsu#218), run by skill blocks from
#                       `$hatsu_root/scripts/`.
#   scripts/pr_body_delivery_check.sh, scripts/pr_delivery.ts
#                     — shibari § 3–4's Delivery block: the guard and the engine it
#                       runs from beside itself, with templates/pr-delivery.md,
#                       run from `$hatsu_root/scripts/` before every PR body write
#                       and after every open and edit; a stale copy refuses every
#                       consumer's body (it read the template from the target).
#   scripts/pr_body_sections_check.sh
#                     — shibari § 4's section guard, run from
#                       `$hatsu_root/scripts/` before every PR body write; a stale
#                       copy accepts a body whose required sections have drifted.
#   scripts/pr_sections_resolve.sh, scripts/pr_sections.ts
#                     — the shared PR-SECTIONS procedure reached by tensho runs
#                       the resolver from the installed root; both it and the
#                       body-section guard execute the adjacent TypeScript engine.
#                       A stale copy resolves or checks the wrong body contract.
#   scripts/gh_api_read.mts
#                     — the fixed-query GitHub reader used from the installed root
#                       by build, sharingan, spiritual-message, cleanup and file; a
#                       stale copy can read the wrong remote fact or admit a query
#                       the current helper refuses.
#   scripts/plugin_bump_api_retry.mts
#                     — the trusted plugin-bump workflow's fixed-endpoint GitHub
#                       reader. A stale copy loses its bounded retry and can turn a
#                       body-only edit red on a transient API response.
#   scripts/config_values.sh
#                     — ten and the configuration-owning skills run it from
#                       `$hatsu_root/scripts/` to diagnose, require, read and write
#                       declared values. It executes scripts/config_values.ts,
#                       which in turn executes scripts/config_values_legacy.sh;
#                       a stale copy anywhere in that chain applies obsolete
#                       catalogue rules.
#   scripts/futon_effort_record.mts
#                     — en verifies Futon's issue/PR/head ownership record through
#                       this installed-root helper before readiness; a stale copy
#                       can accept a mismatched or stale effort.
#   scripts/product_term_check.sh, scripts/private_name_named.txt
#                     — kido runs the product-term guard from the installed
#                       root, whose shim executes product_term_check.mts; file reads
#                       the named public-repository list into its redaction ignore
#                       file. Stale copies enforce stale code or data.
#   scripts/provider_tag_commit.mts
#                     — kuchiyose resolves and peels a provider tag through this
#                       installed-root reader; a stale copy can compare a tag object
#                       instead of the commit it names.
#   scripts/port_rule_reserve.sh
#                     — kido reserves and re-checks ruling ids through this
#                       installed-root helper; a stale copy can admit a duplicate.
#   scripts/idle_permissions_check.mts
#                     — the idle batch's permission list (zheref/hatsu#453), run from
#                       `$hatsu_root/scripts/` before an idle run's first claim with
#                       contracts/idle-permissions.json beside it.
#   scripts/ledger_findings_prepare.mts
#                     — mukai step 8a's findings copy for the public ledger slice:
#                       the security hold and the relativised paths (HA-PR-#463).
#   scripts/amaterasu_preview.mts
#                     — executes explicit maintainer local previews directly in
#                       a selected worktree with 0 core swaps and real resource
#                       conflict detection (zheref/hatsu#617).
#   scripts/en_push_guard.mts
#                     — en § 3 pre-push live PR-state guard and carrying-PR
#                       ledger target helper (zheref/hatsu#611).
#   scripts/cleanup_plan_guard.mts
#                     — cleanup §§ 4–6 open-PR base precedence, remote-head
#                       open-base evidence, pass-2 pre-delete re-read, and
#                       merged-ahead commit evidence (zheref/hatsu#616, #611).
#   .mcp.json         — forward-proofing, same reasoning: an MCP server
#                       declaration is read by the installed plugin at start-up.
#   docs/SURFACES.md  — the authority on how personas and skills reach Codex,
#                       Grok Build and Antigravity, read by ten § 5 (the one skill
#                       that places them) from the plugin root at run time
#                       (Hatsu 0.51.0, zheref/hatsu#74). Same criterion as
#                       docs/ROSTER.md. From 0.93.1 it is a redirect stub, and
#   docs/BANKAI-IDE-CANON.md
#                     — the stack-to-IDE mapping jajanken, godspeed and mangekyo
#                       read from the plugin root at run time.
#   docs/using/README.md, docs/using/mirrors.md
#                     — where its § 1 and § 2 content now lives: the four
#                       surfaces compared (the permissions row ten § 5 and
#                       mukai § 1 cite), what the warm-up places, the one
#                       regeneration loop (the surface-mirror-guard fixture
#                       reads its root arms) and the check. The skills reach
#                       them through the stub, so the same criterion holds.
#   docs/PUBLIC-REDACTION.md
#                     — cited from the redaction notice docs/ROSTER.md,
#                       docs/STANDALONE-ENTRY.md and claude/skills/README.md
#                       carry, all of which ship (zheref/hatsu#74).
#   scripts/hatsu_root.sh
#                     — the plugin-root resolver every skill's § 0 runs from the
#                       installed root (Hatsu 0.50.0, zheref/hatsu#105); a stale
#                       copy resolves the wrong root, or none.
#   scripts/surface_mirror_check.sh
#                     — ten § 5 runs it from `$hatsu_root/scripts/` on every
#                       mirrored-surface warm-up (Hatsu 0.50.0, #106); the same
#                       script is CI's drift guard, which is the trusted copy.
#   scripts/permissions_pack.sh
#                     — ten § 5 places the permission pack through it on every
#                       surface, Claude Code included; a stale copy places a
#                       stale allowlist.
#   scripts/dist_tag.sh
#                     — kagutsuchi's distribution-tag block, run from
#                       `$hatsu_root/scripts/` on an upload; a stale copy cuts
#                       the wrong ref or refuses the right one.
#   scripts/send_freshness_check.sh
#                     — kagutsuchi § 3a's freshness gate, run from
#                       `$hatsu_root/scripts/` before every `--run`; a stale
#                       copy sends an archive the gate should refuse. Section
#                       3b's clean worktree is now the pinned `nen wc worktree`
#                       verb, not a plugin runtime script.
#                       From v0.66.0 this matters twice over: Codex installs
#                       Hatsu by COPYING the checkout into a slot keyed on this
#                       version, so an unbumped script change never reaches it.
#   scripts/cleanup_path_admit.sh, scripts/cleanup_path_admit.ts
#                     — cleanup § 4 admits every worktree path through the shim
#                       (which execs the .ts beside it) from `$hatsu_root/scripts/`
#                       (zheref/hatsu#333); a stale copy of either would admit a
#                       path the canon refuses, or report facts § 5 no longer reads.
#   scripts/hatsu_surface_link.sh
#                     — bakuryuha § 3 makes each surface's first-party install
#                       through it (v0.66.0), run from the checkout it serves;
#                       covered anyway so that the version bakuryuha reports back
#                       names a change to how it links, registers or hands over.
#   scripts/surface_link_check.sh
#   scripts/private_name_check.sh
#                     — hatsu:file § 5 runs it from `$hatsu_root/scripts/` before
#                       every body, title or comment it writes to a public
#                       repository (zheref/hatsu#149); a stale copy would let a
#                       private repository's name through. Its fixture beside it
#                       is test-only and is not covered.
#   scripts/bell_notify.sh
#                     — ten § 5 runs it from `$hatsu_root/scripts/` on Claude Code to judge
#                       whether the served copy is the source (zheref/hatsu#122), and
#                       surface_mirror_check.sh --installed calls it; a stale copy would
#                       misjudge the cache. Its fixture beside it is test-only.
#   scripts/prose_size_check.sh, scripts/prose_desc.awk, scripts/prose_headroom_warn.ts
#                     — hanten § 2 runs the link guard and § 6 the prose guard
#                       from `$hatsu_root/scripts/` in every review, consumers'
#                       included; a stale copy judges a review by old rules. The
#                       guard executes the TypeScript helper beside it for the
#                       headroom warning under --headroom.
#
#   scripts/hanten_findings_check.mts, scripts/clause_id_guard.mts
#                     — hanten section 6 runs the findings checker from the installed
#                       root; it imports the clause guard's live ROSTER status parser
#                       (zheref/hatsu#466). Their fixtures are test-only.
#
#   scripts/direct_matrix_doc.sh, scripts/direct_matrix_doc.mts
#                     — the stable Direct matrix CLI forwards to the typed renderer
#                       (HA341 compatibility preparer); keep both shipped halves current.
#
# Deliberately NOT covered — nothing installed reads them at run time:
#   README.md, docs/ab/** (the evidence records; read by humans on GitHub, never
#   by an installed copy), and every other scripts/** entry — the fixtures
#   (*_fixture_check.sh, *_fixture.sh, *_red.sh), this guard,
#   workflow_runner_policy_check.rb, pr_composition_check.sh (the
#   pr-composition-guard lane's drift check, zheref/hatsu#171) and
#   report_markdown_check.sh (the report-markdown-guard lane's render check,
#   zheref/hatsu#215; the templates and examples it reads are templates/*) and
#   surface_mirror_regenerate.sh (run only in the Hatsu checkout being authored,
#   zheref/hatsu#218) are CI- or maintainer-only; every runtime script an installed copy executes is an
#   explicit row above (the criterion is "an installed copy reads it", checked
#   script by script),
#   .github/**.
#
# Bash `[[ == glob ]]` matches `*` across `/` — it is pattern matching, not
# filename globbing — so `claude/*` and `.claude-plugin/*` cover any depth.
PLUGIN_SURFACE_GLOBS=(
  '.claude-plugin/*'
  '.codex-plugin/*'
  'claude/*'
  'nen/*'
  'contracts/*'
  'docs/ROSTER.md'
  'docs/personas/**'
  'docs/delegation-grammar-DRAFT.md'
  'docs/WORKFLOW.md'
  'docs/DISCOVERY.md'
  'docs/LAUNCH-MIGRATION.md'
  'docs/AGENT-ATTRIBUTION.md'
  'docs/STANDALONE-ENTRY.md'
  'docs/GATE-CONFIGURATION.md'
  'docs/PROCESS.md'
  'docs/SURFACES.md'
  'docs/BANKAI-IDE-CANON.md'
  'docs/using/README.md'
  'docs/using/mirrors.md'
  'docs/PUBLIC-REDACTION.md'
  'hooks/*'
  'templates/*'
  'surfaces/*'
  'scripts/surface_bootstrap.sh'
  'scripts/surface_marker.sh'
  'scripts/nen_global.sh'
  'scripts/branch_authorship_check.sh'
  'scripts/hatsu_plugin_update.sh'
  'scripts/hatsu_root.sh'
  'scripts/surface_mirror_check.sh'
  'scripts/permissions_pack.sh'
  'scripts/dist_tag.sh'
  'scripts/send_freshness_check.sh'
  'scripts/cleanup_path_admit.sh'
  'scripts/cleanup_path_admit.ts'
  'scripts/hatsu_surface_link.sh'
  'scripts/surface_link_check.sh'
  'scripts/prose_size_check.sh'
  'scripts/prose_desc.awk'
  'scripts/prose_headroom_warn.ts'
  'scripts/canon_contracts_check.sh'
  'scripts/publish_gate.sh'
  'scripts/private_name_check.sh'
  'scripts/bell_notify.sh'
  'scripts/tenkai_adopt.sh'
  'scripts/tenkai_adopt.ts'
  'scripts/tenkai_adopt_legacy.sh'
  'scripts/tenkai_fixes.ts'
  'scripts/tenkai_trailer_guard.mts'
  'scripts/consumer_trailer_ci.mts'
  'scripts/pr_sections_history.ts'
  'scripts/config_values_refresh.ts'
  'scripts/release-publish.sh'
  'scripts/report_time.sh'
  'scripts/pr_body_evidence_check.sh'
  'scripts/pr_development_link_check.sh'
  'scripts/gh_token_env.sh'
  'scripts/nen_reach_probe.sh'
  'scripts/pr_body_delivery_check.sh'
  'scripts/pr_delivery.ts'
  'scripts/pr_body_sections_check.sh'
  'scripts/pr_sections_resolve.sh'
  'scripts/pr_sections.ts'
  'scripts/gh_api_read.mts'
  'scripts/plugin_bump_api_retry.mts'
  'scripts/config_values.sh'
  'scripts/config_values.ts'
  'scripts/config_values_legacy.sh'
  'scripts/futon_effort_record.mts'
  'scripts/product_term_check.sh'
  'scripts/product_term_check.mts'
  'scripts/private_name_named.txt'
  'scripts/provider_tag_commit.mts'
  'scripts/port_rule_reserve.sh'
  'scripts/dependency_audit_resolve.mts'
  'scripts/shell_coverage.mts'
  'scripts/hanten_findings_check.mts'
  'scripts/clause_id_guard.mts'
  'scripts/direct_matrix_doc.sh'
  'scripts/direct_matrix_doc.mts'
  'scripts/idle_permissions_check.mts'
  'scripts/ledger_findings_prepare.mts'
  'scripts/amaterasu_preview.mts'
  'scripts/en_push_guard.mts'
  'scripts/cleanup_plan_guard.mts'
  '.mcp.json'
)

# --- head_token VALUE ---------------------------------------------------------
# THE PR HEAD IS DATA under `pull_request` (Feitan, HA-PR-#121, re-filed on
# zheref/hatsu#530). Anything this guard prints that came out of the head tree -- a manifest's
# `name` or `version`, a changed path -- reaches the trusted job's log, where a CR can forge a
# `::error` workflow command and an ESC can conceal text from the maintainer reading the required
# check. The retired `surfaces_stamp_scan` carried this rule for the whole file; it left with the
# scan, and the three remaining head reads had never had it. So it lives here, once, and they all
# pass through it.
#
# A value of only `[0-9A-Za-z.+/_-]` and at most 128 characters is printed as itself; anything else
# -- empty, over length, or carrying any other byte, control characters included -- becomes the
# fixed word `<malformed>`. A malformed value still fails the check it is part of; it simply cannot
# say anything in the log. `/` and `_` are admitted because a changed PATH goes through here too.
head_token() {
  case "$1" in
    "") printf '<malformed>'; return ;;
    *[!0-9A-Za-z.+/_-]*) printf '<malformed>'; return ;;
  esac
  [ "${#1}" -le 128 ] || { printf '<malformed>'; return; }
  printf '%s' "$1"
}

# --- codex_overlay_check ROOT CLAUDE_VERSION ---------------------------------
# .codex-plugin/plugin.json is the Codex-facing plugin manifest overlay
# (see PLUGIN_SURFACE_GLOBS's own comment on it). Codex keys its OWN
# plugin-cache slot on this file's name and version, exactly as Claude Code
# keys its cache on .claude-plugin/plugin.json's `version`. A missing overlay
# is not a defect — not every checkout carries one; a present one whose name
# is not `hatsu`, or whose version does not equal .claude-plugin/plugin.json's,
# leaves every Codex install pinned to the wrong slot with no error anywhere
# else. A path that EXISTS (or is a symlink at all, dangling or not) but is
# NOT A REGULAR FILE — a directory sitting where the manifest should be, or a
# dangling/broken symlink — is the same failure, never "absent": Codex cannot
# read a plugin-cache manifest out of either one, and reading it as "no
# overlay" would silently let a broken overlay through (Nobunaga; Phinks's
# note on the same finding). Echoes ONE line naming the problem and its
# consequence, and returns 0 when it found one; returns 1 (nothing echoed)
# when the overlay is genuinely absent — no path and no symlink sitting there
# at all — or fully consistent.
codex_overlay_check() {
  local root="$1" claude_version="$2" overlay name version
  overlay="$root/.codex-plugin/plugin.json"
  if [ ! -e "$overlay" ] && [ ! -L "$overlay" ]; then
    return 1
  fi
  if [ ! -f "$overlay" ]; then
    printf '.codex-plugin/plugin.json exists but is not a regular file (a directory, or a dangling symlink) -- Codex cannot read its own plugin-cache manifest from it\n'
    return 0
  fi
  name="$(plugin_name "$overlay")"
  version="$(plugin_version "$overlay")"
  if [ "$name" != "hatsu" ]; then
    printf '.codex-plugin/plugin.json name is %s, must be hatsu (Codex keys its own plugin-cache slot on this manifest'"'"'s name and version)\n' "$(head_token "${name:-<none>}")"
    return 0
  fi
  if [ "$version" != "$claude_version" ]; then
    printf '.codex-plugin/plugin.json version is %s, .claude-plugin/plugin.json version is %s -- they must match (Codex keys its own plugin-cache slot on this manifest'"'"'s version, so a lagging overlay leaves every Codex install on the old slot)\n' "$(head_token "${version:-<none>}")" "$(head_token "$claude_version")"
    return 0
  fi
  return 1
}

# --- path_is_plugin_surface PATH --------------------------------------------
# Returns 0 (true) if PATH is a plugin-shipped surface this guard covers.
path_is_plugin_surface() {
  local path="$1" glob
  for glob in "${PLUGIN_SURFACE_GLOBS[@]}"; do
    # shellcheck disable=SC2053
    if [[ "$path" == $glob ]]; then
      return 0
    fi
  done
  return 1
}

# --- any_path_is_plugin_surface CHANGED_FILES_FILE --------------------------
# CHANGED_FILES_FILE: one changed path per line. Returns 0 if ANY line is a
# plugin-shipped surface path, 1 otherwise.
any_path_is_plugin_surface() {
  local file="$1" path
  [ -f "$file" ] || return 1
  # `|| [ -n "$path" ]`: a changed-files list whose LAST line carries no
  # trailing newline still has that line handed to `read`, which sets $path
  # from it before returning failure at EOF -- the bare `while read` form
  # never enters the loop body for that final read, so an unterminated last
  # line was silently dropped from the scan (QA-16).
  while IFS= read -r path || [ -n "$path" ]; do
    [ -z "$path" ] && continue
    path_is_plugin_surface "$path" && return 0
  done < "$file"
  return 1
}

# --- plugin_surface_paths CHANGED_FILES_FILE ---------------------------------
# Echoes every line of CHANGED_FILES_FILE that is a plugin-shipped surface path,
# one per line, in the file's order — the list the opt-out refusal names. Same
# unterminated-last-line handling as any_path_is_plugin_surface.
plugin_surface_paths() {
  local file="$1" path
  [ -f "$file" ] || return 0
  while IFS= read -r path || [ -n "$path" ]; do
    [ -z "$path" ] && continue
    if path_is_plugin_surface "$path"; then printf '%s\n' "$path"; fi
  done < "$file"
}

# --- plugin_version FILE -----------------------------------------------------
# Echoes plugin.json's top-level `version` field (empty if the file is absent,
# unreadable, or has none).
plugin_version() {
  local file="$1"
  [ -f "$file" ] || { echo ""; return; }
  jq -r '.version // empty' "$file" 2>/dev/null || echo ""
}

# --- plugin_name FILE ---------------------------------------------------------
# Echoes plugin.json's top-level `name` field (empty if the file is absent,
# unreadable, or has none). Same jq contract as plugin_version, a different
# field: this guard's own parsing helper, reused rather than duplicated.
plugin_name() {
  local file="$1"
  [ -f "$file" ] || { echo ""; return; }
  jq -r '.name // empty' "$file" 2>/dev/null || echo ""
}

# --- semver_parts VERSION ----------------------------------------------------
# Echoes "MAJOR MINOR PATCH PRERELEASE" (space-separated; PRERELEASE may be
# empty) for a version that matches the FULL SemVer 2.0.0 grammar, or nothing
# at all for anything else. Accepted shape:
#
#   MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]
#
# where MAJOR/MINOR/PATCH are each `0` or `[1-9][0-9]*` (no leading zeros),
# PRERELEASE is one or more dot-separated identifiers of `[0-9A-Za-z-]+`
# (a purely-numeric identifier carries no leading zero unless it IS `0`; an
# alphanumeric one may), and BUILD is one or more dot-separated identifiers
# of `[0-9A-Za-z-]+` with no leading-zero rule (build metadata is never
# numerically compared). Anything else — an empty prerelease (`1.2.3-`), an
# empty build (`1.2.3+`), an empty dot-segment (`1.2.3-a..b`), a leading zero
# anywhere it is not allowed — is rejected. This guard's job is to compare two
# versions it trusts are MEANT to be semver, not to accept arbitrary
# plugin.json content as one, but "meant to be semver" now means the actual
# grammar rather than a narrower approximation of it. Build metadata is parsed
# so a well-formed `+build` version is not refused as malformed, but — per
# SemVer 2.0.0 clause 10 — it is still ignored for ordering: only the
# PRERELEASE field is returned alongside MAJOR/MINOR/PATCH, and
# version_greater below compares numeric triples only.
semver_parts() {
  local version="$1"
  local main_re='^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(-([0-9A-Za-z.-]+))?(\+([0-9A-Za-z.-]+))?$'
  [[ "$version" =~ $main_re ]] || return 1
  local major="${BASH_REMATCH[1]}" minor="${BASH_REMATCH[2]}" patch="${BASH_REMATCH[3]}"
  local prerelease_tag="${BASH_REMATCH[4]}" prerelease="${BASH_REMATCH[5]}"
  local build_tag="${BASH_REMATCH[6]}" build="${BASH_REMATCH[7]}"

  local ident
  if [ -n "$prerelease_tag" ]; then
    [ -n "$prerelease" ] || return 1
    local IFS='.'
    for ident in $prerelease; do
      [ -n "$ident" ] || return 1
      case "$ident" in
        *[!0-9A-Za-z-]*) return 1 ;;
      esac
      case "$ident" in
        *[!0-9]*) ;;        # not purely numeric (has a letter/hyphen): no rule
        0) ;;               # numeric "0" alone: fine
        0*) return 1 ;;     # purely numeric with a leading zero: reject
        *) ;;
      esac
    done
  fi
  if [ -n "$build_tag" ]; then
    [ -n "$build" ] || return 1
    local IFS='.'
    for ident in $build; do
      [ -n "$ident" ] || return 1
      case "$ident" in
        *[!0-9A-Za-z-]*) return 1 ;;
      esac
    done
  fi

  printf '%s %s %s %s\n' "$major" "$minor" "$patch" "$prerelease"
}

# --- version_greater BASE HEAD -----------------------------------------------
# Returns 0 if HEAD is a strict semver INCREASE over BASE: MAJOR, then MINOR,
# then PATCH, compared numerically in that order, with a lower or equal triple
# failing regardless of any pre-release suffix. A malformed HEAD or BASE is
# never "greater" — it fails closed, which is what version_bumped's caller
# turns into the named refusal rather than a silent pass.
#
# WHY NOT `!=`. The guard this replaces accepted ANY change, including a
# DOWNGRADE — v0.40.0 was never tagged because a later PR's plugin.json still
# read a version two releases behind, `!=` was satisfied, and the guard passed
# a PR that made the manifest wrong in the other direction. An increase is the
# only change that keeps Claude Code's plugin-cache key ahead of what shipped.
version_greater() {
  local base="$1" head="$2" base_parts head_parts
  base_parts="$(semver_parts "$base")" || return 1
  head_parts="$(semver_parts "$head")" || return 1
  local bmaj bmin bpat hmaj hmin hpat n
  IFS=' ' read -r bmaj bmin bpat _ <<< "$base_parts"
  IFS=' ' read -r hmaj hmin hpat _ <<< "$head_parts"
  # A component longer than 18 digits is outside bash's signed 64-bit integer
  # range: `[ "$x" -gt "$y" ]` on one would not compare, it would print
  # `[: integer expression expected` to stderr and this guard's -e would take
  # that as a crash rather than a refusal. semver has never needed a
  # major/minor/patch this large, so a value that large fails closed instead.
  for n in "$bmaj" "$bmin" "$bpat" "$hmaj" "$hmin" "$hpat"; do
    [ "${#n}" -le 18 ] || return 1
  done
  [ "$hmaj" -gt "$bmaj" ] && return 0
  [ "$hmaj" -lt "$bmaj" ] && return 1
  [ "$hmin" -gt "$bmin" ] && return 0
  [ "$hmin" -lt "$bmin" ] && return 1
  [ "$hpat" -gt "$bpat" ] && return 0
  return 1
}

# --- version_bumped BASE_PLUGIN_JSON HEAD_PLUGIN_JSON ------------------------
# Returns 0 if HEAD's `version` field is a STRICT SEMVER INCREASE over BASE's —
# not merely different. A HEAD that is malformed, equal to, or lower than BASE
# fails; the CLI below reports which and why.
#
# THE ONLY LEGITIMATE "NO PRIOR VERSION" IS THE REPOSITORY'S FIRST COMMIT, AND
# IT IS MARKED, NEVER GUESSED. `.github/workflows/plugin-bump-check.yml` writes
# a `<base>.absent` sentinel file ONLY when the API told it the manifest
# genuinely does not exist at BASE_SHA (a 404) — never on an auth failure, a
# rate limit, or a network blip, all of which also leave the base manifest
# unreadable but are not evidence of anything about the head version. Before
# that sentinel existed, ANY unreadable base — including the workflow's own
# `... || echo '{}' > base_plugin.json` fallback on ANY API failure — read as
# "first commit" and returned bumped: a fail-open on the exact input this
# guard cannot re-derive (QA-15/QA-16, the hostile fixture's base-manifest
# corpus). Now an empty, absent, malformed, or unreadable base with NO
# sentinel fails CLOSED, the same as a base that parses but carries no
# `version` field.
version_bumped() {
  local base="$1" head="$2" base_version head_version
  head_version="$(plugin_version "$head")"
  [ -n "$head_version" ] || return 1
  # The sentinel is checked BEFORE the existence test: the workflow leaves an
  # empty base file beside it on a genuine 404, and an empty file is not a
  # readable manifest (Copilot on #94).
  [ -f "${base}.absent" ] && return 0
  [ -e "$base" ] || return 1
  base_version="$(plugin_version "$base")"
  [ -n "$base_version" ] || return 1
  version_greater "$base_version" "$head_version"
}

# --- pr_body_has_opt_out PR_BODY_FILE ----------------------------------------
# Returns 0 if PR_BODY_FILE DECLARES the `no plugin bump: <reason>` opt-out. From
# zheref/hatsu#171 a declaration never skips the version check: the CLI below
# reads it only to name it — accepted where no shipped path changed, refused by
# name where one did. Two things make a declaration, and both are required:
#
#   1. A REASON. A bare `no plugin bump:` with nothing after it is not an
#      opt-out — the reason is the point.
#   2. THE LINE STARTS WITH IT. The opt-out is a statement the PR body makes,
#      not a phrase it contains. The unanchored pattern this replaces matched
#      PROSE that merely mentioned the phrase, so a body writing
#      "claims no `no plugin bump:` opt-out" — or a review comment quoting the
#      refusal message, which itself ends with the sentence
#      "state `no plugin bump: <reason>` in the PR body" — SATISFIED the guard
#      and skipped the version check. A guard defeated by describing it is not
#      a guard. (Recorded with the refuse/pass transcripts in
#      docs/ab/plugin-bump-guard.md § 8.)
#
# The prefix a real declaration may carry is bookkeeping only: leading
# whitespace, blockquote `>` markers and `-` list bullets, in any order. Nothing
# else — a backtick, a `*` bullet inside a sentence, or any other character
# before the phrase means it is being talked about rather than declared.
#
# The two markers are NOT spelled the same way, and the asymmetry is the point:
#
#   `>`  needs no following whitespace. `>no plugin bump: …` is a valid
#        blockquote, and `>` is not a character that starts an English word.
#   `-`  REQUIRES whitespace after it, because a list bullet has some and a
#        hyphen does not. Accepting a bare `-` re-opened the same hole one
#        character narrower: `-no plugin bump: …` (a hyphenated phrase),
#        `--no plugin bump: …` (a CLI flag) and `-> no plugin bump: …` (an
#        arrow) all matched, and none of them declares anything. Found by
#        Copilot on zheref/hatsu#34; transcripts in
#        docs/ab/plugin-bump-guard.md § 8.
# An invisible declaration is not a declaration. Two ways markdown hides
# text from the rendered PR while still handing it to this grep verbatim:
#   - an HTML comment (`<!-- no plugin bump: … -->`), which can span multiple
#     lines and is never shown by GitHub's renderer;
#   - a fenced code block (``` … ``` or ~~~ … ~~~), where the phrase is being
#     QUOTED as an example (this file's own refusal message ends with the
#     phrase) rather than stated as a declaration. Fences are read the way
#     CommonMark reads them: the opener is a run of three or more backticks or
#     tildes, and only a run of the SAME character at least as long closes it,
#     so a ``` line inside a ```` block is content, not a close.
# Both are stripped, in one pass with awk (no python), before the grep below
# ever sees the text.
strip_invisible_markdown() {
  awk '
    BEGIN { in_comment = 0; in_fence = 0; fence_char = ""; fence_len = 0 }
    {
      line = $0
      if (in_comment) {
        if (index(line, "-->") > 0) { sub(/^.*-->/, "", line); in_comment = 0 } else { next }
      }
      while (!in_comment && index(line, "<!--") > 0) {
        pre = substr(line, 1, index(line, "<!--") - 1)
        rest = substr(line, index(line, "<!--") + 4)
        if (index(rest, "-->") > 0) {
          line = pre substr(rest, index(rest, "-->") + 3)
        } else {
          line = pre
          in_comment = 1
        }
      }
      if (in_fence) {
        if (match(line, "^[[:space:]]*" (fence_char == "`" ? "`+" : "~+"))) {
          run = substr(line, RSTART, RLENGTH); sub(/^[[:space:]]*/, "", run)
          # A closing fence carries nothing but whitespace after its run (CommonMark);
          # a line with an info string is still inside the block, never its end.
          if (length(run) >= fence_len && substr(line, RSTART + RLENGTH) ~ /^[[:space:]]*$/) { in_fence = 0; fence_char = ""; fence_len = 0 }
        }
        next
      }
      if (match(line, /^[[:space:]]*(```+|~~~+)/)) {
        run = substr(line, RSTART, RLENGTH); sub(/^[[:space:]]*/, "", run)
        fence_char = substr(run, 1, 1); fence_len = length(run); in_fence = 1
        next
      }
      print line
    }
  '
}

pr_body_has_opt_out() {
  local file="$1"
  [ -f "$file" ] || return 1
  strip_invisible_markdown < "$file" \
    | grep -qiE '^[[:space:]]*(>[[:space:]]*|-[[:space:]]+)*no plugin bump:[[:space:]]*[^[:space:]]'
}

# --- versions_equal FIRST SECOND -----------------------------------------------
# Returns 0 if FIRST and SECOND parse as valid semver (SemVer 2.0.0) and match
# on (MAJOR, MINOR, PATCH, PRERELEASE). Ignoring build metadata follows SemVer
# 2.0.0 clause 10. Malformed versions never match.
versions_equal() {
  local first_parts second_parts
  first_parts="$(semver_parts "$1")" || return 1
  second_parts="$(semver_parts "$2")" || return 1
  local amaj amin apat apre bmaj bmin bpat bpre
  IFS=' ' read -r amaj amin apat apre <<< "$first_parts"
  IFS=' ' read -r bmaj bmin bpat bpre <<< "$second_parts"
  [ "$amaj" = "$bmaj" ] && [ "$amin" = "$bmin" ] && [ "$apat" = "$bpat" ] && [ "$apre" = "$bpre" ]
}

# --- validate_open_prs_file OPEN_PRS_FILE ------------------------------------
# Fails closed (returns 1) when an open-PR sidecar exists on disk/symlink but
# is not a readable regular file matching the expected JSON schema.
validate_open_prs_file() {
  local file="$1"
  [ -f "$file" ] && [ -r "$file" ] || return 1
  jq -e '
    type == "object" and
    ((has("baseRef") | not) or (.baseRef | type == "string" and length > 0)) and
    (.openPrs | type == "array") and
    all(.openPrs[];
      type == "object" and
      (.number | type == "number" and . >= 1 and floor == .) and
      (.version | type == "string") and
      (.files | type == "array") and
      all(.files[]; type == "string" and (test("[\u0001-\u001f\u007f]") | not) and (contains("\u0000") | not))
    )
  ' "$file" >/dev/null 2>&1
}

# --- open_prs_base_ref OPEN_PRS_FILE -----------------------------------------
# Prints the recorded base branch name from OPEN_PRS_FILE, or "main" when absent.
open_prs_base_ref() {
  local file="$1"
  if [ -f "$file" ] && [ -r "$file" ]; then
    jq -r '.baseRef // "main"' "$file" 2>/dev/null || echo "main"
  else
    echo "main"
  fi
}

# --- open_pr_version_collisions OPEN_PRS_FILE HEAD_VERSION -------------------
# Reads OPEN_PRS_FILE and echoes one line per colliding open sibling PR whose
# changed files touch a plugin-shipped surface and whose head manifest carries
# the same version as HEAD_VERSION: "<number> <sanitized_version>".
# Uses synchronous command substitutions + here-strings (never process
# substitutions) so instrumented Bashcov tracing never spawns concurrent subshells.
open_pr_version_collisions() {
  local file="$1" head_version="$2" entries entry other_num other_ver files_list other_file has_shipped
  [ -f "$file" ] || return 0
  entries="$(jq -c '.openPrs[]' "$file")"
  while IFS= read -r entry; do
    [ -n "$entry" ] || continue
    other_num="$(jq -r '.number' <<< "$entry")"
    other_ver="$(jq -r '.version' <<< "$entry")"
    versions_equal "$other_ver" "$head_version" || continue
    has_shipped=0
    files_list="$(jq -r '.files[]' <<< "$entry")"
    while IFS= read -r other_file; do
      [ -z "$other_file" ] && continue
      if path_is_plugin_surface "$other_file"; then
        has_shipped=1
        break
      fi
    done <<< "$files_list"
    if [ "$has_shipped" -eq 1 ]; then
      printf '%s %s\n' "$other_num" "$(head_token "$other_ver")"
    fi
  done <<< "$entries"
}

if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
  version_only=0
  if [ "${1-}" = "--version-only" ]; then
    version_only=1
    shift
  fi
  if [ "$version_only" -eq 1 ]; then
    [ "$#" -eq 3 ] || [ "$#" -eq 4 ] || {
      echo "usage: $0 [--version-only] <changed-files-file> <base-plugin-json> <head-plugin-json> [pr-body-file]   # the head tree is dirname(<head-plugin-json>)/.." >&2
      exit 2
    }
    changed_files="$1" base_plugin="$2" head_plugin="$3" pr_body="${4-}"
  else
    [ "$#" -eq 4 ] || {
      echo "usage: $0 [--version-only] <changed-files-file> <base-plugin-json> <head-plugin-json> <pr-body-file>   # the head tree is dirname(<head-plugin-json>)/.." >&2
      exit 2
    }
    changed_files="$1" base_plugin="$2" head_plugin="$3" pr_body="$4"
  fi

  [ -f "$changed_files" ] || {
    echo "error: changed-files-file '$changed_files' does not exist — refusing to fail-open on a bad workflow wiring input" >&2
    exit 2
  }
  [ -r "$changed_files" ] || {
    echo "error: changed-files-file '$changed_files' exists but is not readable — refusing to fail-open on a bad workflow wiring input" >&2
    exit 2
  }

  open_prs_file="${base_plugin}.open-prs.json"
  has_open_prs=0
  if [ -e "$open_prs_file" ] || [ -L "$open_prs_file" ]; then
    if ! validate_open_prs_file "$open_prs_file"; then
      echo "error: open-prs metadata '$open_prs_file' is malformed or unreadable — refusing to fail-open on a bad workflow wiring input" >&2
      exit 2
    fi
    has_open_prs=1
  fi
  base_ref_reported="main"
  if [ "$has_open_prs" -eq 1 ]; then
    base_ref_reported="$(head_token "$(open_prs_base_ref "$open_prs_file")")"
  fi

  opt_out_declared=0
  if [ -n "$pr_body" ] && pr_body_has_opt_out "$pr_body"; then opt_out_declared=1; fi

  if ! any_path_is_plugin_surface "$changed_files"; then
    if [ "$opt_out_declared" -eq 1 ]; then
      echo "no plugin-shipped surface changed — plugin-bump guard does not apply; the \`no plugin bump:\` line is accepted (it is honoured only where no shipped path changed, zheref/hatsu#171)"
    else
      echo "no plugin-shipped surface changed — plugin-bump guard does not apply"
    fi
    exit 0
  fi

  if version_bumped "$base_plugin" "$head_plugin"; then
    head_version_now="$(plugin_version "$head_plugin")"
    head_version_reported="$(head_token "$head_version_now")"
    if [ "$has_open_prs" -eq 1 ]; then
      collisions="$(open_pr_version_collisions "$open_prs_file" "$head_version_now")"
      if [ -n "$collisions" ]; then
        {
          echo "plugin.json version ${head_version_reported} collides with another open PR targeting ${base_ref_reported} carrying the same new version on a plugin-shipped surface:"
          while IFS=' ' read -r coll_num coll_ver; do
            [ -n "$coll_num" ] || continue
            echo "  - PR #${coll_num} (${coll_ver})"
          done <<< "$collisions"
          echo "Bump .claude-plugin/plugin.json (and .codex-plugin/plugin.json if present) to a strictly higher version so both open PRs do not claim ${head_version_reported}."
        } >&2
        exit 1
      fi
    fi
    if [ "$version_only" -eq 1 ]; then
      echo "plugin.json version ${head_version_reported} strictly increases ${base_ref_reported} and has no open-PR collision"
      exit 0
    fi
    # The bump is real. What the bump still makes worth reading is the CODEX OVERLAY: Codex keys
    # its own plugin-cache slot on .codex-plugin/plugin.json, so an overlay lagging this bump
    # leaves every Codex install on the old slot. The head tree is the directory the head manifest
    # sits under (`<root>/.claude-plugin/plugin.json` → `<root>`, which is CI's PR checkout).
    # Only a manifest that sits at <root>/.claude-plugin/plugin.json names a head tree; a detached
    # manifest (a fixture's <tmp>/head.json) names none, and the overlay check is skipped and said
    # so rather than reading whatever happens to sit beside the file's parent (Nobunaga, Phinks,
    # HA-PR-#121: that read made the fixture non-hermetic). The mirrors' own stamps are no longer
    # scanned here — a bump does not restamp them any more (zheref/hatsu#530).
    head_root=""
    if [ "$(basename "$(dirname "$head_plugin")")" = ".claude-plugin" ]; then
      head_root="$(CDPATH= cd "$(dirname "$head_plugin")/.." 2>/dev/null && pwd -P)" || head_root=""
    fi
    if [ -n "$head_root" ]; then
      set +e
      codex_overlay_problem="$(codex_overlay_check "$head_root" "$head_version_now")"
      codex_overlay_rc=$?
      set -e
      if [ "$codex_overlay_rc" -eq 0 ]; then
        {
          echo "plugin.json version bumped to ${head_version_now}, but .codex-plugin/plugin.json is not consistent with it:"
          echo "  - ${codex_overlay_problem}"
          echo "Codex keys its own plugin-cache slot on .codex-plugin/plugin.json's name and version, exactly as Claude Code keys its cache on .claude-plugin/plugin.json's — a lagging or misnamed overlay leaves every Codex install on the old slot."
        } >&2
        exit 1
      fi
    fi
    if [ -n "$head_root" ]; then
      node "$(dirname -- "${BASH_SOURCE[0]}")/changelog_fragment_guard.ts" "$changed_files" "$head_root" "$pr_body"
    fi
    # codex_overlay_check returns 1 for BOTH "absent" and "consistent" — a missing overlay is not a
    # defect — so the caller reads the file itself rather than claiming a verification it did not make
    # (Nobunaga, zheref/hatsu#530). And the mirrors: one generated file, surfaces/antigravity/plugin.json,
    # IS a plugin manifest rendered from --manifest and a bump does rewrite it; what no mirror carries
    # is the version in its MARKER, which is the churn that retired.
    if [ -n "$head_root" ]; then
      if [ -f "$head_root/.codex-plugin/plugin.json" ]; then
        summary=".codex-plugin/plugin.json consistent at ${head_version_now}"
      else
        summary="no .codex-plugin/plugin.json overlay in the head tree"
      fi
      summary="${summary}; no mirror marker under surfaces/ carries the version, so a bump rewrites only surfaces/antigravity/plugin.json (zheref/hatsu#530)"
    else
      summary="overlay check skipped (the head manifest is not at <root>/.claude-plugin/plugin.json, so no head tree)"
    fi
    if [ "$opt_out_declared" -eq 1 ]; then
      summary="${summary}; the \`no plugin bump:\` line was ignored (inert beside a bump, zheref/hatsu#171)"
    fi
    echo "plugin.json version bumped — plugin-bump guard satisfied; ${summary}"
    exit 0
  fi

  base_version_raw="$(plugin_version "$base_plugin")"
  head_version_raw="$(plugin_version "$head_plugin")"
  base_version_reported="$(head_token "$base_version_raw")"
  head_version_reported="$(head_token "$head_version_raw")"
  if [ "$opt_out_declared" -eq 1 ]; then
    {
      echo "plugin-bump opt-out refused: the \`no plugin bump:\` line is honoured only where no plugin-shipped path changed, and this diff changes:"
      plugin_surface_paths "$changed_files" | while IFS= read -r shipped; do echo "  - $(head_token "$shipped")"; done
      echo "An installed copy reads every path above, so even a wording change there is a patch bump (zheref/hatsu#171; CONTRIBUTING.md, A change to a shipped surface needs a version bump)."
      echo
    } >&2
  fi
  {
    echo "plugin.json version is not a strict increase: base ${base_version_reported:-<none>} -> head ${head_version_reported:-<none>}"
    echo "a version that does not increase is how v0.40.0 went untagged"
    if [ -n "$base_version_raw" ] && versions_equal "$base_version_raw" "$head_version_raw"; then
      echo "head version ${head_version_reported} equals the current tip of ${base_ref_reported} (${base_version_reported}) — another PR likely merged ahead of this one"
    fi
  } >&2

  # Generated FROM the array rather than transcribed: a hand-copied list
  # drifts the moment a glob is added to PLUGIN_SURFACE_GLOBS and nobody
  # remembers to update this message too (it had fallen to 18 of 21).
  globs_list="$(IFS=', '; echo "${PLUGIN_SURFACE_GLOBS[*]}")"

  {
    echo "This PR changes a plugin-shipped surface ($globs_list)"
    echo "but $head_plugin's \`version\` does not carry a strictly higher"
    echo "version than $base_plugin's — equal, lower (a downgrade), or"
    echo "unparseable all fail this check the same way."
    echo
    echo "Claude Code keys its plugin cache on that field. An already-installed Hatsu"
    echo "will never pick this change up until the version is bumped — no error, no"
    echo "warning, the change simply does not ship. (Ported from the frozen reference"
    echo "implementation's own guard, filed after exactly this omission shipped a"
    echo "four-surface change to nobody.)"
    echo
    echo 'Bump `.claude-plugin/plugin.json`'"'"'s `version` (semver):'
    echo "  - patch  — wording/fix-only change to a shipped surface."
    echo "  - minor  — an agent definition's or a skill's BEHAVIOUR changes; a new skill;"
    echo "             a new pinned nen ref in nen/contract.json."
    echo "  - major  — a breaking change to the plugin's public interface (a command, an"
    echo "             agent's invocation contract, the shape of the Nen contract) — on a"
    echo "             0.x plugin, the MINOR carries these, per SemVer 2.0.0 clause 4."
    echo
    echo "There is no opt-out for a shipped path: a \`no plugin bump: <reason>\` line in the PR"
    echo "body is honoured only where no path above changed, which is when this guard does"
    echo "not apply at all (zheref/hatsu#171)."
  } >&2
  exit 1
fi
