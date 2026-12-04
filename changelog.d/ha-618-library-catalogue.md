### Added

- **`zheref/bankai-library` is registered in `nen/repos.json`** (Refs zheref/hatsu#618), under `pending_onboarding`, so `nen repo resolve bankai-library` and `nen repo classify --target zheref/bankai-library` read it as a consumer at G2. It has no product code yet. The `library` kind is to be declared in the repository's own `nen/contract.json` (it has no `nen/` yet), not here; `docs/config/repos.json.md` says so, and that Hatsu's own checkout reads its kind as `unknown`.
