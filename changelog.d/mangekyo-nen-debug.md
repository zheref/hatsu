### Changed

- `hatsu:mangekyo` launches and pre-wires IDE debug configs through `nen debug launch`, and reads the stack-to-IDE mapping from `nen debug canon`. If the installed `nen` lacks `debug`, it warns and falls back to opening the canonical IDE in IDE mode (`grok-build --classic`, or `cursor --classic` with a deprecation warning when `grok-build` is missing).
- `jajanken` and `godspeed` read `lifecycle.mode` through `nen debug lifecycle` when that verb is present.
