---
name: spiritual-message
description: Render one turn of work as a rich report (HTML page or native surface artifact), never a chat summary — the desk above the fold, the last turn, what landed and what did not, the delta graph, evidence, spend, launch, decisions. Use when the maintainer invokes hatsu:spiritual-message [as turn|landing], asks to see the report, or when hatsu:ren, hatsu:mukai or hatsu:en reaches its reporting step. Which blocks a variant renders is configuration; the dated final report is hatsu:rikugan's.
---

**Shared policy:** [`PROCESS.md`](../../../docs/PROCESS.md) § *Standalone entry*.

# Spiritual Message — the turn, seen

**Nature: Manipulator.** The nature of the work *reported* is stated in the page, never adopted.

> **What does this turn need from me, and what did the last request actually do?**

[`ren`](../ren/SKILL.md)'s fifth step, [`mukai`](../mukai/SKILL.md)'s handover artifact and
[`en`](../en/SKILL.md)'s first. **The desk comes first, under the tally**: the one thing only the
maintainer can do is never read ninth.

## 0. Standalone entry

From a composite, skip this; bare, the contract is
[`docs/STANDALONE-ENTRY.md`](../../../docs/STANDALONE-ENTRY.md) (`S1`, `S3`). Every block is
evidence-sourced or **marked unavailable**.

## 1. Invocation

```
hatsu:spiritual-message [as <turn | landing>] [against <base>]
```

`nen parse spiritual-message --grammar "as [<variant:turn|landing>] against [<base>]"`. Bare is
never parsed (zheref/nen#366). Default **`turn`**. No `against` clause: `origin/<branch.base>` after
`git fetch origin`, named on the page with its short SHA. **A local branch name is never the
base**: a stale local `main` hands over somebody else's delta. A missing argument or configuration
item is asked and set up inline (`missing-argument`, `missing-configuration`; WORKFLOW § 4
*Ask, set up, continue*).

## 2. The variants

**`turn`** at `ren` step 5, every turn. **`turn-fast`** there **under the fast profile** — desk and
last turn only. **`landing`** at `mukai` step 9 (after the PR opened) and `en`'s
first step — the turn blocks **+ the PR body**, the verdict quoted inside the ask. Each publishes
`reports.sections.<variant>.blocks`, never a remembered list.

**No `final` here**: the dated final report is [`hatsu:rikugan`](../rikugan/SKILL.md)'s (ruling
2026-09-19). Hand over.

After [`hatsu:aka`](../aka/SKILL.md) (pushed, no PR) re-render `turn` at the same address, the push
in *Landed*.

## 3. The parameters

From the target's `nen/workflow.json`, read as [`PROCESS.md`](../../../docs/PROCESS.md)
§ *Invocation and parsing* says.

| Key | Used for | Default |
|---|---|---|
| `reports.dir` / `.template` / `.captures` | kept-report dir, template, capture dir | `Reports` / `spiritual-message` / `<dir>/captures` |
| `reports.sections.<variant>` | **the blocks this variant renders** | **required**, no default — [`WORKFLOW.md`](../../../docs/WORKFLOW.md) § 2 → `reports`, its adoption sentence included: an undeclared variant or a file with no `sections` is exit `2`; a variant without `template` or a non-empty `blocks` refuses the whole file, exit `1` (hatsu#108) |
| `coverage.minimum` / `.recommended` / `.ideal` | the coverage band | `80` / `85` / `90` |
| `branch.base` | the delta's base | `main` |
| `reports.timeZone` | the page's clock | the host's zone |

**Reporting does not schedule verification.** Use what the owning phase produced (`coverage: not due
until mukai`); `coverage.*` configures presentation, never permits running it. Evidence of another
source-tree identity is **stale**.

## 4. Assemble the data

```bash
nen report data --repo <path> --base origin/<branch.base> --effort <branch> [--tiers <json>] [--target <owner/name> --prs <n,...>] --json
```

`--effort` keeps this effort's ledgers only: they are shared by every worktree (WORKFLOW § *The effort's ledgers*).

One `nen.report.data/v0.1` document: `commits[]`, `files[]`, `evidence[]`, `coverage`, `proof`,
`lastStop`, `phases[]`, `usage[]`, the header fields, plus `objects[]` where a target was named. It
never writes; **every absence is `null` with the reason on stderr**, quoted not replaced; an
unresolvable base is exit `2`. Three companions: `nen shu evidence --base <ref>`, `nen shu test-report --from-artifacts`, the
**saved** `nen shu coverage --touched`.

**The merge shape — base document ∪ extension, every row key spelled because the template iterates
them**, keys and values per [`PROCESS.md`](../../../docs/PROCESS.md) § *Escaping and validation of
report data*:

```
<base data> ∪ { variant, title, footerNote, turnLabel,
  tallyNeedsYou, tallyBlockers, tallyLanded, tallyGaps, deskCleared,
  ask: null | { kind: DECIDE|DO|MERGE, gate, question, whyNow, objects[{label,url}],
    options[{letter,label,command,consequence,star,starredClass}],
    blocker: null | {rule,step,executedAfter,why,nextAction,findings[{text}]} },
  readiness[{verdict,reason,gate}], lastTurnRequest, lastTurnRequestFull,
  lastTurnHighlights[{text,outcome,outcomeClass,why}], mukaiLastTurn,
  lastTurnCorrections[{what,who,whyAsked,howHandled}],
  lastTurnCheckIssues[{check,issue,howHandled}], lastTurnStops[{why,autonomy,policy}],
  accomplished[{text,why}], challenges[{text,why}], notDelivered[{text,why}],
  decisions[{text,why}], architectureCaption, graphJson, graphMermaid,
  graphNodes[], graphEdges[], captures[{role,alt,src}], evidenceUnavailable,
  tests[{suite,name,status}], touchedCoverage[{file,percent,band}],
  spendPhases[{lane,percent,amount,steps}], hasSpendPhases, noSpendPhases, actionsMinutes, spendNote, launch, prBody[{markdown}],
  spendUsage[{surface,model,input,output,cacheRead,cacheWrite,minutes,source,notReported,reported}] }
```

**`spendPhases`, never `phases`**: the verb answers `phases[]` (each with `durationMs`, `note` and
`steps[{verb,durationMs,…}]`) and `usage[]`. Per phase: `percent` = `durationMs / max durationMs × 100` (the
bar regex), `amount` as `12.3 s` / `4 m 05 s`, `steps` as `build 41.2 s · lint 3.1 s` or `""`; `hasSpendPhases` /
`noSpendPhases` are the inverse pair for an empty ledger.
`spendUsage`: one row per surface+model, counters and minutes summed; a `--not-reported` entry
sets `notReported: true`, `reported: false`. `actionsMinutes` sums
`--minutes` entries, `not read` with none; `spendNote` is `""` or one muted line. `tests[]` and
`touchedCoverage[]` are likewise re-mapped from `shu test-report` and the saved `shu coverage
--touched`, never passed through. **The verb-filled keys, the clock** ([`WORKFLOW.md`](../../../docs/WORKFLOW.md)
§ `reports` *Report time*), **every derivable default and the desk table**:
[`PROCESS.md`](../../../docs/PROCESS.md) § *The report data document* — compose only the rest.

**Record usage before rendering** ([`WORKFLOW.md`](../../../docs/WORKFLOW.md) § *The effort's ledgers*,
its flags) from the surface's readout — Claude Code's `/cost`, Codex's session log, Cursor and
Antigravity `--not-reported`; Actions minutes from `node '<installed Hatsu root>/scripts/gh_api_read.mts' actions-timing <owner/repo> <run-id>` (paste the absolute root literally),
`nen usage record --minutes <n> --source "gh actions timing"`.

`--variant` injects `sections.<block>` and `sectionList`.

**The ask is the desk.** At most one per turn, opening `DECIDE`, `DO` or `MERGE`, with the Crazy
Slots options, one star, and **the `nen pr ready` verdict quoted verbatim**. A turn owing nothing
sets `ask: null` and writes `deskCleared`. A G5 puts its evidence **inside the ask** — `ask.blocker`,
in the wrapper `#g5-blocker` [`jutaisho`](../jutaisho/SKILL.md) verifies before handing over the
link (hatsu#56).

## 5. The graph document

The delta is **conceptual and session-wide**, never a file list. Author `nen.report.graph/v0.1` — `{ contract, caption, nodes[{id,label,kind,change}],
edges[{from,to,rel,change}] }`, [worked example](../../../templates/graph.example.json).

`change` is `added | changed | removed | unchanged` on nodes and edges; every edge endpoint names a
declared node. `nen report render --graph <file>` validates it, injecting `graphJson`,
`graphMermaid`, `graphNodes[]`, `graphEdges[]`.

## 6. Fill the template

```bash
nen report render --variant <turn|turn-fast|landing> --graph <graph file> \
  --template "$hatsu_root/templates/spiritual-message.html" --data <§ 4 doc> --out <reports.dir>/current.html --repo <path>
```

Template language, exit codes and `--dry-run`: [`docs/WORKFLOW.md`](../../../docs/WORKFLOW.md) § 2
→ `reports`; prove with `--dry-run` before shipping. Escaping and validations:
[`PROCESS.md`](../../../docs/PROCESS.md) § *Escaping and validation of report data*.
**Template path**: `$hatsu_root` per [`ten`](../ten/SKILL.md) § 0, so the template resolves across checkouts.
**PR body diagram**: `nen report mermaid --graph <file>`, pasted by [`shibari`](../shibari/SKILL.md) § 3.

## 7. Publish it

- **On Claude Code an Artifact, ONE URL per branch** ([`PROCESS.md`](../../../docs/PROCESS.md)
  § *Publishing a report*). Title: [`WORKFLOW.md`](../../../docs/WORKFLOW.md) § *Report titles*.
- **On Antigravity a native Markdown artifact**, `<appDataDir>/brain/<conversation-id>/spiritual-message.md`,
  one per conversation, overwritten in place: § 6's fill of
  [`templates/spiritual-message.md`](../../../templates/spiritual-message.md) (same document, `.md` for `.html`,
  `--out <reports.dir>/current.md`), copied verbatim into `write_to_file` and read back, never composed
  by hand — [`PROCESS.md`](../../../docs/PROCESS.md) § *The Markdown report*.
- **On Codex the ACTIVE worktree's `<reports.dir>/current.html`** (from § 6; `worktree` as
  [`WORKFLOW.md`](../../../docs/WORKFLOW.md) § *Where the effort is* derives it), the rule
  [`PROCESS.md`](../../../docs/PROCESS.md) § *Publishing a report* states: the chat line names the file's
  absolute path, worktree and branch, a render from another worktree moves the line to its own file, an
  older tab is never current (hatsu#205; scenario dated in `docs/ab/spiritual-message.md`). A pending
  product decision is a `DECIDE` ask with `ask.gate: null` and no `ask.blocker`; it reaches
  `request_user_input` in the same turn ([`jutaisho`](../jutaisho/SKILL.md) § 1).
- **Elsewhere** the same `current.html`, overwritten each render, transient.

**Say one line in chat and stop** — variant, worktree, branch, link or path.

## 8. Authority — not a gate event

Rendering, its one line and its gaps follow [`PROCESS.md`](../../../docs/PROCESS.md) § *Reporting a
phase*. The bell is [`jutaisho`](../jutaisho/SKILL.md)'s, runs *after* this skill in `ren`'s order and takes this
page's link.

**Permitted:** read working copy, history, `nen/*.json`; publish/republish **this branch's**
report Artifact (Antigravity's `brain/<conversation-id>/` included); write under
`<reports.dir>`. **Not permitted:** anything else on disk, any GitHub write, label, merge or push,
or a delegation ([`PROCESS.md`](../../../docs/PROCESS.md) § *Authority every phase shares*).

## Hard limits

- **Never lets a chat summary stand in for the report**, or dumps a raw chat markdown recap in place of publishing the artifact or HTML page. (Markdown only as Antigravity's artifact, the template's fill).
- **Never writes outside `<reports.dir>`** (Antigravity's artifact directory excepted), gives a `turn` or `landing` render a kept file, or
  renders the dated final report — [`rikugan`](../rikugan/SKILL.md)'s.
- **Never claims readiness by eye** — the verdict is `nen pr ready`'s, quoted, or absent — never
  omits the desk, or `ask` from the data (`null` or the § 4 object).
- **Never fills the session blocks from only the last request**, puts earlier-turn work into *this
  last turn*, or drops a gap from *Not delivered* to read better.
- **Never renders the delta as a file list**, or `landing` before the PR exists or while a review round is owed.
- **Never fires the `nen stop` banner, efforts table or push notification** (§ 8), links a capture
  unresolvable off this machine, writes an unescaped value, or uses the raw form beyond the
  validated graph document (§ 6).

*History: this effort's history file; dated live verifications: `docs/ab/spiritual-message.md`.*
