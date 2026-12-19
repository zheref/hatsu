---
name: godspeed
description: Launch Killua automatically in an Agent window for fast local MVP work. The main session orchestrates; delegated subagents author. Handles intake, local AI reviews against local branches, and local merges onto integration branches or trunk without PR, network or CI overhead. Use when the maintainer invokes hatsu:godspeed [<request>] or asks for Killua / mvp-local. Requires lifecycle.mode mvp-local. The maintainer stays out of the code. Never opens a formal PR unless asked, never runs production CI gates, never merges a public production remote.
---

**Shared policy:** [`PROCESS.md`](../../../docs/PROCESS.md) § *Project-lifecycle work modes*.

# Godspeed — Killua's local agentic entry

## 0. Standalone entry

Typed. P1 `hatsu:ten godspeed`. P2 orient. P4 the request. P5: Killua in an Agent window; no PR, no network, no CI unless asked.

## 1. Invocation

```
hatsu:godspeed [<request>]
```

Empty: the work the session is discussing, stated back. None derivable is typed.

## 2. Mode

Read `lifecycle.mode`. `mvp-local` runs this skill. Absent / `production` / `mvp-vibe`: say so and offer to set `mvp-local` through `nen schema set` on the maintainer's typed confirmation, or hand to `hatsu:emperor-time` / `hatsu:jajanken`. Killua acts only in `mvp-local`.

## 3. Agent window

Launch Killua in an **Agent window**. The maintainer stays out of the code. Intake is a short restatement of the request, not `emperor-time`'s full ceremony, unless the maintainer asks for a brief.

Killua's main session is an **orchestrator only**. It spawns and coordinates multiple subagents across worktrees and efforts, and selects each subagent's model and effort tier to fit the actual complexity of the work (`docs/WORKFLOW.md` § `models`). **The main orchestrator session never authors code directly.** Authoring happens in the delegated subagents bound to their worktrees.

Gon (`jajanken`) is the exception: Gon vibe-codes interactively beside the maintainer inside the IDE.

## 4. Local loop

One or more efforts, each in its own worktree:

1. Delegate local authoring to a subagent (`rasengan` / focused checks). The orchestrator does not edit the tree.
2. Local AI review against the local branch (hanten's reviewers, no remote PR).
3. Local merge onto the integration branch. When the repository has no integration branch, a local merge onto `main`/trunk is allowed for Killua in `mvp-local` only.

No `aka`, no `mukai`, no hosted CI, unless the maintainer asks to graduate or to open a PR.

After each landed turn offer `hatsu:mangekyo`. Debug opens the worktree in the Bankai IDE Canon **IDE**, never Agent mode.

## 5. Done

Report the local branches, the merges, and the review findings. Graduation to `production` is § *Graduation* of PROCESS, on the maintainer's word after a public MVP ship.

## Residue

`nen debug` is absent at the pin. Local `git merge --no-ff` onto an integration branch is futon § 5's carve-out, reused here. A local merge onto trunk when no integration branch exists is Killua's `mvp-local` permission.

## Authority

- **Permitted:** Agent-window orchestration; delegated authoring; local review; local merge to integration, or to trunk when none exists, in `mvp-local`; offering mangekyo.
- **Not permitted:** a formal PR, a push, hosted CI, or a production-mode delivery unless the maintainer asks; direct code authoring in the main orchestrator session.

## Hard limits

- Never pulls the maintainer into the code.
- Never authors code in the main orchestrator session.
- Never opens a PR by default.
- Never runs production CI gates in this mode.
- Never merges a public production remote.
- Never runs Killua outside `mvp-local` without the maintainer's typed `nen schema set` confirmation.
