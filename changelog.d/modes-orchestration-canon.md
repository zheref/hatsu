### Changed

- Killua and Kurapika main sessions orchestrate only: they spawn complexity-sized subagents and never author code in the main session. Gon remains the interactive IDE exception.
- `jajanken` runs Gon on any repository regardless of `lifecycle.mode`, with no mode flip. `godspeed` still requires `mvp-local`.
- Local merges onto `main`/trunk when no integration branch exists are Killua-only. Gon reaches `main` through an integration branch or a formal PR.
- `Gon`, `Killua` and `Kurapika` are reserved work-mode names. Manual sessions follow that persona; agent-spawned sessions inherit Killua or Kurapika permissions from `lifecycle.mode`, never Gon.
- Tier 1 TypeScript/Node IDE launch defaults to `grok-build --classic`, falling back to `cursor --classic` only when `grok-build` is absent, with a spawn/deprecation warning.
