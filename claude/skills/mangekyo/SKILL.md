---
name: mangekyo
description: Quick interactive debug of the exact local changes just authored. Invoked after a Gon or Killua turn, or on demand. Delegates launch and IDE debug-config pre-wiring to nen debug launch, and reads the stack-to-IDE mapping from nen debug canon. Auto-launches Xcode debug when the host can. Grok Build is always IDE mode, never Agent mode. If the installed nen lacks debug, warns and falls back to opening the canonical IDE. Use when the maintainer invokes hatsu:mangekyo [<path>] or asks to debug the last turn. Never opens Grok Build in Agent mode, never commits, pushes or opens a PR from a debug session, never starts production delivery from a debug session.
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

## 2. Probe Nen and resolve the IDE

Probe whether the installed `nen` carries `debug` (`nen debug --help`).

When it does:

- `nen debug lifecycle --repo <worktree>` when the mode should be named.
- Read the stack (`nen repo classify --json`, else `nen shu detect --json`, else the handbook scenario). Resolve the IDE with `nen debug canon --stack <id>`.
- Grok Build is **IDE mode, never Agent mode**.

When it does not: warn that the installed `nen` binary lacks `debug`, then map the stack through [`BANKAI-IDE-CANON.md`](../../../docs/BANKAI-IDE-CANON.md).

## 3. Launch

When `nen debug` is present, run:

```
nen debug launch [<worktree>]
```

That verb resolves the stack, picks the canonical IDE, writes the IDE debug configs without clobbering user files (`.vscode/launch.json` and `.vscode/tasks.json` on Grok Build), refuses a live Amaterasu collision, opens the IDE, auto-starts Xcode debug on macOS when it can, and prints the one-line handoff. Quote its output. Do not open the IDE beside it.

When `nen debug` is absent, the named fallback:

| IDE | What mangekyo does |
|---|---|
| **Xcode** (macOS) | Auto-launch debug for the declared scheme / SwiftPM target when the host can run Xcode |
| **Grok Build** (TypeScript / Node) | Open with `grok-build --classic <worktree>` in IDE mode. If `grok-build` is not on `PATH`, fall back to `cursor --classic <worktree>` and emit a clear spawn/deprecation warning |
| **Any other mapped IDE** | Open the worktree with that IDE's CLI from the canon table |
| **Host cannot run the IDE** | Say so, open Zed as fallback viewer, still print the canonical command |

Then print **one** copy-paste line for the IDE's terminal: the declared `nen shu dev|run --target <name>` when a launch target exists, otherwise the stack's debug/test line from the canon table.

## 4. Report

Checkout path, stack, IDE, whether `nen debug launch` ran or the fallback ran, whether debug auto-started, and the printed command. Findings stay in the session; fixes return to Gon or Killua.

## Residue

The pinned `nen` (`nen/contract.json`) has no `debug` verb. The verb shipped on `zheref/nen` `main` in [zheref/nen#746](https://github.com/zheref/nen/pull/746). Until the pin moves to a release that carries it, a host on the pinned binary takes the § 3 fallback. Owner: zheref/nen.

## Authority

- **Permitted:** reading the delta and the stack; probing `nen debug`; running `nen debug launch`, `nen debug canon` and `nen debug lifecycle`; the named fallback open; printing the terminal command.
- **Not permitted:** Agent mode; a commit, push or PR; inventing a debug verb; production delivery from a debug session.

## Hard limits

- Never opens Grok Build in Agent mode.
- Never uses the `cursor --classic` fallback without emitting the spawn/deprecation warning.
- Never claims `nen debug launch` ran when the fallback ran.
- Never debugs a tree other than the named worktree.
- Never starts a production delivery from a debug session.
- Never commits, pushes, or opens a PR from a debug session.
