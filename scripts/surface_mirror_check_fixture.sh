#!/usr/bin/env bash
# Prove scripts/surface_mirror_check.sh's verdicts per surface: a clean tree passes with one check per
# surface; a drift fails at exit 1 and is never re-checked at another root; a refusal keeps its own
# exit code and is named; each surface is handed its own --hooks-root. The next-root re-check that
# zheref/hatsu#153 added for the Codex root's two-step landing is gone since zheref/hatsu#151 made
# that root current (docs/GATE-CONFIGURATION.md, 2026-09-30). Offline and hermetic: a stub `nen`
# stands in for the generator, answering each check by surface, and logging every call under mktemp.

set -euo pipefail
LC_ALL=C

script_dir="$(CDPATH='' cd -- "$(dirname -- "$0")" >/dev/null 2>&1 && pwd -P)"
guard="$script_dir/surface_mirror_check.sh"
fixture_root="$(mktemp -d "${TMPDIR:-/tmp}/surface-mirror-check.XXXXXX")"
trap 'rm -rf "$fixture_root"' EXIT

fail() {
  echo "surface-mirror-check-fixture: $*" >&2
  exit 1
}

# A Hatsu-shaped root: the guard only needs claude/skills/ to exist and the manifest to pass on.
tree="$fixture_root/tree"
mkdir -p "$tree/claude/skills/ten" "$tree/.claude-plugin"
printf '{\n  "name": "hatsu",\n  "version": "9.9.9"\n}\n' > "$tree/.claude-plugin/plugin.json"

# The stub. STUB_<SURFACE> is the exit code it answers a surface's check with. Every check is
# appended to $STUB_LOG as "<surface> <hooks root>".
stub="$fixture_root/nen"
cat > "$stub" <<'STUB'
#!/usr/bin/env bash
set -u
case "${1:-}" in
  --version) echo "0.16.0"; exit 0 ;;
esac
if [ "${1:-}" = surface ] && [ "${2:-}" = mirror ] && [ "${3:-}" = generate ]; then
  surface="" root=""
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --surface) surface="$2"; shift 2 ;;
      --hooks-root) root="$2"; shift 2 ;;
      *) shift ;;
    esac
  done
  [ -z "${STUB_GEN_LOG:-}" ] || [ -z "$surface" ] || printf '%s %s\n' "$surface" "$root" >> "$STUB_GEN_LOG"
  echo "nen surface mirror generate --surface <s> ..."; exit 0
fi
surface="" root=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --surface) surface="$2"; shift 2 ;;
    --hooks-root) root="$2"; shift 2 ;;
    *) shift ;;
  esac
done
printf '%s %s\n' "$surface" "$root" >> "$STUB_LOG"
var="STUB_$(printf '%s' "$surface" | tr '[:lower:]-' '[:upper:]_')"
code="${!var:-0}"
case "$code" in
  0) echo "surface: $surface"; echo "hand-edited: (none)" ;;
  1) echo "surface: $surface"; echo "hand-edited: hooks.json" ;;
  *) echo "nen: surface mirror check refused (stub)" >&2 ;;
esac
exit "$code"
STUB
chmod +x "$stub"

# run NAME EXPECTED_EXIT [VAR=value ...] — runs the guard against the tree with the stub, leaves the
# output in $out and the call log in $calls.
run() {
  local name="$1" expected="$2" code=0
  shift 2
  export STUB_LOG="$fixture_root/$name.log"
  : > "$STUB_LOG"
  out="$(env "$@" NEN_BIN="$stub" bash "$guard" "$tree" 2>&1)" || code=$?
  calls="$(cat "$STUB_LOG")"
  [ "$code" -eq "$expected" ] || fail "$name: exit $code, expected $expected. Output: $out"
}

expect_in() {
  case "$2" in *"$3"*) ;; *) fail "$1: expected '$3' in: $2" ;; esac
}

expect_not_in() {
  case "$2" in *"$3"*) fail "$1: did not expect '$3' in: $2" ;; *) ;; esac
}

# (a) every surface clean: exit 0, one check each, each with its own root.
run clean 0
[ "$(printf '%s\n' "$calls" | wc -l | tr -d ' ')" = 3 ] || fail "clean: expected 3 checks, got: $calls"
expect_in clean "$calls" 'codex ${PLUGIN_ROOT:-${HATSU_PLUGIN_ROOT:-./.codex}}'
expect_in clean "$calls" 'cursor ${HATSU_PLUGIN_ROOT:-./.cursor}'
expect_in clean "$out" 'all mirrors match a fresh generation.'

# (b) Codex drifts: exit 1, the drift printed, checked once, never at another root.
run codex-drift 1 STUB_CODEX=1
expect_in codex-drift "$out" 'hand-edited: hooks.json'
[ "$(printf '%s\n' "$calls" | grep -c '^codex ')" = 1 ] || fail "codex-drift: codex was checked more than once: $calls"

# (c) a refusal: its own exit code, named, never read as drift.
run codex-refused 2 STUB_CODEX=2
expect_in codex-refused "$out" 'refused at exit 2'
expect_not_in codex-refused "$out" 'the committed mirror is not what the source generates'

# (d) Grok Build drifts: exit 1, checked once.
run cursor-drift 1 STUB_CURSOR=1
[ "$(printf '%s\n' "$calls" | grep -c '^cursor ')" = 1 ] || fail "cursor-drift: cursor was checked more than once: $calls"

# (d2) AC-3 of zheref/hatsu#531 (SEC-7): a mirrored source carrying a CONCRETE generated-marker
# literal is refused by file and line before nen is asked anything, in either nen grammar and in the
# retired Antigravity form, on every kind of source the generator places; a placeholder passes.
marker_suffix=' -- do not edit; edit the source and regenerate'
refuse_source() { # NAME RELPATH LINE...  -- the second LINE is the concrete one
  local name="$1" rel="$2"
  shift 2
  mkdir -p "$tree/$(dirname "$rel")"
  printf '%s\n' "$@" > "$tree/$rel"
  run "$name" 1
  expect_in "$name" "$out" "refused: $rel:2 carries a concrete generated marker"
  [ -z "$calls" ] || fail "$name: nen was asked to check a tree whose source is refused: $calls"
  rm -f "$tree/$rel"
}
refuse_source source-skill claude/skills/leak/SKILL.md '# leak' "\`<!-- GENERATED by nen surface mirror (surface: codex)$marker_suffix -->\`"
rmdir "$tree/claude/skills/leak"
refuse_source source-persona claude/agents/leak.md '# leak' "GENERATED by nen surface mirror (surface: antigravity, stamp: 0.43.0)$marker_suffix"
refuse_source source-include claude/agents/_include.md '# include' 'GENERATED by nen surface mirror (surface: cursor'
refuse_source source-hooks hooks/hooks.json '{' '  "note": "GENERATED for surface: antigravity -- do not edit"'
refuse_source source-hook-script hooks/leak.sh '#!/bin/sh' "# GENERATED by nen surface mirror (surface: codex)$marker_suffix"
refuse_source source-rules claude/rules/hatsu.md '# rules' 'A copy reads GENERATED by nen surface mirror (surface: codex) on line one.'
refuse_source source-permissions contracts/permissions.json '{' '  "$comment": "GENERATED by nen surface mirror (surface: cursor)"'
# The plugin manifest is a source kind too (Nobunaga, N5); the tree's own manifest is restored after.
manifest_saved="$(cat "$tree/.claude-plugin/plugin.json")"
refuse_source source-manifest .claude-plugin/plugin.json '{' '  "description": "GENERATED by nen surface mirror (surface: codex) -- do not edit"'
printf '%s\n' "$manifest_saved" > "$tree/.claude-plugin/plugin.json"
# The scan reads what nen reads (Feitan's F2): a dot-named skill directory, and a hook script beside
# hooks/hooks.json whatever its extension.
refuse_source source-dot-skill claude/skills/.hidden/SKILL.md '# hidden' "GENERATED by nen surface mirror (surface: codex)$marker_suffix"
rmdir "$tree/claude/skills/.hidden"
refuse_source source-hook-script-ext hooks/leak.py '#!/usr/bin/env python3' "# GENERATED by nen surface mirror (surface: cursor)$marker_suffix"
# A source the scan cannot read is wiring, exit 2, named, and nen is asked nothing (Nobunaga, N7).
# chmod cannot take read access from root, so the case says it was skipped there rather than pass.
mkdir -p "$tree/claude/skills/locked"
printf '%s\n' '# locked' > "$tree/claude/skills/locked/SKILL.md"
chmod 000 "$tree/claude/skills/locked/SKILL.md"
if [ -r "$tree/claude/skills/locked/SKILL.md" ]; then
  echo 'skip  source-unreadable: chmod 000 leaves the file readable to this user (root), so the case cannot be made here'
else
  run source-unreadable 2
  expect_in source-unreadable "$out" 'claude/skills/locked/SKILL.md cannot be read'
  [ -z "$calls" ] || fail "source-unreadable: nen was asked to check a tree whose source could not be read: $calls"
  unreadable_log="$fixture_root/regen-unreadable.log"; : > "$unreadable_log"
  code=0; regen_out="$(NEN_BIN="$stub" STUB_GEN_LOG="$unreadable_log" bash "$script_dir/surface_mirror_regenerate.sh" "$tree" 2>&1)" || code=$?
  [ "$code" -eq 2 ] || fail "source-unreadable-regenerate: exit $code, expected 2: $regen_out"
  expect_in source-unreadable-regenerate "$regen_out" 'claude/skills/locked/SKILL.md cannot be read'
  [ ! -s "$unreadable_log" ] || fail "source-unreadable-regenerate: a tree with an unreadable source was generated: $(cat "$unreadable_log")"
fi
chmod 644 "$tree/claude/skills/locked/SKILL.md"
rm -rf "$tree/claude/skills/locked"
# A source refused at regeneration time too: nothing is generated.
mkdir -p "$tree/claude/agents"
printf '%s\n' '# leak' "GENERATED by nen surface mirror (surface: codex)$marker_suffix" > "$tree/claude/agents/leak.md"
regen_log="$fixture_root/regen-refused.log"; : > "$regen_log"
code=0; regen_out="$(NEN_BIN="$stub" STUB_GEN_LOG="$regen_log" bash "$script_dir/surface_mirror_regenerate.sh" "$tree" 2>&1)" || code=$?
[ "$code" -eq 1 ] || fail "source-regenerate: exit $code, expected 1: $regen_out"
expect_in source-regenerate "$regen_out" 'refused: claude/agents/leak.md:2 carries a concrete generated marker'
[ ! -s "$regen_log" ] || fail "source-regenerate: a refused source was generated: $(cat "$regen_log")"
rm -f "$tree/claude/agents/leak.md"
# The placeholder forms the canon writes in prose pass, and the check then runs as before.
mkdir -p "$tree/claude/skills/placeholder"
printf '%s\n' '# placeholder' 'The marker reads `GENERATED by nen surface mirror (surface: <s>)`; a hook compares' \
  '"GENERATED by nen surface mirror (surface: ${surface})" and "(surface: $2)".' > "$tree/claude/skills/placeholder/SKILL.md"
run source-placeholder 0
[ "$(printf '%s\n' "$calls" | wc -l | tr -d ' ')" = 3 ] || fail "source-placeholder: expected 3 checks, got: $calls"
rm -rf "$tree/claude/skills/placeholder" "$tree/claude/agents" "$tree/claude/rules" "$tree/hooks" "$tree/contracts"

# (e) CI and the docs call the shared regeneration script (HA#351). Roots have one
# owner in the check; regeneration sources it. The regeneration fixture compares
# every emitted argument per surface, so never require a second copy in YAML.
repo="$(CDPATH='' cd -- "$script_dir/.." >/dev/null 2>&1 && pwd -P)"
grep -Eq '^[[:space:]]+bash scripts/surface_mirror_regenerate[.]sh "[$]PWD"$' "$repo/.github/workflows/surface-mirror-regenerate.yml" ||
  fail "roots: regeneration workflow does not call the shared script"
grep -Fq '. "$SELF_DIR/surface_mirror_check.sh"' "$repo/scripts/surface_mirror_regenerate.sh" ||
  fail "roots: regeneration does not source the check owner"
! grep -q ") root='" "$repo/.github/workflows/surface-mirror-regenerate.yml" ||
  fail "roots: regeneration workflow carries a second hooks-root table"
# Capture the actual --hooks-root arguments on both paths; a future independent
# root in regeneration must fail here.
check_roots="$calls"
gen_log="$fixture_root/generate.log"
: > "$gen_log"
NEN_BIN="$stub" STUB_GEN_LOG="$gen_log" bash "$repo/scripts/surface_mirror_regenerate.sh" "$tree" >/dev/null ||
  fail 'roots: shared regeneration refused the synthetic tree'
gen_roots="$(cat "$gen_log")"
[ "$check_roots" = "$gen_roots" ] || fail "roots: check and regeneration disagree: check=$check_roots; regenerate=$gen_roots"

mkdir -p "$fixture_root/mutated-scripts"
cp "$guard" "$fixture_root/mutated-scripts/surface_mirror_check.sh"
sed 's/--hooks-root "$(hooks_root_for "$surface")"/--hooks-root "wrong-root"/' \
  "$repo/scripts/surface_mirror_regenerate.sh" > "$fixture_root/mutated-scripts/surface_mirror_regenerate.sh"
: > "$gen_log"
NEN_BIN="$stub" STUB_GEN_LOG="$gen_log" bash "$fixture_root/mutated-scripts/surface_mirror_regenerate.sh" "$tree" >/dev/null ||
  fail 'roots: mutated regeneration did not run'
[ "$check_roots" != "$(cat "$gen_log")" ] || fail 'roots: a regenerated root differing from the check was not detected'
echo 'ok    roots: a changed regeneration root is refused'
# docs/using/mirrors.md § 3 no longer writes the roots: it runs scripts/surface_mirror_regenerate.sh,
# which sources hooks_root_for from the check itself (zheref/hatsu#218); a copy coming back is a finding.
! grep -q ") root='" "$repo/docs/using/mirrors.md" || fail "roots: docs/using/mirrors.md writes its own hooks roots again; § 3 runs scripts/surface_mirror_regenerate.sh"
# The Codex placed-copy sed is the one whose replacement is the workspace root ./.codex.
in_sed="$(grep -o "sed 's#[^#]*#\${HATSU_PLUGIN_ROOT:-./.codex}#g'" "$repo/scripts/surface_bootstrap.sh" | sed "s/^sed 's#//; s/#.*//" || true)"
codex_root="$(grep -o "codex) printf %s '[^']*'" "$guard" | sed "s/^codex) printf %s //" || true)"
[ -n "$in_sed" ] && [ -n "$codex_root" ] && [ "'$in_sed'" = "$codex_root" ] ||
  fail "roots: expected the check's Codex root $codex_root, surface_bootstrap.sh rewrites ${in_sed:-<none>}"

# (e2) a bare `nen` is looked up on PATH only: the root's own nen/ directory is never read as the
# binary (it was, through `[ -x nen ]` after the cd into the root), so no nen on PATH is 3, not 2.
mkdir -p "$tree/nen"
code=0; nonen_out="$(env -u NEN_BIN PATH=/usr/bin:/bin bash "$guard" "$tree" 2>&1)" || code=$?
[ "$code" = 3 ] || fail "no nen on PATH with a nen/ directory in the root exited $code, not 3: $nonen_out"
rmdir "$tree/nen"

# (f) --installed on a real plugin cache (the source's own layout) is compared by nen's own
# `surface mirror check --surface claude-code --plugin hatsu --source <root> --installed <cache>`
# (zheref/hatsu#122, #289 item 6): the stub answers it with STUB_CLAUDE_CODE and the call is logged.
printf 'ten\n' > "$tree/claude/skills/ten/SKILL.md"
cache="$fixture_root/cache"; cp -R "$tree" "$cache"
run_installed() {
  local name="$1" expected="$2" path="$3" code=0
  export STUB_LOG="$fixture_root/$name.log"; : > "$STUB_LOG"
  out="$(NEN_BIN="$stub" bash "$guard" --installed "$path" "$tree" 2>&1)" || code=$?
  calls="$(cat "$STUB_LOG")"
  [ "$code" -eq "$expected" ] || fail "$name: exit $code, expected $expected. Output: $out"
}
STUB_CLAUDE_CODE=0 run_installed cache-identical 0 "$cache"
expect_in cache-identical "$calls" 'claude-code'
STUB_CLAUDE_CODE=1 run_installed cache-stale 1 "$cache"
expect_in cache-stale "$out" 'differs from the source'
STUB_CLAUDE_CODE=5 run_installed cache-wiring 2 "$cache"
expect_in cache-wiring "$out" 'never read as drift'
# a relative --installed path names the caller's directory, not the root it cds into
export STUB_LOG="$fixture_root/relative.log"; : > "$STUB_LOG"
code=0; out="$(cd "$fixture_root" && NEN_BIN="$stub" bash "$guard" --installed cache2 "$tree" 2>&1)" || code=$?
[ "$code" -eq 0 ] || fail "relative-installed: exit $code, expected 0. Output: $out"
expect_in relative-installed "$out" 'installed plugin cache'
grep -q 'claude-code' "$STUB_LOG" || fail "relative-installed: nen was not asked about the resolved cache: $(cat "$STUB_LOG")"
target_layout="$fixture_root/target/.claude"; mkdir -p "$target_layout/skills"
run_installed target-layout 0 "$target_layout"
expect_in target-layout "$calls" 'claude-code'

echo 'surface-mirror-check-fixture: ok (clean, codex drift checked once, refusal kept, cursor drift checked once, a concrete marker in a mirrored source refused by line before check and regeneration on every source kind (a dot-named skill and a non-.sh hook script included), an unreadable source read as wiring, one root per surface everywhere it is written, a plugin cache compared byte for byte, an unrunnable comparator read as wiring, a relative --installed path resolved)'
