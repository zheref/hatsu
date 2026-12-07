# Moving the hosted pull-request guards

GitHub recorded `startup_failure` with zero jobs when HA-PR-#661 changed the trigger on an existing guard
path. The replacement path started in the probe. The trusted validator gained path compatibility in
[HA-PR-#666](https://github.com/zheref/hatsu/pull/666) before the move. [Independent review](https://github.com/zheref/hatsu/pull/661#issuecomment-7463614693)

The compatibility PR renames no workflows. For each pair under `.github/workflows/`, the validator
requires exactly one file and applies the same policy and check context at either path.

| Previous path | Installed path | Check context |
|---|---|---|
| `plugin-bump-check.yml` | `plugin-bump-check-pr.yml` | `check` |
| `pr-readiness.yml` | `pr-readiness-pr.yml` | `readiness` |
| `prose-size-check.yml` | `prose-size-check-pr.yml` | `prose-size-check` |
| `prose-ambiguity-check.yml` | `prose-ambiguity-check-pr.yml` | `canon-lint` |
| `surface-mirror-check.yml` | `surface-mirror-check-pr.yml` | `surface-mirror-check` |

Preflight discovers scripts from the paths installed on the selected base. Either path set lists
11 runnable guards and the PR-only readiness verdict. The mirror builder's exact push filter must
name the installed mirror guard. Move the filter and guard together.

HA-PR-#661 moves the five guards and the mirror builder filter together. The validator still
accepts the old spelling for each guard when checking an earlier base. Future workflow edits
require independent review and explicit maintainer sign-off before merge.
