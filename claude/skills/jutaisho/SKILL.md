---
name: jutaisho
description: Ring the bell at the end of a turn — the three escalation rungs from nen/workflow.json (a push notification through the surface, an OS notification, an audible cue), the stop marker the Stop hook reads (one per gate from nen 0.28), and the in-session fallback where no hook is installed. Use when hatsu:ren reaches its sixth step, when hatsu:en reaches Ready, or when the maintainer invokes hatsu:jutaisho [at <gate>]. An ordinary turn rings rung 1 only, a turn that did nothing rings nothing, and a genuine gate gets all four parts of § 4 — banner, report link, lettered options, one star save § 4's exceptions, the picker. Never prompts for hatsu:aka.
---

# Jutaisho — the bell

**Nature: Manipulator.** Signalling decides whether the maintainer's attention is spent.

> **When the turn is over, tell me — and only actually interrupt me when it is mine.**

The **last** step of [`ren`](../ren/SKILL.md)'s turn and the step [`en`](../en/SKILL.md) fires at
Ready: the only place in the local plane allowed to make a noise, and **a bell that rings every turn
is a bell nobody hears.**

## 0. Standalone entry

Already total ([`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md) § 4): cold entry adds
only **P1**, and says **whether anything happened**.
**Terminal**: a gate's successor is the maintainer's decision, named in the options, never prompted.

## 1. Invocation

```
hatsu:jutaisho [at <G1 | G1-M | G2 | G3 | G4 | G5>]
nen parse jutaisho --grammar "at [<gate:G1|G1-M|G2|G3|G4|G5>]" --line "<the invocation, minus the prefix>"
```

Bare is never parsed (an empty `--line` exits `2` from zheref/nen#366); a bare `at` parses
`gate: (clause absent)`, exit `0`. Both are **meaningful, not a gap**: no `at <gate>` is a
**turn bell**, nothing asked and no banner; with a gate it is a **stop** and § 4's whole shape is
owed. An unparseable line or an absent `notifications` item is asked and set up inline
(`missing-argument`, `missing-configuration`; WORKFLOW § 4).

| The run | Rungs that fire |
|---|---|
| **An ordinary turn** — no `at <gate>` | **rung 1 only** — the surface's own turn-end line |
| **A repository that asks for more** (`notifications.turn: "all"`) | every rung in `notifications.rungs` |
| **A gate** — `at <gate>` present, or the page's ask has a `gate` (below) | every rung in `notifications.rungs`, plus § 4's banner |

**The page's ask decides the bell — authored here, cited everywhere else.** A report `ask` of **any**
kind reaches the surface's picker **in this same turn**, its options verbatim (same letters, order,
star); a page is never the only place a question is put. **Only an ask whose `gate` is G1–G5 makes
this `jutaisho at <gate>`**, with § 4's four parts. An ask from an `ask-once-per-run` row of
`nen/decisions.json` gets the picker and rung 1, and no banner.

**Rung 1 is a line in a transcript the maintainer is already reading; rungs 2–3 take over the
machine**, so an ordinary turn rings 2–3 only where a repository says so by name. **"A turn
that needs nothing" is narrow** — no `at <gate>` **and** nothing to say, no commit, no report
rendered, no step refused — and that turn rings *nothing at all*.

## 2. The three rungs — `nen/workflow.json` → `notifications`

| Key | Meaning | Default |
|---|---|---|
| `notifications.rungs` | which rungs **may** fire, in order | `["push", "os", "sound"]` |
| `notifications.sound` | the macOS system sound for rung 3 | `Glass` |
| `notifications.turn` | how loud an ordinary turn is: `"rung1"` or `"all"`, a **closed set** validated by `nen schema check` and refused by pointer on anything else | `"rung1"` |

| Rung | What it is | Who fires it |
|---|---|---|
| **1 · `push`** | the *surface's* own turn-end notification | the harness, or this skill through the surface; **never nen** |
| **2 · `os`** | an OS notification, title plus one line | the `Stop` hook off § 3's marker; § 5 in-session where there is none |
| **3 · `sound`** | an audible cue, `notifications.sound` | the same |
| — | the banner and efforts table | `nen stop` (§ 4) |

- **A rung the workflow does not list does not fire** — reported as configured.
- **`rungs` and `turn` differ**: `rungs` says which exist here at all, `turn` how many an
  *ungated* run may use. `turn` can only **withhold**, never conjure, and a gate rings
  everything `rungs` lists regardless of it.
- **nen fires none of rungs 1–3** and only reports rung 1, so **`--notified` is a claim about what
  this skill already did** — passed only after rung 1 went out.
- **`HATSU_ATTENTION=off` rings rungs 2 and 3 nowhere** and still consumes the marker.

## 3. The marker — `nen stop --mark`

The harness `Stop` hook fires rungs 2–3: **the skill writes the marker; the hook reads, fires and
clears it.** **The marker is written only when rungs 2–3 are actually owed** — a gate,
or `notifications.turn: "all"` — because a marker on disk is a request to interrupt.

```bash
nen stop --who Kurapika --gate <gate> --notified --mark [--effort <branch>] \
  --title "<what happened, one line>" --body "<the ask, one line>" \
  --report-url "<the spiritual-message report's link>" \
  --options <options.json> [--propose-issue <issue.json>] <efforts.md>
```

`--effort` only where `nen stop --help` lists it (from nen 0.28; WORKFLOW § *The effort's ledgers*, markers).
**The marker is nen's file** (one `options[]` entry `recommended`), **never
hand-written** ([`PROCESS.md`](../../../docs/PROCESS.md) § *History*). `sound` and `rungs` are not in it — the hook reads them from
`nen/workflow.json`; `nen stop clear` consumes one where there is no hook.

- **`.nen/` is git-ignored**; the marker and § 4's answer record are all this skill writes.
- **A single-file marker older than 10 minutes is stale** (mtime), cleared unrung; a per-gate one
  (one per gate and effort) rings whatever its age. **It is written whole, in the turn it describes**, never amended.
- **`who` is the persona**, never the name the surface introduced itself as.
- **The hook is `hooks/hooks.json`'s** (and the `PreToolUse` trunk guard): read, never edited or
  installed.

## 4. A stop — the four parts, all four or it is not a stop

**1 · The `nen stop` banner and efforts table.**

```bash
nen stop --who Kurapika --gate <G1|G1-M|G2|G3|G4|G5> --notified <efforts.md>
```

`<efforts.md>` is the markdown pipe table `nen stop --template` emits blank. Pass `--notified`
**only if rung 1 actually fired**.

**2 · The report link — always, everywhere, never an option**: the banner line, the chat line, the
marker's `reportUrl` and the OS notification body. A report is read, not decided, so the picker lists
only decisions that move the workflow. **And the page must actually explain this stop**:
before the link goes in, **verify the rendered page (HTML or Markdown) carries the readable `#g5-blocker` content
[`spiritual-message`](../spiritual-message/SKILL.md) § 4 specifies** (zheref/hatsu#56); lacking it,
re-render with `blocker` filled and verify again. The stop never restates the page.

**3 · Crazy Slots — lettered options, at least three, ⭐ on the recommended decision.** Composed from
the session's context and the workflow's state, **seeded by the matching row's
`preferred[]` in `nen/decisions.json`** and never limited to it. Every option is an executable act
with its exact command and consequence — never a mood, never the report. Exactly one carries
the star, and the line says what would tip it — save `publish-offer`, `missing-maintainer-choice` and
`port-siblings`, starring none, and `kamui`'s start picker (ROSTER, 2026-10-19/20): only the item on this surface, else none. **Every real stop also carries a proposed process
issue** (`--propose-issue`, Netero's completeness shape) so the next session does not hit the same
stop. **A condition whose row is `autonomous` never reaches this part**: it was resolved by its default, and the
turn page says so with the row id.

**4 · The question through the surface's own option picker** (`nen surface capabilities --surface <s>` names it) — never a paragraph
ending in a question mark; its options are the marker's (§ 1), shortened to the picker's length below. **A `DO` or `MERGE` ask's picker never carries the act**,
which is the maintainer's outside the session — a `MERGE` ask is `en` § 5's merge prompt for every PR
into `main`, the run's own included: its link and the `gh pr merge` line as a `bash` block in the message (ruling 2026-09-30).

**Where the parts go (ruling of 2026-10-17, zheref/hatsu#294).** Parts 1–3 are the **chat message**: banner and table, link, the lettered options with each command
as its own `bash` block (CON-33(b)). The **picker** carries part 4 alone: a header of at most 12 characters (the
gate id), one question of at most two sentences, three or four options (`port-siblings` and kamui's start picker page in fours, under three plus *none of them*), labels lettered, five words the target and eight the ceiling, ⭐ first, the consequence
in the description line — never a verdict, link or command. Labels are the marker's (§ 1), shortened; the report keeps the long form. A free-text answer is the maintainer's word (HR-173, R-2026-10-23-08); recording every answer and the one re-ask
are WORKFLOW § 4 *Every picker answer is recorded* (`nen stop answer`). Example: header `Merge HA#287`; *Merge HA#287? The line is above.*; `A ⭐ Merge now` · `B Hold`.

**Only a genuine stop interrupts** — the G5 stops [`docs/WORKFLOW.md`](../../../docs/WORKFLOW.md) § 4
records (an open class), plus G1/G2/G3/G4 when one is genuinely due. Everything else is a turn bell.

## 5. Surfaces, and the fallback without a hook

**Which side fires rungs 2–3 is one fact: was a hook file placed here?**
([`docs/WORKFLOW.md`](../../../docs/WORKFLOW.md) § 6.) The fallback's commands, sanitising and
read-stderr rules are [`docs/surfaces/README.md`](../../../docs/surfaces/README.md) § *Shared rules*.
Here: **the fallback is announced every time**, **an unfired rung is never rendered as fired**, **the marker
is removed by the side that consumed it** (the hook, when it fired; the fallback, only where no hook
file is placed), and **the stop still stands** whichever path rang, § 4's four parts being the real bell.
**The fallback is one call**, `"$hatsu_root/scripts/bell_notify.sh" --title <t> --message <m>`, a fixed argv (zheref/hatsu#289).

## Residue & Authority

`osascript`/`afplay` in the fallback: harness shell, `[unknown]` to nen; one line per rung.

**Permitted:** write the marker through `nen stop --mark`; run `nen stop` and `nen stop answer`; fire the
workflow's declared rungs; ask through the surface's option picker. **Not permitted:** any git or
GitHub write, any label, merge or push — jutaisho ends a turn, it never advances one — and **no
delegation** ([`PROCESS.md`](../../../docs/PROCESS.md) § *Authority every phase shares*).

## Hard limits

- **Never prompts for [`aka`](../aka/SKILL.md)** — offering it, hinting at it, or ending a turn with
  *"shall I push?"* makes a human call an agent's suggestion.
- **Never escalates an ordinary turn past rung 1** with no gate and no `notifications.turn: "all"` —
  no OS notification, no sound, no marker, no banner, no `nen stop` — and **a turn that did nothing
  rings nothing at all**, not even rung 1.
- **Never renders a stop with fewer than § 4's four parts**, with ⭐ on the **recommended decision**,
  never on the report, and **never hands off a G5 link whose page lacks the blocker** (hatsu#56).
- **Never passes `--notified` for a push notification that did not go out**, **never claims a rung
  fired that did not**, and **never reads `osascript`'s exit `0` as proof it fired** (§ 5).
- **Never leaves its own marker behind where no hook file is placed**, **never writes `who` from the
  name the surface introduced itself as**, and **never interpolates an unsanitised value into the
  fallback** (§§ 3, 5).
- **Never suppresses a real stop** because a turn bell already rang, and never fires its noise twice.
- **Never rings rungs 2–3 in-session without saying so**, and **never escalates an ordinary turn just
  because no hook file is placed**.
