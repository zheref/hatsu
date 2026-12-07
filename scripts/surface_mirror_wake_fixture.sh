#!/usr/bin/env bash
# surface_mirror_wake_fixture.sh -- QA-17 wake-condition assertion for
# .github/workflows/surface-mirror-check.yml.
#
# TEST-ONLY. Nothing installed reads this file; it is not a plugin surface.
#
# WHY IT EXISTS. Hatsu 0.43.0 adds a `paths:` filter to the mirror-drift
# guard's `pull_request_target` trigger, and `.claude-plugin/plugin.json` is
# a generator input: `--manifest` renders its name, version and description
# into surfaces/antigravity/plugin.json (through 0.154.1 `--stamp` wrote that
# version into every marker too; zheref/hatsu#530 retired it). A `paths:` filter is a
# wake condition, and a wake condition that omits an input the guard reads is a
# guard that does not wake for a change it would have failed. QA-17: assert it
# against the LIVE workflow definition, conjunct by conjunct, never by eye.
#
# The expected input set is DERIVED FROM THE GUARD SCRIPT'S OWN DECLARATIONS
# (its SOURCE_DIR / AGENTS_DIR / MODELS_FILE / PERMISSIONS_FILE / HOOKS_FILE /
# RULES_FILE / MANIFEST_FILE assignments) rather than transcribed here, so the
# assertion follows the guard instead of drifting from it.
#
#   bash scripts/surface_mirror_wake_fixture.sh [repo-root]
#
# Exit 0 every assertion held; exit 1 naming each that did not.
set -uo pipefail

root="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
workflow="$root/.github/workflows/surface-mirror-check.yml"
replacement="$root/.github/workflows/surface-mirror-check-pr.yml"
guard="$root/scripts/surface_mirror_check.sh"
fails=0

fail() { printf 'FAIL  %s\n' "$*" >&2; fails=$((fails + 1)); }
pass() { printf 'ok    %s\n' "$*"; }

if [ -f "$workflow" ] && [ -f "$replacement" ]; then
  echo 'expected exactly one surface mirror guard workflow path' >&2
  exit 2
fi
[ -f "$workflow" ] || workflow="$replacement"
[ -f "$workflow" ] || { echo 'no surface mirror guard workflow found' >&2; exit 2; }
[ -f "$guard" ]    || { echo "no such guard: $guard" >&2; exit 2; }

# --- the wake conditions, read live out of the workflow, one at a time -------
wake="$(
  ruby -ryaml -e '
    doc = YAML.safe_load(File.read(ARGV[0]), aliases: true)
    on  = doc["on"] || doc[true]
    pr  = (on || {})["pull_request_target"] || (on || {})["pull_request"] || {}
    job = (doc["jobs"] || {}).fetch("surface-mirror-check", {})
    puts "EVENT=#{(on || {}).keys.sort.join(",")}"
    puts "TYPES=#{Array(pr["types"]).sort.join(",")}"
    puts "PATHS=#{Array(pr["paths"]).join("|")}"
    puts "IF=#{job["if"]}"
    puts "JOBID=surface-mirror-check" if doc.fetch("jobs", {}).key?("surface-mirror-check")
  ' "$workflow"
)" || { echo "could not parse $workflow" >&2; exit 2; }

event="$(printf '%s\n' "$wake" | sed -n 's/^EVENT=//p')"
types="$(printf '%s\n' "$wake" | sed -n 's/^TYPES=//p')"
paths="$(printf '%s\n' "$wake" | sed -n 's/^PATHS=//p')"
job_if="$(printf '%s\n' "$wake" | sed -n 's/^IF=//p')"

# 1 · the event
case "$event" in
  pull_request_target|pull_request) pass "one supported event, $event" ;;
  *) fail "event set is '$event', expected one pull request event" ;;
esac

# 2 · each type, independently
#
# TWO-STEP LANDING, STEP TWO (docs/GATE-CONFIGURATION.md, Hatsu 0.44.0 /
# zheref/hatsu#93 follow-up, zheref/hatsu#94): the LIVE workflow now carries
# the hardened shape -- `ready_for_review` included -- since the validator
# that accepts it is what `main` trusts. So `ready_for_review` is asserted
# PRESENT here.
for t in opened synchronize reopened ready_for_review; do
  case ",$types," in
    *",$t,"*) pass "type '$t' present" ;;
    *)        fail "type '$t' absent from [$types]" ;;
  esac
done

# 3 · each `if:` conjunct, independently. The draft-skip conjunct has now
# landed alongside the trigger flip above -- see the two-step-landing note.
for conj in \
  "github.repository == 'zheref/hatsu'" \
  "github.event.pull_request.head.repo.full_name == github.repository" \
  "github.event.pull_request.draft == false"
do
  case "$job_if" in
    *"$conj"*) pass "if-conjunct present: $conj" ;;
    *)         fail "if-conjunct MISSING: $conj  (if: $job_if)" ;;
  esac
done

declared_inputs="$(
  grep -E '^(SOURCE_DIR|AGENTS_DIR|MODELS_FILE|PERMISSIONS_FILE|HOOKS_FILE|RULES_FILE|MANIFEST_FILE)="' "$guard" \
    | sed -e 's/^[A-Z_]*="//' -e 's/".*$//' \
    | sort -u
)"
[ -n "$declared_inputs" ] || { echo "could not read the guard's declared inputs" >&2; exit 2; }

# A `paths:` glob matches an input when the input is at or under it. GitHub's
# `**` spans directories; a bare directory prefix behaves the same way here.
# An EMPTY glob list (no `paths:` filter at all) covers every input: the job
# wakes on every pull request.
path_covered() {
  local input="$1" glob
  [ -n "$paths" ] || return 0
  local IFS='|'
  for glob in $paths; do
    [ -n "$glob" ] || continue
    case "$glob" in
      */\*\*) [ "${input#"${glob%\*\*}"}" != "$input" ] && return 0 ;;
      *\*)    [ "${input#"${glob%\*}"}"  != "$input" ] && return 0 ;;
      *)      [ "$input" = "$glob" ] && return 0
              [ "${input#"$glob"/}" != "$input" ] && return 0 ;;
    esac
  done
  return 1
}

# 4 · the paths filter must cover every input the guard declares it reads --
#     UNLESS there is no filter at all, in which case the job wakes on EVERY
#     pull request and trivially covers all of them (Hatsu 0.44.0: a required
#     context cannot carry a `paths:` filter without deadlocking a PR that
#     misses every listed path, so surface-mirror-check now carries none).
if [ -z "$paths" ]; then
  pass "no paths filter on surface-mirror-check -- wakes on every PR, which trivially covers every guard input"
else
  while IFS= read -r input; do
    [ -n "$input" ] || continue
    if path_covered "$input"; then
      pass "paths filter covers guard input '$input'"
    else
      fail "paths filter does NOT cover guard input '$input' -- a PR changing only this file does not wake surface-mirror-check, and the guard's own output would have reported drift"
    fi
  done <<EOF
$declared_inputs
EOF
fi

# 5 · the generated tree itself, so a hand-edited mirror still wakes the guard
#     (trivially true when there is no filter at all -- see path_covered).
path_covered "surfaces/codex/aka/SKILL.md" \
  && pass "paths filter covers the generated tree (surfaces/**)" \
  || fail "paths filter does not cover surfaces/**"

# 6 · the AUTO-REGENERATOR's own wake condition. surface-mirror-regenerate.yml
#     is what repairs the drift the check reports, and it carries the same
#     `paths:` list on `push: branches: [main]`. A file that wakes neither is a
#     file whose drift is never reported AND never repaired.
#
#     TWO-STEP LANDING, STEP TWO: this workflow is now LIVE, installed at
#     `.github/workflows/surface-mirror-regenerate.yml` (docs/GATE-
#     CONFIGURATION.md, zheref/hatsu#93 follow-up). Assert it lives there --
#     a copy left behind at `templates/` is itself a fixture failure, not a
#     fallback to accept.
regen="$root/.github/workflows/surface-mirror-regenerate.yml"
if [ -f "$root/templates/surface-mirror-regenerate.yml" ]; then
  fail "templates/surface-mirror-regenerate.yml still present -- the regenerator should live only at .github/workflows/surface-mirror-regenerate.yml now"
fi
if [ -f "$regen" ]; then
  pass "surface-mirror-regenerate.yml lives under .github/workflows"
  paths="$(
    ruby -ryaml -e '
      doc = YAML.safe_load(File.read(ARGV[0]), aliases: true)
      on  = doc["on"] || doc[true]
      pu  = (on || {})["push"] || {}
      print Array(pu["paths"]).join("|")
    ' "$regen"
  )"
  while IFS= read -r input; do
    [ -n "$input" ] || continue
    if path_covered "$input"; then
      pass "regenerate paths cover guard input '$input'"
    else
      fail "regenerate paths do NOT cover guard input '$input' -- a push to main changing only this file neither reports nor repairs the drift it causes"
    fi
  done <<EOF2
$declared_inputs
EOF2
else
  fail "no surface-mirror-regenerate.yml under .github/workflows to assert"
fi

if [ "$fails" -ne 0 ]; then
  printf '\nsurface-mirror-wake: %s assertion(s) failed\n' "$fails" >&2
  exit 1
fi
printf '\nsurface-mirror-wake: every wake conjunct asserted\n'
