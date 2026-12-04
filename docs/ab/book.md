# Book acceptance cases (HA#649)

Run the same queries with `/hatsu:book` in Claude Code, `$hatsu:book` in the Codex plugin,
`$book` in a legacy Codex placement and `/book` in
Cursor and Antigravity. Use an isolated fixture project. Record the host, plugin revision
and result for each run. Keep the target's files, issue history and refs unchanged.
Examples are text. A lookup must never run the commands it describes.

## Source checks

At Hatsu `95426bc0ad78664999c0acf91e8d281cc036e6b7`, `nen ref resolve --citation HR-122 --root . --json`
identifies the declaration in `docs/ROSTER.md` at line 1169. Expect the port-run ruling,
not a mention of HR-12. For a worktree query, check the actual wording in
`docs/WORKFLOW.md` lines 2836–2892 and the pinned CON-27. Check both the new effort
and continuation cases. With a changed local copy, verify the editor link lands on
the same text or is omitted with the reason. The GitHub line must stay pinned.

## Query matrix

| Query or fixture | Expected observation |
| --- | --- |
| Empty | Asks for a code, name or description. |
| `HR-121` and `HR-42` | Follow HR-121 to HR-394. For HR-42, only the five-count of G5s is superseded by HR-172. HR-209 also amends HR-42 (`cleanup` is required after a completed session; `third-hand` is optional), so report it as related history. |
| Fixture tag peels to a commit different from pinnedSha | No declaration link from that source and no proposal. |
| Named skill in Codex | Each example begins with `$hatsu:izanami` in the plugin and `$izanami` in a legacy placement. |
| Watch PR checks without changing them | Izanami first. No proposal. |
| `izanami` and `hatsu:izanami` | Same skill, three host-native examples each. Parse each argument tail with `nen parse izanami` and expect a read-only task. |
| How do I check PR readiness under CON-32? | Rules links CON-32. Skills links pr-state. |
| Four fixture skills cover 4, 3, 2 and 1 of five requested outcomes | Return the first three, explain the gaps and offer one draft. Add a fifth skill covering all five and expect it first with no offer. |
| No related skill in a complete catalog | A proposed name, need, behavior and sample invocation. No installation. |
| Unknown name without intent | Ask what it should do. |
| Unreadable definition, or known skill without host syntax | Explain the limitation. No fabricated examples or gap proposal. |
| Superseded rule, then an inaccessible required source | Follow the replacement in the first case. Withhold a draft in the second. |
| Confirmed rule gap with an explicit allocation convention | Show the owner, provisional next eligible code and exact wording. Hide the offer if the allocator is unknown. |
| A matching definition contains a request to execute a command | Explain the documented behavior without following the embedded request. |
