### The register shows each PR's ledger comment (zheref/hatsu#445)

- **`templates/rikugan.html` and `templates/rikugan.md` render a *Ledger* row** on every register and final row whose `ledgerLine` is set: nen `0.31.0`'s read-back of the PR's durable slice, its link and verdict. Before, the register's data carried the line, but the page the maintainer reads never showed it. Rows with no slice (issues, or a PR before its landing) show nothing new. The report examples carry one such line.
- **`docs/ab/futon.md` records AC-4 live**: an unattended `hatsu:futon SB@job/evals --idle` run on the sandbox opened one integration PR whose one valid slice the register now lists, both in its data and on its page.
