---
name: mangekyo
description: Quick interactive debug of the exact local changes just authored. Invoked after a Gon or Killua turn, or on demand. Uses the Bankai IDE Canon: auto-launches debug when the IDE supports it (Xcode), otherwise opens the worktree in the canonical IDE in IDE mode (never Agent mode on Grok Build) with its pre-wired run/debug configuration and prints one copy-paste terminal command to fire debug from the IDE. Use when the maintainer invokes hatsu:mangekyo [<path>] or asks to debug the last turn. Never opens Grok Build in Agent mode, never improvises a Nen-owned debug verb.
---

**Shared policy:** [`BANKAI-IDE-CANON.md`](../../../docs/BANKAI-IDE-CANON.md).

# Mangekyo — debug the turn that just landed

## 0. Standalone entry

Typed, or offered at the end of a `jajanken` / `godspeed` turn. P1 `hatsu:ten mangekyo`. P3 the local delta just authored. P5: debug only; no commit, no PR.

## 1. Invocation

```
hatsu:mangekyo [<path>]
```

`<path>` defaults to the bound effort worktree. The delta is `git diff` against the turn's start (or `HEAD` when cold), named out loud.

## 2. Resolve the IDE

Read the stack (`nen repo classify --json`, else `nen shu detect --json`, else the handbook scenario). Map it through [`BANKAI-IDE-CANON.md`](../../../docs/BANKAI-IDE-CANON.md). Grok Build is **IDE mode, never Agent mode**.

## 3. Launch

| IDE | What mangekyo does |
|---|---|
| **Xcode** (macOS) | Auto-launch debug for the declared scheme / SwiftPM target when the host can run Xcode |
| **Grok Build** (TypeScript / Node) | Open with `grok-build --classic <worktree>` in IDE mode. If `grok-build` is not on `PATH`, fall back to `cursor --classic <worktree>` and emit a clear spawn/deprecation warning |
| **Any other mapped IDE** | Open the worktree with that IDE's CLI from the canon table, pre-wired run/debug configuration ready |
| **Host cannot run the IDE** | Say so, open Zed as fallback viewer, still print the canonical command |

Then print **one** copy-paste line for the IDE's terminal: the declared `nen shu dev|run --target <name>` when a launch target exists, otherwise the stack's debug/test line from the canon table.

## 4. Report

Checkout path, stack, IDE, whether debug auto-started, and the printed command. Findings stay in the session; fixes return to Gon or Killua.

## Residue

Nen `1.2.0` has no `debug` verb (`nen debug` → unknown command). Launching an IDE and printing the command are residue until that verb ships. Owner: zheref/nen, unfiled at this writing.

## Authority

- **Permitted:** reading the delta and the stack; opening the canonical IDE; auto-launching Xcode debug; printing the terminal command.
- **Not permitted:** Agent mode; a commit, push or PR; inventing a debug verb.

## Hard limits

- Never opens Grok Build in Agent mode.
- Never uses the `cursor --classic` fallback without emitting the spawn/deprecation warning.
- Never claims `nen debug` ran.
- Never debugs a tree other than the named worktree.
- Never starts a production delivery from a debug session.
