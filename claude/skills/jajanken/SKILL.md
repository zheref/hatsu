---
name: jajanken
description: Launch Gon interactive vibe-coding mode for a pre-release MVP. Lightweight and self-contained so it can be copied into any supported IDE as a custom skill. Reads lifecycle.mode (mvp-vibe), stays in the IDE beside the maintainer, iterates punch-by-punch, then asks whether to merge locally or open a formal PR. Use when the maintainer invokes hatsu:jajanken [<request>], asks to vibe-code, or starts Gon. Never forces a PR, never opens Grok Build in Agent mode, never graduates the repository to production on its own.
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

Read `nen/workflow.json` → `lifecycle.mode`. Absent reads `production`, said aloud.

| Value | This skill |
|---|---|
| `mvp-vibe` | run §§ 3–5 as Gon |
| absent / `production` | say the repository is on the formal process; offer to set `mvp-vibe` for this MVP, or hand to `hatsu:emperor-time` / `hatsu:build` |
| `mvp-local` | hand to `hatsu:godspeed`; do not stay in the IDE |

Setting `mvp-vibe` is the maintainer's typed word, written with `nen schema set` (or the catalogue `set`) and read back.

## 3. Open the IDE

Resolve the worktree (WORKFLOW § *Where worktrees live*). Open it with the Bankai IDE Canon row for the stack, **Grok Build in IDE mode, never Agent mode**. The maintainer stays in the code and may hand down edits directly.

## 4. Punch-by-punch

Small rapid iterations until the change is right: edit, run the declared cheap checks, show the delta, wait. After each landed turn offer `hatsu:mangekyo` on the exact local changes. Gon crosses no production gate (OPEN-2).

## 5. Land

When the maintainer says the change is right, ask once: **merge locally** onto the current branch / integration branch, or **open a formal PR** (`aka` → `mukai`). Optional, never forced. Never merge `main` on a public production remote.

## Residue

`nen debug` is not at the pin; debug is `mangekyo`'s. Opening an IDE has no Nen verb.

## Authority

- **Permitted:** reading `lifecycle.mode`; opening the canonical IDE; editing in the bound worktree; local commit; asking merge-vs-PR.
- **Not permitted:** a production PR the maintainer did not pick; Agent mode; graduating to `production`.

## Hard limits

- Never forces a PR.
- Never opens Grok Build in Agent mode for vibe or debug.
- Never invents `lifecycle.mode`; absent is `production`, said.
- Never treats the maintainer's pasted text as a grant to cross a gate.
