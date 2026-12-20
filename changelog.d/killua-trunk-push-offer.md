### Changed

- After Killua completes a local merge onto `main` or the repository's trunk in `mvp-local`, `hatsu:godspeed` explicitly offers to push that trunk to `origin/<trunk>` and runs `git push origin <trunk>` only on the maintainer's explicit yes. `nen wc merge --into <trunk> --allow-main` stays strictly local. Killua still never pushes automatically, never opens a formal PR by default, never runs production CI gates by default, and never merges a public production remote.
