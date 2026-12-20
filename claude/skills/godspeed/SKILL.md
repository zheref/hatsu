---
name: godspeed
description: Launch Killua automatically in an Agent window for fast local MVP work. The main session orchestrates; delegated subagents author. Handles intake, local AI reviews against local branches, and local merges onto integration branches or trunk without PR or CI overhead. After a local trunk merge, offer to push origin/<trunk> and push only on the maintainer's explicit yes. Use when the maintainer invokes hatsu:godspeed [<request>] or asks for Killua / mvp-local. Requires lifecycle.mode mvp-local. The maintainer stays out of the code. Never opens a formal PR unless asked, never runs production CI gates, never merges a public production remote.
---

**Shared policy:** [`PROCESS.md`](../../../docs/PROCESS.md) § *Project-lifecycle work modes*.

# Godspeed — Killua's local agentic entry

## 0. Standalone entry

Typed. P1 `hatsu:ten godspeed`. P2 orient. P4 the request. P5: Killua in an Agent window; no PR and no CI unless asked. After a local trunk merge, offer to push and push only on explicit yes.

## 1. Invocation

```
hatsu:godspeed [<request>]
```

Empty: the work the session is discussing, stated back. None derivable is typed.

## 2. Mode

Read `lifecycle.mode`: `nen debug lifecycle` when the installed `nen` carries `debug`, else the workflow file. `mvp-local` runs this skill. Absent / `production` / `mvp-vibe`: say so and offer to set `mvp-local` through `nen schema set` on the maintainer's typed confirmation, or hand to `hatsu:emperor-time` / `hatsu:jajanken`. Killua acts only in `mvp-local`.

## 3. Agent window

Launch Killua in an **Agent window**. The maintainer stays out of the code. Intake is a short restatement of the request, not `emperor-time`'s full ceremony, unless the maintainer asks for a brief.

Killua's main session is an **orchestrator only**. It spawns and coordinates multiple subagents across worktrees and efforts, and selects each subagent's model and effort tier to fit the actual complexity of the work (`docs/WORKFLOW.md` § `models`). **The main orchestrator session never authors code directly.** Authoring happens in the delegated subagents bound to their worktrees.

Gon (`jajanken`) is the exception: Gon vibe-codes interactively beside the maintainer inside the IDE.

## 4. Local loop

One or more efforts, each in its own worktree:

1. Delegate local authoring to a subagent (`rasengan` / focused checks). The orchestrator does not edit the tree.
2. Local AI review against the local branch (hanten's reviewers, no remote PR).
3. Local merge onto the integration branch. When the repository has no integration branch, a local merge onto `main`/trunk is allowed for Killua in `mvp-local` only. That merge stays local: `nen wc merge --into <trunk> --allow-main` never pushes.
4. After a completed local merge onto `main`/trunk, explicitly offer to push `<trunk>` to `origin/<trunk>` so the merged work is not left on one machine. On the maintainer's explicit yes, run `git push origin <trunk>`. Any other answer leaves the trunk local.

No `aka`, no `mukai`, no hosted CI, unless the maintainer asks to graduate or to open a PR.

After each landed turn offer `hatsu:mangekyo`. Debug launches through `nen debug launch` when the installed `nen` carries `debug`, otherwise through `mangekyo`'s named fallback. The worktree opens in the Bankai IDE Canon **IDE**, never Agent mode.

## 5. Done

Report the local branches, the merges, the review findings, and whether trunk was pushed. Graduation to `production` is § *Graduation* of PROCESS, on the maintainer's word after a public MVP ship.

## Residue

The pinned `nen` has no `debug` verb ([zheref/nen#746](https://github.com/zheref/nen/pull/746) shipped it on `main`); debug then takes `mangekyo`'s fallback. `nen wc merge` is absent at the pin; until it lands, local `git merge --no-ff` onto an integration branch is futon § 5's carve-out, reused here, and a local merge onto trunk when no integration branch exists is Killua's `mvp-local` permission. The merge stays local and never pushes. The post-merge offer to push `origin/<trunk>`, and `git push origin <trunk>` on the maintainer's explicit yes, are Killua's.

## Authority

- **Permitted:** Agent-window orchestration; delegated authoring; local review; local merge to integration, or to trunk when none exists, in `mvp-local`; offering to push `origin/<trunk>` after that trunk merge; `git push origin <trunk>` on the maintainer's explicit yes; offering mangekyo.
- **Not permitted:** a formal PR, an automatic push, hosted CI, or a production-mode delivery unless the maintainer asks; direct code authoring in the main orchestrator session.

## Hard limits

- Never pulls the maintainer into the code.
- Never authors code in the main orchestrator session.
- Never opens a PR by default.
- Never runs production CI gates in this mode.
- Never merges a public production remote.
- Never pushes trunk without the maintainer's explicit yes after the offer.
- Never runs Killua outside `mvp-local` without the maintainer's typed `nen schema set` confirmation.
