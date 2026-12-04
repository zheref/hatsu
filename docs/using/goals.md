# Writing a session goal with a fixed, checkable scope

A session goal is the one thing between an unattended loop and an early stop. This page says how to
write one that a deterministic check can judge against live tracker state, and how to wire that check
to the end of every turn on each surface. It is written against the check's own reference, `nen goal
freeze` and `nen goal check`, merged as zheref/nen#666 at `da985d21`
([usage reference](https://github.com/zheref/nen/blob/da985d21089d8d89cda36b96103482c255237963/docs/USAGE.md),
sections *`nen goal freeze`* and *`nen goal check`*). Where this page and that reference disagree, the
reference is right.

> **Availability.** The verbs are on nen's `main` through zheref/nen#666. The latest nen release at the
> time of writing (2026-12-04), `v0.31.0`, predates it: its `nen goal --help` answers `unknown command
> 'goal'`. Run `nen goal --help` first; a nen that prints the usage has the verbs, one that does not
> needs the release that carries zheref/nen#666. Hatsu enables no goal hook on any surface (the ruling
> on HA#551 is recipe only), so everything below is something you install in your own repository.

## 1 · Why `/goal` alone is not enough

Claude Code's `/goal` judges a condition from what the conversation has surfaced and runs no commands
([Write an effective condition](https://code.claude.com/docs/en/goal), read 2026-11-03). That is the
right tool for a judgement call and the wrong one for a count. Take the goal *"the backlog is cleared"*:

1. The session starts with four open `p1` issues and works them to closed.
2. Reviewing one of them opens a fifth, mid-session.
3. The evaluator reads the conversation, which says the four are closed, and reports the goal met.
4. The session ends with an open issue the goal covered.

Nothing was dishonest. The goal named a target that grew, and the only evidence was the agent's own
account. Two rules close the gap, and the rest of this page is how to follow them:

- **Name a fixed scope**: a set of numbers, or a query whose result is captured once, when the session
  begins.
- **Make it checkable**: a command reads the tracker and returns the verdict, so the agent's account is
  never the evidence.

## 2 · Write the scope down

Pick the form by whether the target can grow while the session runs.

| Your target | Write | Scope while the session runs |
|---|---|---|
| a list you can name now: "close 601 and 604" | a fixed condition (`issues-closed`, `prs-closed`, `prs-merged`) with the numbers | fixed forever; later issues never enter it |
| a set you can only describe: "every open `p1` issue" | a `query-count` condition, **frozen** at session start | the numbers the query returned at freeze time; new matches never enter it |
| a set you can only describe, and you want it re-read each turn | a `query-count` condition, **not frozen** (live) | whatever the query returns now; this is the form that can grow, so use it only where growth is the point |

A mixed target (named numbers plus a described set) is several conditions, one row each, and
`all: true` requires every one. A target no command can count ("the issues were solved well") has no
row here; it is a `/goal` condition (§ 6).

A goal whose scope can grow is written one of two ways, and both state when the scope is captured:

- Name the numbers in the goal definition. Nothing can be added to a list.
- Run `nen goal freeze` once at the start of the session. It resolves each query into item numbers and
  writes a snapshot; every later check reads only those numbers.

`nen goal freeze` is its own command. `nen goal check` never creates a scope, which keeps checking
separate from capturing. Freeze once per session, with that session's id (`$SESSION_ID` below is the host's `session_id`; § 4
shows where it comes from) and a new output path
(`nen goal freeze` refuses to overwrite an existing snapshot), and never on each turn:

```sh
nen goal freeze \
  --spec .nen/goals/backlog.json \
  --session-id "$SESSION_ID" \
  --out ".nen/goals/$SESSION_ID.frozen.json" \
  --json
```

The snapshot records the definition's hash, the session id, the capture time and each item's state.
Freeze exits `0` when it captured and `2` when it could not (a malformed definition, an existing output
file, a search past 1000 results, an incomplete page or a count that changed during pagination, a missing
item); a partial scope is never written.

## 3 · Make it checkable

The goal definition is a strict JSON file, committed in your repository (`.nen/goals/backlog.json` is
the path the examples use). Unknown fields, empty condition lists and malformed values are errors, not
defaults.

```json
{
  "contract": "nen.goal/v1",
  "target": "owner/repo",
  "all": true,
  "conditions": [
    { "kind": "issues-closed", "numbers": [601, 604] }
  ]
}
```

`target` is one `owner/name` on GitHub.com. `all: true` is required: every condition must hold. The
check reads GitHub through your authenticated `gh` and changes nothing: it never closes, labels or
comments on an item.

### The four condition kinds

Each kind has one worked example. Item numbers and queries are illustrations; write your own.

| Kind | Met when | Item type | Fixed or live |
|---|---|---|---|
| `issues-closed` | every listed issue is closed | issues only | fixed |
| `prs-closed` | every listed PR is closed **or merged** | PRs only | fixed |
| `prs-merged` | every listed PR is **merged**; closed unmerged is not met | PRs only | fixed |
| `query-count` | the query's result count satisfies `op` and `value` (live), or every captured item is closed (frozen) | issues and PRs | live, or frozen |

A number of the wrong type (a PR number in `issues-closed`) is an evaluation error, never a quiet miss.
Numbers are unique positive integers. An explicitly empty fixed list is met.

**`issues-closed`**: close two named issues.

```json
{ "kind": "issues-closed", "numbers": [601, 604] }
```

**`prs-closed`**: a PR must be out of the way, merged or abandoned.

```json
{ "kind": "prs-closed", "numbers": [610] }
```

**`prs-merged`**: a PR must have landed. Where the session may not merge its own PR (a Hatsu delivery session stops at the human gate,
[`docs/ROSTER.md`](../ROSTER.md)), a hook-gated
`prs-merged` goal over one waits on the maintainer and ends through the unchanged-evidence guard (§ 5).
`prs-closed` is also met by closing a PR without merging it, so it names a different goal.

```json
{ "kind": "prs-merged", "numbers": [612] }
```

**`query-count`**: no open `p1` issue remains. `op` is `==`, `<=` or `<`; `value` is a nonnegative
integer; the query is GitHub issue-search syntax for the target repository only.

```json
{ "kind": "query-count", "query": "is:issue is:open label:p1", "op": "==", "value": 0 }
```

A query may not carry `repo:`, `org:`, `user:` or `OR` (in any case, so a bare word `or` is refused too);
the check refuses them rather than count a different repository or a second search.

**A frozen `query-count` is stricter than its threshold.** Live, `op` and `value` decide. Frozen, the
check requires **every item the query returned at freeze time** to be closed, whatever `value` says, so
`"op": "<=", "value": 2` does not let two captured items stay open. Write the threshold you mean for the
live form and read the frozen form as "all of these".

### What a check returns

`--json` prints one object. Success carries `contract` (`nen.goal-check/v1`), `verdict`, `target`,
`scope` (`fixed`, `live` or `frozen`), `readAt`, `frozenAt`, `conditions` and a `fingerprint`. Each
condition carries `kind`, `met`, `items`, `count` and `unmet`, and each item its `number`, `kind`,
`state`, `url` and `closedAt`. `unmet` is the list of numbers still holding the goal open: the names a
reader acts on.

| Verdict | CLI exit | Meaning | What the reader sees |
|---|---|---|---|
| `met` | `0` | every condition holds | the object, with empty `unmet` lists |
| `not-met` | `1` | at least one condition does not hold | the object, each failing condition's `unmet` names the items holding it open: open items, PRs not merged for `prs-merged`, and for a live `query-count` every item the query returned (a live `query-count` that fails on too few results has an empty list) |
| `error` | `2` | the check could not evaluate: a malformed definition, a changed definition, a missing snapshot, a session mismatch, an unreadable or partial tracker result | an object with `contract`, `verdict` `error`, `readAt` and `error` (the reason); there is no `scope` or `conditions` |

`error` is never `met`. A check that could not read the tracker says so; it does not pass. An exit `2`
with no JSON object is a usage refusal (an unknown option, or a nen without the verbs, § 4), never an
evaluation and never a pass.

## 4 · Wire the end-of-turn check

`nen goal check --hook <mode>` is an adapter for a surface's turn-end hook. It reads the hook's JSON on
stdin and **always exits `0` once invoked**, whatever the verdict:

- `met` allows stopping.
- `not-met` blocks the stop and hands the agent a reason that names each unmet item.
- an evaluation error allows stopping with a visible message. It fails open, and it never reports the
  goal met.

That guarantee starts once the adapter is invoked. The reference leaves errors before family dispatch
and hook timeouts to the host, and a nen without the `goal` verb is one: on nen `0.31.0`,
`nen goal check ... --hook claude-code` exits `2` with a usage error. A host reads that exit by its own
rule, and the Claude Code and Codex hook references treat exit `2` on `Stop` as keep working, so a hook
installed on a nen that lacks the verbs can hold every stop until the host's own cap. Run `nen goal --help` and the test
invocation in the checklist before installing any hook.

Three modes exist: `claude-code`, `codex` and `cursor`. They are protocol-tested adapters; the nen
reference does not claim end-to-end validation on a live host. The hook is yours to install: nen and
Hatsu enable none, and `hooks/hooks.json` in this plugin is unchanged. Hatsu's own `Stop` bell stays
where it is, beside yours.

For a **frozen** goal, a session-start step reads the host's session id, runs `nen goal freeze` once
with that id and a session-specific output file. The `Stop` command is then a small wrapper that reads
the session id from the hook's stdin, derives the same session-specific file, and runs
`nen goal check --spec <spec> --frozen <file> --hook <mode>` with that stdin. In hook mode the adapter
takes the session from stdin (`session_id`, or `conversation_id` on Cursor), not from `--session-id`;
a snapshot from another session, or a definition that changed since the freeze, is an `error`. A static
command string cannot name a per-session file, which is why the wrapper exists. For a **live or fixed**
goal, the `Stop` command needs only `--spec`.

For a frozen goal, two small scripts carry the session id. The example is for Claude Code, whose hook
input carries `session_id` on stdin; it uses `jq`, and it is untested on a live host. A `SessionStart`
command runs `.nen/goals/freeze-session.sh`:

```sh
#!/bin/sh
# Capture the scope once per session id; a resumed session keeps its snapshot.
id=$(jq -r .session_id)
out=".nen/goals/$id.frozen.json"
[ -e "$out" ] || nen goal freeze --spec .nen/goals/backlog.json --session-id "$id" --out "$out" --json
```

and the `Stop` command runs `.nen/goals/check-session.sh`:

```sh
#!/bin/sh
payload=$(cat)
id=$(printf '%s' "$payload" | jq -r .session_id)
printf '%s' "$payload" | nen goal check --spec .nen/goals/backlog.json \
  --frozen ".nen/goals/$id.frozen.json" --hook claude-code
```

Register the first under `SessionStart` and the second under `Stop` in `.claude/settings.json`, in the
same `command` shape as the example below.

A freeze that exits `2` leaves no snapshot, and the check then reports an `error` and allows the stop
visibly. An existing snapshot is kept, because freeze refuses to overwrite one and the snapshot already
names this session.

### Claude Code

Add a `Stop` command to the repository's `.claude/settings.json` (or `settings.local.json` to keep it
off the team):

```json
{
  "hooks": {
    "Stop": [{ "hooks": [{
      "type": "command",
      "command": "nen goal check --spec .nen/goals/backlog.json --hook claude-code",
      "timeout": 60
    }] }]
  }
}
```

A not-met goal returns `decision: block` with the reason, and Claude Code continues. Reference:
[Stop hook](https://code.claude.com/docs/en/hooks#stop).

### Codex

Add the same shape to `.codex/hooks.json` with `--hook codex` (the nesting is the one Hatsu's own
generated Codex hooks file uses; the nen reference gives the file name and the protocol only, so the
shape is unverified on a live host). With the Hatsu **plugin** install, which `codex.md` § 2 documents,
Hatsu places no `.codex/hooks.json` in your repository and the file is yours. A legacy Hatsu placement
copies a generated, marked `.codex/hooks.json` that the next `surface_bootstrap.sh --install-all`
replaces, which would drop your entry and leave the session with no check; on that placement this
wiring is unverified:

```json
{
  "hooks": {
    "Stop": [{ "hooks": [{
      "type": "command",
      "command": "nen goal check --spec .nen/goals/backlog.json --hook codex",
      "timeout": 60
    }] }]
  }
}
```

Review and trust the new command once in `/hooks`; Codex never trusts a hook by itself, and an untrusted
project skips every `.codex/` layer ([Codex](codex.md) § 3). Reference:
[Codex hooks](https://learn.chatgpt.com/docs/hooks).

### Cursor

Add a `stop` entry to `.cursor/hooks.json` (`version: 1`) with `--hook cursor`. **On a workspace Hatsu has
adopted, that file is a symlink into the checkout's generated mirror**
(`surfaces/cursor/hooks.json`, placed by `surface_bootstrap.sh --install-all` at every session start),
so editing it edits the mirror for every repository the checkout serves and the next update reverts it.
Where Hatsu places that link, this wiring is unverified; use it only in a workspace whose `.cursor/hooks.json`
is your own file:

```json
{
  "version": 1,
  "hooks": {
    "stop": [{ "command": "nen goal check --spec .nen/goals/backlog.json --hook cursor" }]
  }
}
```

`--hook cursor` reads `conversation_id` and `loop_count` from Cursor's hook input, returns
`followup_message` to continue the agent and `{}` to stop. Cursor documents no `systemMessage` on `stop`, so errors
and the guard's stop explanation go to stderr. Reference: [Cursor hooks](https://cursor.com/docs/hooks#stop).

### Antigravity

**Unverified.** The adapters in zheref/nen#666 cover `claude-code`, `codex` and `cursor` only. Hatsu
installs a `Stop` hook on this surface ([`../surfaces/antigravity.md`](../surfaces/antigravity.md) § 4)
but records no Antigravity `Stop` payload that matches one of the three, so no `--hook` mode is claimed
for it. What holds on this surface is the CLI form, which carries no adapter and returns the
exit code and JSON above; run it explicitly at the end of the work, and treat exit `0` as the only pass:

```sh
nen goal check --spec .nen/goals/backlog.json --json; echo "exit $?"
```

A wiring example waits for a run that records what this host's `Stop` hook sends.

## 5 · How the loop ends

A hook-driven goal ends in one of five ways, and each leaves something to read.

| Ends because | Where it shows | What you see |
|---|---|---|
| **the goal is met** | the verdict is `met`; the adapter returns `{}` | the session stops; the evidence file holds the final record |
| **no progress** | the same evidence on consecutive checks | on the third consecutive check with unchanged evidence (`--unchanged-limit <n>` changes the limit) the adapter allows the stop and says so: `Goal remains not met. Stopping after 3 unchanged checks.` plus the unmet items. Claude Code and Codex receive it as `systemMessage`; Cursor receives it on stderr |
| **the check errors** | the verdict is `error` | the session stops with a visible *could not evaluate* message and the reason; the goal is never reported met |
| **the command never reached the adapter** | no `goal` verb, `nen` missing, or a hook timeout | the host's own exit-code rule applies, not nen's; Claude Code and Codex read exit `2` on `Stop` as keep working, so confirm `nen goal --help` first (§ 4) |
| **the surface's own cap** | the host stops continuing | a host may cap consecutive continuations on its own (Cursor documents `loop_limit`; Claude Code and Codex are unverified here); read the host's hook reference in the links above. Whichever limit comes first ends the loop |

A goal that cannot be satisfied (an item that needs a human, a closed set that includes a PR no session
may merge) ends through the second row: the agent works, the evidence does not change, and the third
check lets the session go with the unmet numbers named. The count resets when the evidence changes,
when another session checks, or on a fresh non-continuation turn. State lives in a file beside the spec
(`--state` moves it); its `.evidence.json` companion holds the last full check record. Keep the state
file out of version control and apart from the spec and the snapshot.

The adapter state and evidence files are written with owner-only permissions (`0600`). A corrupt or
unwritable state file is an evaluation error, so the session stops visibly instead of looping.

## 6 · Still use `/goal` for judgement calls

A deterministic check judges what the tracker can say: items closed, PRs merged, a count. It cannot say
whether the closed issues were solved well. Write the part a command can verify as the check and keep
the rest as a model-judged condition: `/goal` on Claude Code can sit beside the `Stop` hook, and the
hook gates only on the checkable part. The nen reference does not describe how a host combines the two,
so run both on a throwaway goal first and read what your surface does.

## Checklist

- [ ] The goal names numbers, or a frozen query, and says when the scope is captured.
- [ ] Each condition is one of `issues-closed`, `prs-closed`, `prs-merged`, `query-count`, with the item type its kind accepts.
- [ ] `nen goal freeze` runs once per session with that session's id and a new output path.
- [ ] The `Stop` hook passes `--hook <mode>` for its surface and `--frozen <session-specific file>` (through a wrapper that reads the session id from stdin) for a frozen goal.
- [ ] `nen goal --help` prints the usage on the nen you run, and one test invocation answers as expected:
  `echo '{"session_id":"t","stop_hook_active":false}' | nen goal check --spec .nen/goals/backlog.json --hook claude-code`
  prints `{"decision":"block",...}` for an unmet goal and `{}` for a met one.
- [ ] You have read what the surface does at its own continuation cap.

## Sources

- [nen `goal` reference at `da985d21`](https://github.com/zheref/nen/blob/da985d21089d8d89cda36b96103482c255237963/docs/USAGE.md): *`nen goal freeze`*, *`nen goal check`*; the condition kinds, verdicts, exits and adapter behaviour above are read from it, and from `src/goal/model.ts` and `src/goal/command.ts` at the same commit
- [`../../hooks/hooks.json`](../../hooks/hooks.json), the plugin's own `Stop` bell, which a goal hook sits beside
- [The hub](README.md), [Claude Code](claude-code.md), [Codex](codex.md), [Cursor](cursor.md), [Antigravity](antigravity.md)
- [Claude Code `/goal`](https://code.claude.com/docs/en/goal) · [Claude Code hooks](https://code.claude.com/docs/en/hooks#stop) · [Codex hooks](https://learn.chatgpt.com/docs/hooks) · [Cursor hooks](https://cursor.com/docs/hooks#stop)
