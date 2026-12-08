#!/usr/bin/env bash
# surface_mirror_check.sh — the generated-surface drift guard for Hatsu.
#
# THE MECHANISM THIS PROTECTS
# `claude/skills/**` and `claude/agents/**` are the ONE authored copy of every
# skill and persona. `surfaces/codex/**`, `surfaces/cursor/**` and
# `surfaces/antigravity/**` are generated from them by `nen surface mirror
# generate` and committed, because a Codex, Grok Build or Antigravity session has
# no plugin loader: the warm-up places those files into the repository the
# session is standing in (claude/skills/ten/SKILL.md § 5). Edit a
# SKILL.md without regenerating and the other surfaces keep serving the
# previous wording — silently, with no error anywhere, exactly the way an
# un-bumped plugin.json keeps serving the previous plugin.
#
# ONE GENERATOR FOR ALL THREE SURFACES. Antigravity used to run its own
# generator (`scripts/antigravity_mirror_sync.sh`, now retired) — its own
# marker, its own tier remap and an unanchored `gsub(/hatsu:/, "/")`. That
# split meant the codex/cursor drift check was the only one wired as a real
# `nen surface mirror check`, and antigravity's own drift check was advisory
# through a second, unrelated script. There is now exactly one generator and
# one check for every surface, codex, cursor and antigravity alike, each
# invoked with the same shared flags below.
#
# WHAT IT DOES
# Runs `nen surface mirror check` for every surface in SURFACES with whichever
# `nen` is on PATH. That verb REGENERATES IN MEMORY and diffs; it writes
# nothing at all, so this script is safe to run anywhere, including on a dirty
# tree.
#
# EXIT CODES — and the one that matters most is 2.
#   0  every mirror is byte-identical to a fresh generation
#   1  drift, in nen's own drift classes: missing / extra / stale / hand-edited; or a mirrored
#      SOURCE carrying a concrete generated-marker literal, refused by file and line before any
#      check runs (source_marker_scan below, zheref/hatsu#531)
#   2  the `nen` on PATH HAS NO `surface` VERB — said in those words; also the
#      wiring errors (a root that is not a Hatsu checkout, a mirrored source the
#      scan cannot read, a refusal from the verb itself), which are invocation
#      defects rather than drift
#   3  no `nen` on PATH at all
#
# USAGE
#   scripts/surface_mirror_check.sh [repo-root]
#   scripts/surface_mirror_check.sh --installed <path> [repo-root]
#   NEN_BIN=/path/to/nen scripts/surface_mirror_check.sh
#
# `--installed <path>` checks an INSTALLED copy instead of the in-tree
# `surfaces/<surface>/` mirrors. A path holding the source's own plugin layout
# (.claude-plugin/plugin.json and claude/skills -- Claude Code's plugin cache,
# or the skills-directory install) is compared byte for byte with the source
# by nen's own `surface mirror check --installed` (zheref/hatsu#122, #289 item 6); any other path is a
# target `.claude/` layout and runs `nen surface mirror check --installed <path>
# --surface claude-code` alongside the shared flags.
#
# 2 is not "nothing to check". A guard that reported success when it could not
# run is an unperformed check rendered as a passing one — the failure
# nen/contract.json § no_improvised_fallback names, and the same failure the
# plugin-bump guard was filed after. The build pinned in nen/contract.json
# CARRIES the verb — it predated it through v0.4.0 (`nen surface` →
# "nen: unknown command 'surface'", exit 2; transcript in docs/surfaces/evidence/surfaces.md
# § 2.3). So 2 is now UNEXPECTED: at this pin it means the nen on PATH is not the
# pinned one, and .github/workflows/surface-mirror-check.yml turns it into an
# ERROR rather than the skip-with-notice it used to be. Verified against the
# pinned build: this script exits 0 for codex, cursor and antigravity against a
# fresh generation (`ok: 84` on each of the three at zheref/hatsu#530 — 60 skills,
# 17 personas on codex and 18 on cursor and antigravity where the preamble
# include is its own file, 3 hook scripts, and each surface's own 4 or 3 hook,
# rules, permission and manifest files). Re-read the counts a run actually prints after a
# regeneration rather than remember them here: a skill count, a persona
# layout (one include today; nen may fold `_review-preamble.md` into a plain
# `include` and move where antigravity's skills live) both shift the number
# without this comment noticing.
#
# NOT A SECOND LINT. nen/contract.json's `plugin` lane keeps exactly one lint
# seat — `claude plugin validate . --strict` — and nen/workflow.json's
# `iteration.checks` keeps exactly that one entry. This is a documented step of
# the loop (docs/WORKFLOW.md § 2 → `iteration`), run beside the regeneration and
# inside `mukai`, not a verb bolted into the declaration.
set -euo pipefail
SELF_DIR="$(cd "$(dirname "$0")" && pwd)"   # resolved before main cds into the root

SOURCE_DIR="claude/skills"
AGENTS_DIR="claude/agents"
INVOCATION_PREFIX="hatsu:"
SURFACES=(codex cursor antigravity)
MODELS_FILE="nen/workflow.json"
PERMISSIONS_FILE="contracts/permissions.json"
HOOKS_FILE="hooks/hooks.json"
RULES_FILE="claude/rules/hatsu.md"
SOURCE_SURFACE="claude"   # the personas carry models.claude aliases; --models reads them back to tiers
MANIFEST_FILE=".claude-plugin/plugin.json"
# The expression every mirrored hook command resolves the plugin root through: the warm-up exports
# HATSU_PLUGIN_ROOT; the workspace copy is the LAST fallback, never ahead of the plugin root, and
# Antigravity's global plugin dir is the fallback there (docs/surfaces/antigravity.md). Codex's own
# fallback chain has a THIRD rung in between the two, and PLUGIN_ROOT -- not HATSU_PLUGIN_ROOT -- is
# checked FIRST there (Feitan, CWE-426: untrusted search path). Codex now installs Hatsu as a
# first-party PLUGIN (`codex plugin add hatsu@hatsu`) as well as through the workspace bootstrap, and
# a Codex plugin hook command is handed PLUGIN_ROOT by Codex itself -- the installed slot Codex
# resolved for THIS invocation, trusted the same way CLAUDE_PLUGIN_ROOT is trusted on Claude Code. An
# ambient HATSU_PLUGIN_ROOT -- left exported by an unrelated shell, a stale session, or a workspace
# bootstrap that never unset it -- is an untrusted search path once a plugin hook is actually
# running: honoring it ahead of PLUGIN_ROOT would let that stray value redirect every one of the
# hook's script references away from the plugin Codex actually installed. So under the Codex plugin,
# PLUGIN_ROOT wins outright and HATSU_PLUGIN_ROOT is never consulted. The legacy workspace placement
# is a project-local hook, which Codex never hands a PLUGIN_ROOT, so scripts/surface_bootstrap.sh
# places it rewritten to ${HATSU_PLUGIN_ROOT:-./.codex} and a stray PLUGIN_ROOT cannot redirect it.
# This root landed in two steps (docs/GATE-CONFIGURATION.md, 2026-09-30): zheref/hatsu#153 taught the
# trusted copy to accept it beside the old one, and zheref/hatsu#151 made it current.
hooks_root_for() {
  case "$1" in
    antigravity) printf %s '${HATSU_PLUGIN_ROOT:-${GEMINI_CONFIG_DIR:-$HOME/.gemini}/config/plugins/hatsu}' ;;
    codex) printf %s '${PLUGIN_ROOT:-${HATSU_PLUGIN_ROOT:-./.codex}}' ;;
    cursor) printf %s '${HATSU_PLUGIN_ROOT:-./.cursor}' ;;
  esac
}
# check_one SURFACE ROOT -- one `nen surface mirror check` of SURFACE's committed mirror against a
# fresh in-memory generation whose hook commands resolve through ROOT. The exit code is nen's:
# 0 match, 1 drift, anything else a refusal. Reads the caller's $nen.
check_one() {
  "$nen" surface mirror check \
    --source "$SOURCE_DIR" \
    --agents "$AGENTS_DIR" \
    --surface "$1" \
    --out "surfaces/$1" \
    --models "$MODELS_FILE" \
    --permissions "$PERMISSIONS_FILE" \
    --hooks "$HOOKS_FILE" \
    --rules "$RULES_FILE" \
    --source-surface "$SOURCE_SURFACE" \
    --hooks-root "$2" \
    --manifest "$MANIFEST_FILE" \
    --invocation-prefix "$INVOCATION_PREFIX"
}
installed_path=""

# --- source_marker_scan -------------------------------------------------------
# AC-3 of zheref/hatsu#531 (SEC-7). Every input the generator places -- the skills, the personas
# and the include, the hook manifest and the hook scripts beside it, the rules file, the permission
# source and the plugin manifest -- is refused, by file and line, when it carries a CONCRETE
# generated-marker literal: the marker prefix followed by a real surface name rather than a
# placeholder (`<s>`, `<name>`, `${surface}`), or the retired Antigravity generator's marker. Such
# a page is generated into every surface tree, so a marker naming one surface lands under a
# directory another surface may share (Codex and Antigravity both place under `.agents/`). The
# readers this repository ships read a marker only at its generated position
# (scripts/surface_marker.sh) and are not fooled by a quoted one; a copy of an older
# session-start hook still placed in a consumer's workspace matches the text anywhere and is. The
# pattern carries no data. A placeholder is the way to write the marker in prose; the concrete
# form belongs in docs/, which is never mirrored.
SOURCE_MARKER_ERE='GENERATED by nen surface mirror \(surface: [A-Za-z0-9_-]|GENERATED for surface: [A-Za-z0-9_-]'
# The scan reads at least what nen reads: every skill directory and persona page, dot-named ones
# included (nen lists directories, it does not glob them), and every file beside the hook manifest,
# whatever its extension, since nen mirrors any script the manifest names (Feitan, Chrollo). The
# list is a glob under dotglob and each file's hits are captured before they are read, never a
# process substitution: a reader running beside the loop interleaves its trace with the caller's
# and aborts the Bashcov capture of the lanes that source this script.
# A source the scan cannot read is never a clean one: it is named and the scan answers 2, wiring,
# ahead of any refusal, so a caller exits 2 and nothing is checked or generated (Nobunaga, N7).
source_marker_scan() {
  local file line hits restore refused=0 unreadable=0
  local -a files=()
  restore="$(shopt -p dotglob nullglob || true)"
  shopt -s dotglob nullglob
  files=("$SOURCE_DIR"/*/SKILL.md "$AGENTS_DIR"/*.md "${HOOKS_FILE%/*}"/* "$RULES_FILE" "$PERMISSIONS_FILE" "$MANIFEST_FILE")
  eval "$restore"
  for file in "${files[@]}"; do
    [ -f "$file" ] || continue
    if [ ! -r "$file" ]; then
      echo "surface-mirror-check: $file cannot be read, so it was not scanned for a concrete generated marker (zheref/hatsu#531)." >&2
      unreadable=1
      continue
    fi
    # grep's own status, not cut's: 1 is a clean file, 2 a read that failed after the test above.
    local grep_status=0
    hits="$(grep -nE -- "$SOURCE_MARKER_ERE" "$file" 2>/dev/null)" || grep_status=$?
    if [ "$grep_status" -gt 1 ]; then
      echo "surface-mirror-check: $file cannot be read (grep exit $grep_status); a source the scan could not read is never clean (zheref/hatsu#531)." >&2
      unreadable=1
      continue
    fi
    [ -n "$hits" ] || continue
    hits="$(printf '%s\n' "$hits" | cut -d: -f1)"
    while IFS= read -r line; do
      echo "surface-mirror-check: refused: $file:$line carries a concrete generated marker (zheref/hatsu#531)." >&2
      refused=1
    done <<<"$hits"
  done
  [ "$refused" -eq 0 ] && [ "$unreadable" -eq 0 ] && return 0
  if [ "$unreadable" -ne 0 ]; then
    echo "surface-mirror-check: a mirrored source the scan cannot read is a wiring defect, not a clean source; nothing was checked or generated." >&2
    return 2
  fi
  echo "surface-mirror-check: a mirrored source may describe the marker only with a placeholder, as in '(surface: <s>)'; the source above is generated into every surface tree, so nothing was checked or generated." >&2
  return 1
}

# --- usage: surface_mirror_check.sh [--installed <path>] [repo-root] -------
# With no argument, the repository this script ships in — however it was
# invoked, so typing `scripts/surface_mirror_check.sh` from a subdirectory still
# checks the mirror rather than failing on a relative path.
#
# The ARGUMENT exists for CI, and for the same hardening reason
# .github/workflows/plugin-bump-check.yml checks its guard out of trusted `main`:
# the script that judges a pull request must not be the copy that pull request
# can rewrite. So CI runs THIS file from a trusted checkout and passes the PR's
# checkout as the root to judge. Locally the two are the same directory and the
# argument is never typed.
repo_root() {
  cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd
}

nen_bin() {
  # NEN_BIN lets CI point at a bootstrapped binary that is not on PATH; without
  # it, whatever `nen` the developer has. Never a vendored copy, never a guess.
  printf '%s' "${NEN_BIN:-nen}"
}

# --- nen_present NEN ----------------------------------------------------------
# A bare name is looked up on PATH and nowhere else; a path is tested as a file.
# `[ -x nen ]` on a bare name used to resolve against the CURRENT directory, and
# main has cd'd into the root, whose own nen/ directory then read as an
# executable `nen`: no nen on PATH exited 2 ("no surface verb"), not 3.
nen_present() {
  case "$1" in
    */*) [ -f "$1" ] && [ -x "$1" ] ;;
    *) command -v "$1" >/dev/null 2>&1 ;;
  esac
}

# --- has_surface_verb -------------------------------------------------------
# Probe rather than parse a version: a version string says which release this
# is, and what we need to know is whether THIS binary carries the verb. The
# probe is the verb's own --help, which prints its family banner on a nen that
# has it and the generic top-level help on one that does not (verified both
# ways, docs/surfaces/evidence/surfaces.md § 2.3).
has_surface_verb() {
  local nen out; nen="$(nen_bin)"
  # Captured into a variable and cased on, not piped into grep: under
  # `set -o pipefail` a nen binary that closes its output early on --help
  # (writes its banner, then exits before grep finishes reading) delivers
  # SIGPIPE to nen's own process, and pipefail turns that into a non-zero
  # pipeline status indistinguishable from "no surface verb".
  out="$("$nen" surface mirror generate --help 2>&1 || true)"
  case $'\n'"$out" in
    *$'\n''nen surface'*) return 0 ;;
    *) return 1 ;;
  esac
}

# --- manifest_version MANIFEST_FILE ---------------------------------------
# Reads plugin.json's `version` field with the same structural awk this
# repository already uses elsewhere (no python3 dependency in a bash-3.2 /
# POSIX-sh lane). Empty on a missing or unparsable manifest rather than a hard
# failure: a missing version is reported by the invocation it feeds, not
# guessed at here.
#
# IT IS NOT WRITTEN INTO A MIRROR (zheref/hatsu#530). `--stamp` is gone from
# every generate and check here, so no generated file carries the plugin
# version in its marker and a bump rewrites no mirror. The version still
# reaches ONE mirror, and only because it belongs there: `--manifest` renders
# `surfaces/antigravity/plugin.json`'s own `name`/`version`/`description`, which
# is a plugin manifest declaring a version rather than a copy of one. What this
# function is for is the report line and the regeneration's precondition — a
# manifest nen cannot read a version out of would generate that one manifest
# unversioned, which is the silent defect the plugin-bump guard exists for.
manifest_version() {
  local manifest="$1"
  [ -f "$manifest" ] || { printf ''; return; }
  awk -F'"' '/"version"[[:space:]]*:/ { for (i = 1; i <= NF; i++) { if ($i == "version") { print $(i + 2); exit } } }' "$manifest"
}

main() {
  local root nen drift=0 manifest_ver
  local args=()
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --installed)
        [ "$#" -ge 2 ] || { echo "surface-mirror-check: --installed requires a path argument." >&2; exit 2; }
        installed_path="$2"
        shift 2
        ;;
      *)
        args+=("$1")
        shift
        ;;
    esac
  done
  root="${args[0]:-$(repo_root)}"
  nen="$(nen_bin)"
  [ -d "$root" ] || { echo "surface-mirror-check: '$root' is not a directory." >&2; exit 2; }
  # a relative --installed path names the caller's directory, so it is resolved before the cd
  case "$installed_path" in ""|/*) : ;; *) installed_path="$PWD/$installed_path" ;; esac
  cd "$root"
  [ -d "$SOURCE_DIR" ] || { echo "surface-mirror-check: '$root' carries no $SOURCE_DIR — wrong root." >&2; exit 2; }
  # The sources first, before nen is even looked for: a refusal here needs no generator.
  if [ -z "$installed_path" ]; then
    source_marker_scan || exit $?
  fi

  # A real Claude Code plugin cache (or the skills-directory install) is the source's OWN layout,
  # not the target `.claude/` layout nen's claude-code row judges -- against that row it read every
  # file `missing` (zheref/hatsu#122). It gets the byte comparison it actually needs instead.
  if [ -n "$installed_path" ] && [ -f "$installed_path/.claude-plugin/plugin.json" ] && [ -d "$installed_path/claude/skills" ]; then
    echo "--- claude-code (installed plugin cache: $installed_path)"
    # The byte comparison is nen's own (nen 0.21.0, zheref/nen#339; scripts/plugin_cache_check.sh retired by
    # zheref/hatsu#289 item 6): the source's layout against the installed copy, every shipped path.
    local pcode=0
    "$nen" surface mirror check --surface claude-code --plugin hatsu --source "$PWD" --installed "$installed_path" || pcode=$?
    case "$pcode" in
      0) return 0 ;;
      1) echo "surface-mirror-check: the installed plugin cache at '$installed_path' differs from the source. Refresh it the way ten does (docs/using/mirrors.md § 4)." >&2; return 1 ;;
      *) echo "surface-mirror-check: nen surface mirror check exited $pcode (not identical, not different: see its line above) — reported, never read as drift." >&2; return 2 ;;
    esac
  fi

  if ! nen_present "$nen"; then
    echo "surface-mirror-check: no 'nen' on PATH (and NEN_BIN names nothing executable)." >&2
    echo "  Install it the way nen/contract.json's warm-up does, then re-run." >&2
    exit 3
  fi

  if ! has_surface_verb; then
    cat >&2 <<EOF
surface-mirror-check: this 'nen' has no 'surface' verb, so the mirrors under
surfaces/ were NOT checked. This is reported rather than passed: a check that
could not run is not a check that succeeded.

  nen on PATH : $("$nen" --version 2>/dev/null || echo "unreadable")
  the verb     : nen surface mirror generate|check  (present from v0.5.0)
  the pin      : nen/contract.json -> dependency.pinned_ref

Regenerate and check with a nen that carries the verb; the pinned build is
expected to gain it when dependency.pinned_ref moves. docs/using/mirrors.md § 3-4.
EOF
    exit 2
  fi

  manifest_ver="$(manifest_version "$MANIFEST_FILE")"
  echo "surface-mirror-check: nen $("$nen" --version 2>/dev/null || echo "?") · source $SOURCE_DIR · agents $AGENTS_DIR · manifest ${manifest_ver:-<none>}"

  if [ -n "$installed_path" ]; then
    echo "--- claude-code (installed: $installed_path)"
    local code=0
    # claude-code's row is the source's OWN plugin layout, copied verbatim —
    # never rewritten through a tier-to-alias map or an invocation-prefix
    # rewrite the way codex/cursor/antigravity are. --models and
    # --source-surface are refused here (nen: "'--models' declares no
    # 'models.claude-code'" — there is no claude-code row in nen/workflow.json
    # to read tiers from), so neither is passed on this row.
    "$nen" surface mirror check \
      --source "$SOURCE_DIR" \
      --agents "$AGENTS_DIR" \
      --surface claude-code \
      --installed "$installed_path" \
      --permissions "$PERMISSIONS_FILE" \
      --hooks "$HOOKS_FILE" \
      --rules "$RULES_FILE" \
      --invocation-prefix "$INVOCATION_PREFIX" || code=$?
    case "$code" in
      0) echo "surface-mirror-check: installed plugin cache matches a fresh generation." ; return 0 ;;
      1)
        echo "surface-mirror-check: the installed plugin cache at '$installed_path' has drifted from a fresh generation. Refresh it the way ten does (docs/using/mirrors.md § 4)." >&2
        return 1
        ;;
      *)
        echo "surface-mirror-check: 'nen surface mirror check --installed $installed_path' refused at exit $code — an invocation or declaration defect, not drift." >&2
        exit "$code"
        ;;
    esac
  fi

  local surface code
  for surface in "${SURFACES[@]}"; do
    echo "--- $surface (surfaces/$surface)"
    # `check` writes NOTHING — it regenerates in memory and diffs. Exit 1 is
    # drift and exit 2 is a refusal (a missing --out, a source with no
    # SKILL.md); both are failures here, and the second is not a drift report,
    # so it is not folded into one.
    #
    # `code=0; cmd || code=$?` rather than `if cmd; then … fi; code=$?`: after a
    # false `if` with no `else`, `$?` is the COMPOUND command's status, which is
    # 0 — so the obvious spelling reads every drift as a pass. Under `set -e`
    # the `||` is also what keeps the non-zero from killing the loop.
    code=0
    check_one "$surface" "$(hooks_root_for "$surface")" || code=$?

    case "$code" in
      0) ;;
      1) drift=1 ;;
      *)
        echo "surface-mirror-check: 'nen surface mirror check --surface $surface' refused at exit $code — an invocation or declaration defect, not drift." >&2
        exit "$code"
        ;;
    esac
  done

  if [ "$drift" -ne 0 ]; then
    cat >&2 <<EOF

surface-mirror-check: the committed mirror is not what the source generates.

  missing      the source has a skill the mirror does not
  extra        the mirror carries a generated file no source produces
  stale        generated, but for the OTHER surface
  hand-edited  somebody edited the mirror instead of the source

Fix it by regenerating — never by editing surfaces/ (docs/using/mirrors.md § 1). One command
runs all three: bash scripts/surface_mirror_regenerate.sh (zheref/hatsu#218); its lines are:

  nen surface mirror generate --source $SOURCE_DIR --agents $AGENTS_DIR \\
    --surface codex      --out surfaces/codex      --models $MODELS_FILE --permissions $PERMISSIONS_FILE --hooks $HOOKS_FILE --rules $RULES_FILE --source-surface $SOURCE_SURFACE --hooks-root '$(hooks_root_for codex)' --manifest $MANIFEST_FILE --invocation-prefix "$INVOCATION_PREFIX"
  nen surface mirror generate --source $SOURCE_DIR --agents $AGENTS_DIR \\
    --surface cursor      --out surfaces/cursor      --models $MODELS_FILE --permissions $PERMISSIONS_FILE --hooks $HOOKS_FILE --rules $RULES_FILE --source-surface $SOURCE_SURFACE --hooks-root '$(hooks_root_for cursor)' --manifest $MANIFEST_FILE --invocation-prefix "$INVOCATION_PREFIX"
  nen surface mirror generate --source $SOURCE_DIR --agents $AGENTS_DIR \\
    --surface antigravity --out surfaces/antigravity --models $MODELS_FILE --permissions $PERMISSIONS_FILE --hooks $HOOKS_FILE --rules $RULES_FILE --source-surface $SOURCE_SURFACE --hooks-root '$(hooks_root_for antigravity)' --manifest $MANIFEST_FILE --invocation-prefix "$INVOCATION_PREFIX"

then commit the regenerated files in the same commit as the source change.
EOF
    exit 1
  fi

  echo "surface-mirror-check: all mirrors match a fresh generation."
}

# Sourced, main does not run: scripts/surface_mirror_regenerate.sh reads the constants, hooks_root_for,
# manifest_version and the nen probes above, so generation and this check are one table (zheref/hatsu#218).
if [ "${BASH_SOURCE[0]}" = "$0" ]; then
  main "$@"
fi
