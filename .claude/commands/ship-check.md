---
description: Run portfolio production checks, browser tests, and the Lighthouse gate.
---

Run `npm run ship-check`. For a stacked pull request, pass `-- --base origin/branch-name`. Report the affected routes, the lowest Lighthouse scores, and any failed check. Review reports under `test-results/lighthouse/`.
