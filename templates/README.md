# Pull request workflow templates

Use `hatsu:tenkai` from a published release to render consumer workflows.
Review the generated diff before adoption. Keep repository-specific runner
and reviewer settings in the consumer configuration.

The [readiness workflow](pr-readiness.yml) listens for pull requests and reviews.
The [trailer workflow](forbidden-commit-trailers.yml) listens for pull requests.
Both skip fork heads. Keep actions pinned to complete commit IDs with release
comments. The trailer job uses `github.event.pull_request.base.sha`. Portable
readiness uses the repository's declared base even for a stacked PR.
The event merge commit can include PR changes, including the workflow itself.
An in-job guard cannot enforce its own presence. Review changes under
`.github/workflows/` separately.

See [gate configuration](../docs/GATE-CONFIGURATION.md) for required checks
and [agent attribution](../docs/AGENT-ATTRIBUTION.md) for the trailer verdict.
