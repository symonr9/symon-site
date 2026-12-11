---
name: portfolio-ship-check
description: Run the Symon Ramos portfolio production verification and Lighthouse gate before committing or pushing portfolio changes.
---

Use the shared instructions in `tooling/infrastructure.md`. Run `npm run ship-check` from the repository root. For a stacked pull request, pass its target branch as `-- --base origin/branch-name`. Report affected routes, the lowest scores from the Lighthouse runs, and any failed check. Reports are in `test-results/lighthouse/`.
