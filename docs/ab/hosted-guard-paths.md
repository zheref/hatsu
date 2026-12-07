# Moving the hosted pull-request guards

GitHub recorded `startup_failure` with zero jobs when HA-PR-#661 changed the trigger on an existing guard
path. The replacement path started in the probe. Land path compatibility in the trusted validator
before HA-PR-#661 moves the files. [Independent review](https://github.com/zheref/hatsu/pull/661#issuecomment-7463614693)

The compatibility PR renames no workflows. For each pair under `.github/workflows/`, the validator
requires exactly one file and applies the same policy and check context at either path.

| Current path | Replacement path | Check context |
|---|---|---|
| `plugin-bump-check.yml` | `plugin-bump-check-pr.yml` | `check` |
| `pr-readiness.yml` | `pr-readiness-pr.yml` | `readiness` |
| `prose-size-check.yml` | `prose-size-check-pr.yml` | `prose-size-check` |
| `prose-ambiguity-check.yml` | `prose-ambiguity-check-pr.yml` | `canon-lint` |
| `surface-mirror-check.yml` | `surface-mirror-check-pr.yml` | `surface-mirror-check` |

Preflight discovers scripts from the paths installed on the selected base. Either path set lists
11 runnable guards and the PR-only readiness verdict. The mirror builder's exact push filter must
name the installed mirror guard. Move the filter and guard together.

The old paths are removed later. After HA-PR-#661 renames the workflows, remove support for the old
spellings from the validator and update any remaining references. Future workflow changes require independent review and explicit maintainer sign-off before merge.
