### Fixed

- **Plugin 1.0.4.** Run pull request guards on ordinary PR events, keep review updates, continue skipping fork heads and pin workflow actions to full commits. The PR can edit its own workflow definition even though guard code comes from the event base. Review workflow changes independently and obtain maintainer sign-off (#658, #659).
