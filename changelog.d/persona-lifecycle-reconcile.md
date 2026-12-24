### Changed

- Reconciled Gon (`mvp-vibe`), Killua (`mvp-local`) and Kurapika (`production`) across always-loaded rules, manifests, skills and persona docs. In `mvp-local`, `hooks/guard-base-branch.sh` allows a non-force `git push origin <trunk>` after the maintainer's explicit yes; force forms stay blocked in every mode, and trunk pushes stay blocked in `production`, `mvp-vibe` and when `lifecycle.mode` is unset.
