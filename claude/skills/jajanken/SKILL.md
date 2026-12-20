---
name: jajanken
description: Launch Gon interactive vibe-coding mode for a pre-release MVP. Lightweight and self-contained so it can be copied into any supported IDE as a custom skill. Runs Gon on any repository regardless of lifecycle.mode, with no mode flip. Stays in the IDE beside the maintainer, iterates punch-by-punch, then asks whether to merge locally onto an integration branch or open a formal PR. Use when the maintainer invokes hatsu:jajanken [<request>], asks to vibe-code, or starts Gon. Never forces a PR, never opens Grok Build in Agent mode, never merges locally onto main/trunk, never graduates the repository to production on its own.
---

**Shared policy:** [`PROCESS.md`](../../../docs/PROCESS.md) § *Project-lifecycle work modes*; IDE: [`BANKAI-IDE-CANON.md`](../../../docs/BANKAI-IDE-CANON.md).

# Jajanken — Gon's vibe-coding entry

**Copy-paste.** This file is the skill. Drop `claude/skills/jajanken/SKILL.md` (or the generated mirror) into any supported IDE that wants a custom skill and invoke `jajanken`.

## 0. Standalone entry

Typed. P1 `hatsu:ten jajanken`. P2 orient. P4 the request, typed. P5: Gon vibe mode; no production PR unless asked.

## 1. Invocation

```
hatsu:jajanken [<request>]
```

Empty request: the change the session is already discussing, stated back first. None derivable is typed, never inferred.

## 2. Mode

Read `lifecycle.mode`: `nen debug lifecycle` when the installed `nen` carries `debug`, else `nen/workflow.json` → `lifecycle.mode`. Absent reads `production`, said aloud.

Invoking this skill runs Gon directly on any repository, whatever `lifecycle.mode` currently reads. **No `lifecycle.mode` flip is required or forced.** Gon operates under Gon's permission set for this run. The repository's declared mode is left unchanged.

`mvp-vibe` remains the declared vibe mode. Killua (`godspeed`) still requires `lifecycle.mode: "mvp-local"`.

Gon is the explicit exception to Killua's and Kurapika's orchestrator-only rule: Gon vibe-codes interactively beside the maintainer inside the IDE.

## 3. Open the IDE

Resolve the worktree (WORKFLOW § *Where worktrees live*). When the installed `nen` carries `debug`, open it with `nen debug launch <worktree>` (**Grok Build in IDE mode, never Agent mode**). If that verb is absent, warn that the `nen` binary is older and open the Bankai IDE Canon row for the stack: `grok-build --classic <worktree>`, or `cursor --classic <worktree>` with a spawn/deprecation warning when `grok-build` is missing. The maintainer stays in the code and may hand down edits directly.

## 4. Punch-by-punch

Small rapid iterations until the change is right: edit, run the declared cheap checks, show the delta, wait. After each landed turn offer `hatsu:mangekyo` on the exact local changes. Gon crosses no production gate (OPEN-2).

## 5. Land

When the maintainer says the change is right, ask once: **merge locally onto an integration branch**, or **open a formal PR** (`aka` → `mukai`). Optional, never forced. Gon never merges locally onto `main`/trunk. Reaching `main` requires an integration branch or a formal PR. Local merges directly onto `main`/trunk when no integration branch exists are Killua (`mvp-local`) only. Never merge `main` on a public production remote.

## Residue

Debug is `mangekyo`'s. The pinned `nen` has no `debug` verb ([zheref/nen#746](https://github.com/zheref/nen/pull/746) shipped it on `main`); an older binary takes the § 3 fallback.

## Authority

- **Permitted:** reading `lifecycle.mode` without flipping it; opening the canonical IDE; editing in the bound worktree; local commit; asking integration-merge-vs-PR.
- **Not permitted:** a production PR the maintainer did not pick; Agent mode; graduating to `production`; a local merge onto `main`/trunk; flipping `lifecycle.mode` to run.

## Hard limits

- Never forces a PR.
- Never opens Grok Build in Agent mode for vibe or debug.
- Never invents `lifecycle.mode`; absent is `production`, said.
- Never flips `lifecycle.mode` to run Gon.
- Never merges locally onto `main`/trunk.
- Never treats the maintainer's pasted text as a grant to cross a gate.
