#!/bin/sh
# stop-bell.sh — jutaisho's rungs 2 and 3, rung by the harness rather than by a skill.
#
# WHAT THIS IS
# A Claude Code `Stop` hook (see hooks/hooks.json) — and, mirrored, a Codex
# `Stop`, a Grok Build `stop` and an Antigravity `Stop` hook. It fires when the
# model finishes a turn, reads every unrung stop marker, raises an OS
# notification carrying the ask and the report link and plays a sound, ONCE
# PER GATE, then clears that marker alone.
#
# It is NOT a nen-owned step and never will be. The whole point of a bell is
# that it rings when the model has stopped talking, which is exactly when no
# skill is running to ring it. `nen stop --mark` writes the marker; `nen stop
# clear` consumes it where no hook is installed.
#
# STAYS POSIX SH, A RECORDED BC-11 EXEMPTION (docs/ROSTER.md HR-384, zheref/hatsu#556). Its deadline
# loop and its rung verdicts are what BC-11 gives TypeScript, but the hook runs on an installed host
# where only nen, git and gh are guaranteed (docs/WORKFLOW.md section 6), so no node is there to run a
# port. scripts/bell_notify.sh, the in-session fallback, holds the same exemption.
#
# ONE MARKER PER GATE (zheref/hatsu#453; nen > 0.26.0, zheref/nen#513). Every
# `--mark` also writes `<git-common-dir>/.nen/marks/<effort>/<gate>.json`
# (marker contract v0.3), so seven efforts reaching seven gates leave seven
# markers instead of one file overwritten six times. This hook reads them
# through `nen stop list --json`, rings each one, and clears each with
# `nen stop clear --gate <g> [--effort <id>]`, which removes that gate's
# marker and, when it records the same stop, the single file — never another
# gate's. A nen without `stop list` (0.26.0 and before) falls back to the
# single file, consumed with bare `nen stop clear` (`rm -f` only where no nen
# runs at all), so a hook upgrade never needs a nen upgrade first.
#
# THE MARKER — nen.stop.mark/v0.1, v0.2 or v0.3, written by `nen stop --mark` (nen 1.0
# writes nen.stop.mark/v1, the /v0.3 shape renamed; this hook reads the keys
# below, never the id, so any of them rings)
#   { "contract": "nen.stop.mark/v0.2", "who": "kurapika", "gate": "G5",
#     "notified": true, "at": "<ISO-8601>",
#     "title": "<one line>", "body": "<the ask>", "reportUrl": "<url>",
#     "options": [ ... ], "proposedIssue": { ... } }
# v0.1 carries the first five keys only. This hook reads `gate`, `title`,
# `body` and `reportUrl`; a v0.1 marker rings with a generic title. The older
# `hatsu.stop-marker/v0.1` shape (v0.38.0 and before; no writer is left, so it is a retired id with no `/v1`
# alias) carried the same three strings under the same names and still rings: under a nen 1.0 listing it sits in
# `unreadable[]`, so the single-file branch below reads it by its exact id. Freshness is the FILE's mtime,
# not `at`: comparing a timestamp in a string needs a date parser, and the
# mtime is the same fact without one.
#
# STALENESS. A per-gate marker is never stale: it stands until it rings. An
# idle batch's orchestrator turn can span hours, so the Stop hook may first
# fire long after a gate was marked, and a ten-minute window would clear
# every earlier gate unrung — the case one marker per gate exists for
# (zheref/hatsu#453 AC-2; HA-PR-#463 review). Only the single-file fallback
# keeps the ten-minute window, because that file is overwritten by the next
# stop and a stale one describes a stop that has already been replaced.
#
# RUNGS
# `notifications.rungs` in the repository's nen/workflow.json decides which of
# the two this rings. A rung absent from the list is not rung. NO DECLARATION —
# no workflow.json, or no `rungs` key in it — means both. An EMPTY DECLARED
# list rings nothing. `HATSU_ATTENTION=off` in the environment rings nothing
# on any host and still consumes the marker (the frozen <reference-repo>'s own
# switch, kept under Hatsu's name).
#
# PLATFORMS — macOS is verified live; Linux and Windows are PORTED from the
# frozen <reference-repo>'s scripts/attention_signal.sh (2026-09-19) and are UNTESTED on a
# host until one runs them. Each rung fails open on its own:
#   macOS    rung 2 osascript (values passed as argv, never spliced into the
#            script text), rung 3 afplay <sound>.aiff; on macOS and Linux each
#            tool runs under `bounded`'s deadline (zheref/hatsu#516)
#   Linux    rung 2 notify-send, rung 3 paplay the freedesktop 'complete' sound
#   Windows  rung 2 powershell BurntToast then a NotifyIcon balloon (values
#            reach the script as environment variables), rung 3 [console]::beep
# A host with none of a rung's tools skips that rung and still consumes the
# marker. A terminal BEL is the floor when no sound tool exists.
#
# WHY IT NO-OPS SO EAGERLY
# A Stop hook runs after EVERY turn. Absence of the marker and staleness of the
# marker are each a silent exit 0. This hook never blocks a stop and never
# writes to stdout.
#
# NO jq. Hatsu's installed path is one binary plus git and gh (README, 'On the
# installed plugin path'), so the JSON here is read with sed. Values are
# sanitised to the characters a notification can carry.

payload=$(cat 2>/dev/null || :)

# json_str PAYLOAD KEY — the first string value of KEY, or nothing. Used on
# the harness payload, whose keys are top-level.
json_str() {
  printf '%s\n' "$1" | sed -n "s/.*\"$2\"[[:space:]]*:[[:space:]]*\"\\([^\"]*\\)\".*/\\1/p" | head -n 1
}
# marker_str DOCUMENT KEY — a TOP-LEVEL string of the marker: nen writes the
# marker pretty-printed with two-space indentation, so a top-level key is the
# one on a line that starts with exactly two spaces. Anchoring there is what
# keeps `proposedIssue.title` (deeper) from being read as the stop's title
# (review finding on zheref/hatsu#85).
marker_str() {
  printf '%s\n' "$1" | sed -n "s/^  \"$2\"[[:space:]]*:[[:space:]]*\"\\([^\"]*\\)\".*/\\1/p" | head -n 1
}
# Decode the JSON escapes a notification can show as a space, then strip the
# characters a title cannot carry, then bound the length.
sanitize() { printf '%s' "$1" | sed 's/\\[nt]/ /g' | tr -d '"\\' | tr -d '\n' | cut -c1-240; }

cwd=$(json_str "$payload" cwd)
[ -n "$cwd" ] || cwd=$(json_str "$payload" Cwd)
if [ -z "$cwd" ] || [ ! -d "$cwd" ]; then
  ws=$(printf '%s\n' "$payload" | sed -n 's/.*"workspacePaths"[[:space:]]*:[[:space:]]*\[[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)
  [ -n "$ws" ] && cwd=$ws
fi
[ -n "$cwd" ] || cwd=$PWD
[ -d "$cwd" ] || exit 0

# --- policy: which rungs, which sound ---------------------------------------
root=$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null || printf '%s' "$cwd")
workflow="$root/nen/workflow.json"

rungs=""
rungs_declared=0
sound="Glass"
if [ -f "$workflow" ]; then
  if grep -q '"rungs"[[:space:]]*:[[:space:]]*\[' "$workflow" 2>/dev/null; then
    rungs_declared=1
    rungs=$(sed -n 's/.*"rungs"[[:space:]]*:[[:space:]]*\[\([^]]*\)\].*/\1/p' "$workflow" | head -n 1)
  fi
  from_file=$(sed -n 's/.*"sound"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$workflow" | head -n 1)
  [ -n "$from_file" ] && sound=$from_file
fi
sound=$(printf '%s' "$sound" | tr -cd 'A-Za-z0-9_-')
[ -n "$sound" ] || sound="Glass"

rings() {
  [ "$rungs_declared" -eq 1 ] || return 0
  case "$rungs" in
    *"\"$1\""*) return 0 ;;
    *) return 1 ;;
  esac
}

subtitle=$(sanitize "$(basename "$root")")
os=$(uname -s 2>/dev/null || echo unknown)
case "$os" in
  MINGW*|MSYS*|CYGWIN*) os=Windows ;;
esac

# bounded RUNG ARGV... — one rung's tool (RUNG is os or sound), run as this hook's own background child
# under a finite deadline (zheref/hatsu#516): a hung `osascript` once held the turn for more than five
# minutes and the sound behind it. `HATSU_BELL_DEADLINE` whole seconds, 1 to 5, default 5 (any other value
# reads 5). A watchdog, also this hook's own child, sends TERM to that child's PID at the deadline and KILL a
# second later, by PID only, never a name or a pattern, and only while `ps` still names this hook as that
# PID's parent, so a reaped and recycled PID is never signalled; once the child is reaped the watchdog is
# stopped, its own sleep with it. stdin, stdout and stderr are detached, so nothing left behind holds the
# harness's pipe, and the job status a stopped child leaves is kept off stderr.
# THE WHOLE RUN IS BOUNDED TOO. The harness gives this hook 15 seconds (hooks/hooks.json), and markers ring
# one after another, so a rung that timed out is not tried again for a later marker in the same run (the
# sound still plays once after a hung notification), and no rung starts unless its deadline plus its grace
# second fit in a 12-second budget from the hook's start. A skipped rung returns 125. Every marker is still
# cleared, whatever rang. The exit is otherwise the tool's; a stopped tool reads 137 or 143.
deadline=${HATSU_BELL_DEADLINE:-5}
case "$deadline" in [1-5]) ;; *) deadline=5 ;; esac
budget=12
hook_pid=$$
run_start=$(date +%s 2>/dev/null || echo 0)
hung_os=0; hung_sound=0; b_child=""; b_watch=""; rows=""
# owned — is $b_child still this hook's own child? Where no `ps` runs, the PID is trusted as before.
owned() {
  command -v ps >/dev/null 2>&1 || return 0
  [ "$(ps -o ppid= -p "$b_child" 2>/dev/null | tr -d ' ')" = "$hook_pid" ]
}
bounded() {
  b_rung=$1; shift
  case "$b_rung" in
    os) [ "$hung_os" -eq 0 ] || return 125 ;;
    *) [ "$hung_sound" -eq 0 ] || return 125 ;;
  esac
  now=$(date +%s 2>/dev/null || echo 0)
  [ $((now - run_start + deadline + 1)) -le "$budget" ] || return 125
  "$@" </dev/null >/dev/null 2>&1 &
  b_child=$!
  (
    s=""
    trap '[ -n "$s" ] && kill "$s" 2>/dev/null; exit 0' TERM
    sleep "$deadline" & s=$!; wait "$s"; s=""
    owned && kill -TERM "$b_child" 2>/dev/null
    sleep 1 & s=$!; wait "$s"; s=""
    owned && kill -KILL "$b_child" 2>/dev/null
  ) </dev/null >/dev/null 2>&1 &
  b_watch=$!
  { wait "$b_child"; } 2>/dev/null; b_rc=$?
  kill -TERM "$b_watch" 2>/dev/null; { wait "$b_watch"; } 2>/dev/null
  b_child=""; b_watch=""
  case "$b_rc" in
    137|143) if [ "$b_rung" = os ]; then hung_os=1; else hung_sound=1; fi ;;
  esac
  return "$b_rc"
}
# Killed by the harness's timeout or a signal: stop this run's own watchdog and child, drop the row file.
bell_cleanup() {
  [ -n "$b_watch" ] && kill -TERM "$b_watch" 2>/dev/null
  [ -n "$b_child" ] && owned && kill -TERM "$b_child" 2>/dev/null
  [ -n "$rows" ] && rm -f "$rows"
}
trap bell_cleanup EXIT
trap 'exit 0' INT TERM HUP

# ring DOCUMENT — rungs 2 and 3 for one marker's text.
ring() {
  gate=$(sanitize "$(marker_str "$1" gate)")
  title=$(sanitize "$(marker_str "$1" title)")
  body=$(sanitize "$(marker_str "$1" body)")
  report=$(sanitize "$(marker_str "$1" reportUrl)")
  [ -n "$gate" ] || gate="stop"
  [ -n "$title" ] || title="A decision is waiting."
  message="$body"
  [ -n "$report" ] && message="${message:+$message — }report: $report"
  [ -n "$message" ] || message="Open the session."

  # --- rung 2: the OS notification ------------------------------------------
  if rings os; then
    case "$os" in
      Darwin)
        if command -v osascript >/dev/null 2>&1; then
          # `on run argv` makes the values ARGUMENTS, never script text.
          bounded os osascript \
            -e "on run argv" \
            -e "display notification (item 2 of argv) with title (item 1 of argv) subtitle (item 3 of argv)" \
            -e "end run" "Hatsu — $gate: $title" "$message" "$subtitle" || :
        fi
        ;;
      Linux)
        if command -v notify-send >/dev/null 2>&1; then
          bounded os notify-send -- "Hatsu — $gate: $title" "$message" || :
        fi
        ;;
      Windows)
        if command -v powershell.exe >/dev/null 2>&1; then
          HATSU_ATTENTION_TITLE="Hatsu — $gate: $title" HATSU_ATTENTION_MESSAGE="$message" \
          powershell.exe -NoProfile -NonInteractive -Command \
            'if (Get-Module -ListAvailable -Name BurntToast) { Import-Module BurntToast -ErrorAction Stop; New-BurntToastNotification -Text $env:HATSU_ATTENTION_TITLE, $env:HATSU_ATTENTION_MESSAGE; exit 0 } else { Add-Type -AssemblyName System.Windows.Forms; Add-Type -AssemblyName System.Drawing; $n = New-Object System.Windows.Forms.NotifyIcon; $n.Icon = [System.Drawing.SystemIcons]::Information; $n.Visible = $true; $n.ShowBalloonTip(10000, $env:HATSU_ATTENTION_TITLE, $env:HATSU_ATTENTION_MESSAGE, [System.Windows.Forms.ToolTipIcon]::Info); Start-Sleep -Milliseconds 1500; $n.Dispose() }' \
            >/dev/null 2>&1 || :
        fi
        ;;
    esac
  fi

  # --- rung 3: the sound ----------------------------------------------------
  if rings sound; then
    rang=0
    case "$os" in
      Darwin)
        sound_file="/System/Library/Sounds/$sound.aiff"
        [ -f "$sound_file" ] || sound_file="/System/Library/Sounds/Glass.aiff"
        if command -v afplay >/dev/null 2>&1 && [ -f "$sound_file" ]; then
          bounded sound afplay "$sound_file" && rang=1
        fi
        ;;
      Linux)
        if command -v paplay >/dev/null 2>&1 && [ -f /usr/share/sounds/freedesktop/stereo/complete.oga ]; then
          bounded sound paplay /usr/share/sounds/freedesktop/stereo/complete.oga && rang=1
        fi
        ;;
      Windows)
        if command -v powershell.exe >/dev/null 2>&1; then
          powershell.exe -NoProfile -NonInteractive -Command '[console]::beep(880,250); [console]::beep(660,250)' >/dev/null 2>&1 && rang=1
        fi
        ;;
    esac
    [ "$rang" -eq 1 ] || printf '\a' >&2
  fi
}

# fresh PATH — modified in the last ten minutes. Freshness is the FILE's mtime.
fresh() { [ -n "$(find "$1" -mmin -10 2>/dev/null)" ]; }

single="$cwd/.nen/last-stop.json"
# The common dir: `--path-format=absolute` needs git 2.31; older git prints the
# path relative to $cwd, resolved here. Outside git, nen writes the markers
# under the checkout itself (`<repo>/.nen/marks`).
common=$(git -C "$cwd" rev-parse --path-format=absolute --git-common-dir 2>/dev/null || :)
if [ -z "$common" ]; then
  common=$(git -C "$cwd" rev-parse --git-common-dir 2>/dev/null || :)
  case "$common" in
    ""|/*) ;;
    *) common=$(cd "$cwd" && cd "$common" 2>/dev/null && pwd -P || :) ;;
  esac
fi
if [ -n "$common" ]; then
  marks_dir="$common/.nen/marks"
else
  marks_dir="$cwd/.nen/marks"
fi
has_marks=0
if [ -n "$marks_dir" ] && [ -d "$marks_dir" ] && [ -n "$(find "$marks_dir" -mindepth 2 -name '*.json' -type f 2>/dev/null | head -n 1)" ]; then
  has_marks=1
fi
# Nothing to ring: the common case after every turn, and the cheapest exit.
[ -f "$single" ] || [ "$has_marks" -eq 1 ] || exit 0

have_nen=0
command -v nen >/dev/null 2>&1 && have_nen=1

# Does nen's listing carry ONE `unreadable[]` row that is the single file AND whose reason is, in full, nen's
# contract-mismatch verdict for the retired `hatsu.stop-marker/v0.1` root id? nen prints
#   contract is "hatsu.stop-marker/v0.1"; expected 'nen.stop.mark/v1' or a supported legacy marker
# for exactly that case (src/stop/marker.ts), and a DIFFERENT reason can still carry the same words: a malformed
# /v1 marker's `unexpected key(s) ...` diagnostic echoes key names verbatim. So the whole reason must equal that
# sentence, never contain it. Both strings are JSON-decoded first (\" \\ \/ and \u00XX), and the paths are
# normalised (duplicate slashes collapsed, trailing slash dropped), because nen prints the path JSON-escaped and a
# trailing-slash cwd gives `//` here. The pair is judged per row, so one row's path never meets another's reason.
retired_unreadable() {
  printf '%s\n' "$listing" | sed -n '/"unreadable"[[:space:]]*:/,$p' | awk -v want="$single" '
    function decode(t,    out, c, n, hex, hi, lo) {
      out = ""
      while (length(t) > 0) {
        c = substr(t, 1, 1)
        if (c != "\\") { out = out c; t = substr(t, 2); continue }
        n = substr(t, 2, 1)
        if (n == "u" && length(t) >= 6) {
          hex = substr(t, 3, 4)
          if (hex ~ /^00[0-7][0-9a-fA-F]$/) {
            hi = index("0123456789abcdef", tolower(substr(hex, 3, 1))) - 1
            lo = index("0123456789abcdef", tolower(substr(hex, 4, 1))) - 1
            out = out sprintf("%c", hi * 16 + lo); t = substr(t, 7); continue
          }
          out = out "\\u"; t = substr(t, 3); continue
        }
        if (n == "n") { out = out "\n" } else if (n == "t") { out = out "\t" } else { out = out n }
        t = substr(t, 3)
      }
      return out
    }
    function norm(t) { gsub(/\/+/, "/", t); if (length(t) > 1) sub(/\/$/, "", t); return t }
    function field(line,    v) { v = line; sub(/^[^:]*:[[:space:]]*"/, "", v); sub(/",?[[:space:]]*$/, "", v); return decode(v) }
    BEGIN { retired = "contract is \"hatsu.stop-marker/v0.1\"; expected \047nen.stop.mark/v1\047 or a supported legacy marker"; wantn = norm(want) }
    /^[[:space:]]*"path"[[:space:]]*:/   { path = norm(field($0)); havepath = 1 }
    /^[[:space:]]*"reason"[[:space:]]*:/ { reason = field($0); havereason = 1 }
    /^[[:space:]]*},?[[:space:]]*$/ { if (havepath && havereason && path == wantn && reason == retired) found = 1; havepath = 0; havereason = 0 }
    END { exit found ? 0 : 1 }'
}

# The single file `.nen/last-stop.json`: consumed whatever happens, rung only when attention is on and the
# file is fresh (the ten-minute window). The fallback below and the retired-id branch of the listing share it.
ring_single_file() {
  consume() {
    if [ "$have_nen" -eq 1 ] && nen stop clear --repo "$cwd" >/dev/null 2>&1; then
      return 0
    fi
    rm -f "$single"
  }
  if ! fresh "$single"; then
    consume
    return 0
  fi
  if [ "${HATSU_ATTENTION:-on}" = "off" ]; then
    consume
    return 0
  fi
  ring "$(cat "$single" 2>/dev/null || :)"
  consume
  return 0
}

# --- the per-gate markers, through nen ---------------------------------------
listing=""
if [ "$have_nen" -eq 1 ]; then
  listing=$(nen stop list --repo "$cwd" --json 2>/dev/null || :)
fi
# Only the top-level key selects the listing: nen prints it two spaces deep, one line of its own, and every
# mark row's own `contract` sits deeper, so a row can never pass for the listing's id.
nl='
'
case "$listing" in
  *"$nl"'  "contract": "nen.stop.list/v0.1"'* | *"$nl"'  "contract": "nen.stop.list/v1"'*)
    # nen 1.0 moves every nen.*/v0.x id to /v1 (HATSU-W15); either id is the same listing.
    # Each listed marker's path and source, in order (oldest first); `unreadable`
    # rows are never rung and never cleared — nen names them on its own exit 1.
    rows=$(mktemp "${TMPDIR:-/tmp}/hatsu-stop-bell.XXXXXX" 2>/dev/null) || exit 0
    printf '%s\n' "$listing" | sed -n '/"marks"[[:space:]]*:/,/"unreadable"[[:space:]]*:/p' \
      | sed -n -e 's/^      "source": "\([^"]*\)".*/source \1/p' -e 's/^      "path": "\([^"]*\)".*/path \1/p' > "$rows" 2>/dev/null || :
    source_kind=""
    single_done=0
    while IFS= read -r line; do
      case "$line" in
        "source "*) source_kind=${line#source }; continue ;;
        "path "*) path=${line#path } ;;
        *) continue ;;
      esac
      [ -f "$path" ] || continue
      [ "$path" = "$single" ] && single_done=1
      document=$(cat "$path" 2>/dev/null || :)
      if [ "$source_kind" = "legacy" ]; then
        set -- stop clear --repo "$cwd"
      else
        m_gate=$(marker_str "$document" gate)
        m_effort=$(marker_str "$document" effort)
        if [ -n "$m_effort" ]; then
          set -- stop clear --gate "${m_gate:-none}" --effort "$m_effort" --repo "$cwd"
        else
          set -- stop clear --gate "${m_gate:-none}" --repo "$cwd"
        fi
      fi
      # A per-gate marker rings whatever its age; the legacy single file keeps
      # its ten-minute window (STALENESS above).
      if [ "${HATSU_ATTENTION:-on}" != "off" ] && { [ "$source_kind" != "legacy" ] || fresh "$path"; }; then
        ring "$document"
      fi
      # Consumed whatever rang — including when nothing could.
      nen "$@" >/dev/null 2>&1 || :
    done < "$rows"
    rm -f "$rows"
    # nen 1.0 files the retired `hatsu.stop-marker/v0.1` document under `unreadable[]` and still prints this
    # listing, so a fresh marker of that exact id at the single-file path would be left behind unrung. nen's own
    # parser verdict is what selects it: an `unreadable[]` row whose path is the single file and whose reason
    # names that retired contract (the marker's own text is never searched, so a nested `contract` key cannot
    # pass for the root one). It rings with the same freshness window and attention setting as the fallback and
    # is consumed. A marker nen did read was consumed above, so nothing rings twice; every other unreadable
    # document is left untouched.
    if [ "$single_done" -eq 0 ] && [ -f "$single" ] && retired_unreadable; then
      ring_single_file
    fi
    exit 0
    ;;
esac

# --- the fallback: the single file only (a nen without `stop list`, or a ------
# listing whose contract id this hook does not know: per-gate markers unread) -
[ -f "$single" ] || exit 0
ring_single_file
exit 0
