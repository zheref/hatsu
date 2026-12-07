### Fixed

- **Plugin 1.0.4.** Run pull request guards on ordinary PR events, keep review updates, and pin workflow actions to full commits. The hosted guards skip forks. The consumer trailer job scans forks on GitHub-hosted runners and omits only the optional verdict write. The PR can edit its own workflow definition even though guard code comes from the event base. Review workflow changes independently and obtain maintainer sign-off (#658, #659).
