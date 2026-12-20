# Bankai IDE Canon

The canonical mapping from a repository's stack to the IDE that opens its worktree for vibe coding
and debug. [`hatsu:jajanken`](../claude/skills/jajanken/SKILL.md),
[`hatsu:godspeed`](../claude/skills/godspeed/SKILL.md) and
[`hatsu:mangekyo`](../claude/skills/mangekyo/SKILL.md) read this page; they never pick an IDE from
memory. [`SURFACES.md`](SURFACES.md) and [`using/README.md`](using/README.md) point here.

The stack is read from the target checkout: `nen repo classify --repo <path> --json` for the default
lane's `stack`, `nen shu detect --repo <path> --json` when no declaration is present, and the
handbook scenario from `nen repo scenario` / `nen canon resolve` when the consumer registry records
one. A stack this page does not name falls through to **Zed**.

When the installed `nen` carries `debug`, `nen debug canon` is the live mapping and
`nen debug launch [<worktree>]` is the launch: it writes the IDE debug configs without clobbering
user files and opens the canonical IDE. The table below is the fallback mapping for a binary that
lacks the verb.

## The rule

1. **Grok Build** is always opened in **IDE mode**, never Agent mode, when a worktree is launched
   for debug or vibe coding.
2. One stack maps to one IDE. A mixed tree uses the IDE of the lane the current effort touches; if
   two lanes of different IDEs are both in the delta, open the primary lane's IDE and name the other.
3. Debug is always started from that IDE. When `nen debug` is present, `mangekyo` runs
   `nen debug launch [<worktree>]`. That verb auto-launches debug only where the IDE supports it
   (Xcode). Everywhere else it opens the worktree with the pre-wired run/debug configuration and
   prints one copy-paste terminal command the maintainer fires from the IDE's own terminal.
4. If the installed `nen` lacks `debug`, warn that the binary is older, then fall back to this
   page's open commands. Never invent a substitute Nen verb.

## Mapping

| IDE | Stacks and trees | Open the worktree | Debug from the IDE terminal |
|---|---|---|---|
| **Grok Build** | TypeScript / Node: `nextjs`, `expo`, `gatsby`, `react`, `electron`, `node`, `bun-cli`, `claude-code-plugin`, and any other TS/Node lane | `grok-build --classic <worktree>` (IDE mode). Fall back to `cursor --classic <worktree>` only when `grok-build` is not on `PATH`, and emit a clear spawn/deprecation warning whenever that fallback is used. Never `cursor agent`, never an Agent window | the repository's declared `nen shu dev` / `nen shu run --target <name>` line, or the pack's own `pnpm`/`npm` debug script |
| **Xcode** | ALL Apple / Swift work on every platform Xcode supports: **iOS, iPadOS, macOS, watchOS, tvOS, visionOS**; SwiftPM packages; `.xcodeproj` / `.xcworkspace`; stacks `xcode-ios`, `xcode-macos`, handbook `swiftui-tca-uzf-v2` | `xed <worktree>` (or `open -a Xcode <project-or-workspace>`) | auto-launch: `xcodebuild` test/run for the declared scheme, or the Xcode debug session `mangekyo` starts when the host is macOS |
| **Android Studio** | `gradle-android` | `studio <worktree>` | `./gradlew installDebug` then the declared instrumented / UI test line |
| **IntelliJ IDEA** | `compose-desktop`, Kotlin, JVM, Java | `idea <worktree>` | `./gradlew run` or the declared JVM debug line |
| **PyCharm** | Python | `pycharm <worktree>` | the declared Python debug / `pytest` line |
| **GoLand** | Go | `goland <worktree>` | `go test` / Delve, as the declaration names |
| **RustRover** | Rust | `rustrover <worktree>` | `cargo test` / the declared debug line |
| **CLion** | C / C++ | `clion <worktree>` | the declared CMake / debug line |
| **PhpStorm** | PHP | `phpstorm <worktree>` | the declared PHP debug line |
| **RubyMine** | Ruby | `rubymine <worktree>` | the declared Ruby debug line |
| **DataGrip** | SQL | `datagrip <worktree>` | the declared SQL console / migration line |
| **Visual Studio** | .NET on **Windows**: `dotnet-winui`, C#, F#, ASP.NET, MAUI | `devenv <solution-or-worktree>` | the declared `dotnet` debug / test line |
| **JetBrains Rider** | .NET on **macOS**: the same .NET stacks | `rider <worktree>` | the declared `dotnet` debug / test line |
| **Zed** | fallback for every other stack: `prose`, docs, generic repos, lightweight multi-root reviews, `bankai-machinery` | `zed <worktree>` | the declared lint / test line, printed for the Zed terminal |

JetBrains IDEs cover everything JetBrains natively owns **except** plain TypeScript/Node, which stays
on Grok Build. Planned JetBrains stacks that Nen does not yet detect still map here: the row is the
language the tree shows, never a guess at a second IDE.

When `nen debug canon` is present, its resolution wins over a row this table still names. The table
stays the fallback for an older binary.

## Host notes

- On a host that cannot run the mapped IDE (Xcode off macOS, Visual Studio off Windows), `mangekyo`
  says so, opens **Zed** as the fallback viewer, and still prints the debug command for the canonical
  IDE on the host that can run it.
- Grok Build's adapter key remains `cursor` (`.cursor/`, `cursor-agent`). The product name in this
  canon is Grok Build. When `nen debug launch` is present, it opens Tier 1 with
  `grok-build --classic <worktree>` and itself falls back to `cursor --classic <worktree>` when
  `grok-build` is missing, with a spawn/deprecation warning. On the older-binary fallback, Tier 1
  opens with `grok-build --classic <worktree>`. Use `cursor --classic <worktree>` only when
  `grok-build` is not available on `PATH`, and emit a clear spawn/deprecation warning whenever that
  `cursor` fallback is used, so support stays resilient as future versions deprecate the `cursor` CLI.
- Opening an IDE writes nothing to git. `nen debug launch` may write IDE debug configs and does not
  clobber user-authored files. A missing CLI (`grok-build`, `cursor`, `xed`, `studio`, …)
  is reported by name with the install the vendor documents; the command is still printed for the
  maintainer to run.

## Graduation and modes

The IDE choice does not change with `lifecycle.mode`. Gon (`mvp-vibe`, and `jajanken` on any mode)
stays in the IDE beside the maintainer. Killua (`mvp-local`) orchestrates in an Agent window,
delegates authoring to subagents, and still hands debug to this canon in IDE mode. Kurapika
(`production`) uses the same mapping when a worktree is opened for debug. `nen debug lifecycle`
prints the mode when the installed `nen` carries `debug`.
