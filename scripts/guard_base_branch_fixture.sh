#!/usr/bin/env bash
# guard_base_branch_fixture.sh — lifecycle-mode cases for hooks/guard-base-branch.sh.
#
# Proves:
#   mvp-local + non-force `git push origin <trunk>` is allowed (exit 0)
#   mvp-local + force / --force-with-lease / -f trunk push is blocked (exit 2)
#   production, mvp-vibe, and unset/missing lifecycle.mode still block a trunk push
#   a commit on trunk stays blocked in every mode
#
# Invoked by hand or from the permissions-pack-guard lane; exits 0 only if every
# assertion holds.

set -euo pipefail
LC_ALL=C

script_dir="$(CDPATH='' cd -- "$(dirname -- "$0")" >/dev/null 2>&1 && pwd -P)"
hatsu_root="$(CDPATH='' cd -- "$script_dir/.." >/dev/null 2>&1 && pwd -P)"
guard="$hatsu_root/hooks/guard-base-branch.sh"
fixture_root="$(mktemp -d "${TMPDIR:-/tmp}/hatsu-guard-base.XXXXXX")"
fixture_root="$(CDPATH='' cd -- "$fixture_root" && pwd -P)"
trap 'rm -rf "$fixture_root"' EXIT

fail() {
  echo "guard-base-branch-fixture: $*" >&2
  exit 1
}

[ -f "$guard" ] || fail "missing $guard"

make_repo() {
  # $1 = directory, $2 = lifecycle.mode or empty to omit the lifecycle block
  local dir=$1
  local mode=${2-}
  mkdir -p "$dir/nen"
  git -C "$dir" init -q
  git -C "$dir" config user.email fixture@hatsu.test
  git -C "$dir" config user.name "Hatsu Fixture"
  git -C "$dir" checkout -q -b main
  if [ -n "$mode" ]; then
    cat > "$dir/nen/workflow.json" <<EOF
{"branch":{"base":"main"},"lifecycle":{"mode":"$mode"}}
EOF
  else
    cat > "$dir/nen/workflow.json" <<'EOF'
{"branch":{"base":"main"}}
EOF
  fi
  git -C "$dir" add -A
  git -C "$dir" commit -q -m init
}

run_guard() {
  # $1 = cwd, $2 = command; prints exit code
  local cwd=$1
  local cmd=$2
  local payload
  payload=$(printf '{"cwd":"%s","tool_input":{"command":"%s"}}' "$cwd" "$cmd")
  set +e
  printf '%s\n' "$payload" | sh "$guard" >/dev/null 2>"$fixture_root/stderr"
  local code=$?
  set -e
  printf '%s' "$code"
}

expect() {
  # $1 = label, $2 = cwd, $3 = command, $4 = expected exit
  local label=$1 cwd=$2 cmd=$3 want=$4
  local got
  got=$(run_guard "$cwd" "$cmd")
  if [ "$got" != "$want" ]; then
    echo "stderr: $(cat "$fixture_root/stderr")" >&2
    fail "$label: expected exit $want, got $got for: $cmd"
  fi
  echo "ok    $label -> $got"
}

prod="$fixture_root/production"
vibe="$fixture_root/mvp-vibe"
localm="$fixture_root/mvp-local"
unsetm="$fixture_root/unset"
make_repo "$prod" production
make_repo "$vibe" mvp-vibe
make_repo "$localm" mvp-local
make_repo "$unsetm" ""

# Trunk push stays blocked outside mvp-local.
expect "production trunk push blocked" "$prod" "git push origin main" 2
expect "mvp-vibe trunk push blocked" "$vibe" "git push origin main" 2
expect "unset lifecycle trunk push blocked" "$unsetm" "git push origin main" 2
expect "production HEAD:main blocked" "$prod" "git push origin HEAD:main" 2

# mvp-local allows a non-force trunk push, including the Killua spelling.
expect "mvp-local non-force trunk push allowed" "$localm" "git push origin main" 0
expect "mvp-local git push origin trunk allowed" "$localm" "git push origin HEAD:main" 0
expect "mvp-local bare git push on trunk allowed" "$localm" "git push" 0

# Force forms stay blocked in mvp-local.
expect "mvp-local --force trunk push blocked" "$localm" "git push --force origin main" 2
expect "mvp-local -f trunk push blocked" "$localm" "git push -f origin main" 2
expect "mvp-local --force-with-lease trunk push blocked" "$localm" "git push --force-with-lease origin main" 2
expect "mvp-local origin --force trunk push blocked" "$localm" "git push origin --force main" 2
expect "mvp-local +main force refspec blocked" "$localm" "git push origin +main" 2

# Commits on trunk stay blocked in mvp-local.
expect "mvp-local commit on trunk blocked" "$localm" "git commit -m x" 2
expect "production commit on trunk blocked" "$prod" "git commit -m x" 2

# Feature-branch push stays allowed.
git -C "$localm" checkout -q -b feat/x
expect "mvp-local feature push allowed" "$localm" "git push origin feat/x" 0
git -C "$prod" checkout -q -b feat/x
expect "production feature push allowed" "$prod" "git push origin feat/x" 0

# permissions.json: non-force trunk-push deny rows must not unconditionally
# refuse Killua's explicit-yes push; force forms stay denied.
python3 - "$hatsu_root/contracts/permissions.json" <<'PY'
import json, sys
path = sys.argv[1]
data = json.load(open(path))
deny = {(row.get("exe"), row.get("args")) for row in data.get("deny", [])}
blocked_nonforce = [
    ("git", "push origin main"),
    ("git", "push origin HEAD:main"),
    ("git", "push origin main *"),
    ("git", "push origin *:main"),
    ("git", "push origin *:refs/heads/main"),
    ("git", "push * *:main"),
]
for row in blocked_nonforce:
    if row in deny:
        raise SystemExit(f"permissions.json still unconditionally denies {row[0]} {row[1]}")
force_rows = [
    ("git", "push --force *"),
    ("git", "push -f *"),
    ("git", "push --force-with-lease*"),
    ("git", "push origin --force *"),
    ("git", "push origin -f *"),
    ("git", "push origin --force-with-lease*"),
    ("git", "push origin +*"),
]
missing = [row for row in force_rows if row not in deny]
if missing:
    raise SystemExit("permissions.json lost force deny rows: " + ", ".join(f"{a} {b}" for a,b in missing))
print("ok    permissions.json allows non-force trunk push and keeps force denies")
PY

echo "guard-base-branch-fixture: all cases passed"
