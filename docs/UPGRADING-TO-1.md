# Hatsu and Nen 1.x stability contract and upgrade guide

Use this guide when a repository still pins Nen 0.x. Start with the repository's
[dependency declaration](../nen/contract.json). A minimum of `1.0` accepts Nen
1.0.0 through the last 1.x release. The bootstrap pin selects one exact build.
Hatsu 1.0.4 pins Nen v1.1.0. A machine running 1.0.0 still meets the minimum,
but `nen shu tools --repo .` reports `BEHIND` and exits 7. Install the pinned
build for that checkout and run the check again. Keep the minimum at 1.0
unless the project uses features introduced in a later minor release.

## What stays compatible

An existing 1.x caller should keep working when it installs a newer 1.x release
without changing its arguments, configuration or output parser.

| Release | What can change | Example |
| --- | --- | --- |
| Patch | Fix behavior that contradicts the documented contract | Correct an error message that understates the Git requirement |
| Minor | Add optional behavior while preserving existing defaults | Add a skill or an optional flag. Raise the consumer minimum before using a new key |
| Major | Change an existing caller's obligations | Rename a skill, change its bare invocation, remove a flag or reinterpret a successful exit |

This covers skill names and arguments, Nen verbs and documented exit codes,
configuration keys, and the names, types and meanings of required output fields.
Keep the public `/v1` identifiers throughout 1.x. A parser may ignore additional
optional output fields. Continue to validate configuration strictly. In particular,
Nen rejects unknown unprefixed gates keys. See [Nen usage and exit codes](https://github.com/zheref/nen/blob/v1.1.0/docs/USAGE.md)
and [the dependency range](NEN-CONTRACT.md#the-range).

## Before changing a pin

Use Git 2.45 or newer for commands that disable lazy fetching. Record the current
plugin release, Nen pin and platform checksums for rollback. Check the
[Hatsu releases](https://github.com/zheref/hatsu/releases) and
[Nen v1.1.0 assets](https://github.com/zheref/nen/releases/tag/v1.1.0).
Wait for a published Hatsu 1.x release before regenerating consumer files.
A tag alone cannot supply a binary or its SHA256SUMS file.

On a machine shared with 0.x projects, set `HATSU_NEN_GLOBAL=0` before launching
the session. Put the verified binary for each checkout first on that session's
PATH. The opt-out prevents the host linker from changing the shared executable.
It does not select a binary. Check `command -v nen` in each shell.

## First PR — prepare the trusted base

Keep the 0.x pin. In `nen/gates.json`, add `"$schema": "nen.gates/v1"` alongside
`"version": 1`. Preserve all reviewer and policy settings. Validate with the
existing pinned toolchain and merge this change on its own. If both fields are
already on the base branch, continue from that base.

## Second PR — migrate the consumer

1. Start from the merged base. Set `dependency.minimum` to `"1.0"` and
   `dependency.pinned_ref` to `"v1.1.0"`. Compare the bootstrap script digest
   and platform hashes with the [reviewed pin](../nen/contract.json) and release
   checksums. Keep the repository's own project settings.
2. Set the schema in `nen/contract.json` to `nen.contract/v1` and in
   `nen/workflow.json` to `nen.workflow/v1`. Where present, update the schema
   and contract in `nen/decisions.json` to `nen.decisions/v1`. Keep both gates
   fields from the first PR.
3. Check scripts, fixtures and parsers against the published output identifiers.
   For example, match `nen.wc.catch-up/v1` for new catch-up reports. Preserve
   historical records. Check merge trailers, custom registries and scripts that
   parse merge subjects against the [repin history](history/nen-repins.md).
4. Update any Hatsu and handbook pins only to published releases. Regenerate
   adopted files from those releases with `hatsu:tenkai`. Record which changes
   between the old and new pins apply to this repository in the PR.

From the consumer root, with the verified Nen binary on PATH, run

```sh
nen --version
nen shu tools --repo .
nen schema check --repo .
```

Expect a 1.x version that meets the minimum, a satisfied Nen row and no schema
failures. If Nen asks for a repin, check the working directory and the minimum.
A 1.x binary refuses a 0.x pin. If validation names a legacy schema, correct
that declaration and its readers together. Run the repository's tests and
readiness checks on the branch before merging.

## Rollback

Revert the second PR as a unit through review. Restore the previous plugin and
the matching verified 0.x binary in that shell, then repeat the checks and tests.
The first PR can stay if the previous toolchain accepted the gates annotation.
If the previous checks still fail, pause further upgrades and compare the
restored files and executable with the versions recorded before the migration.
