# Symon Ramos

Symon Ramos is a personal portfolio and blog with selected projects, work experience, and a résumé section. The local Next.js skeleton includes Home, Work, the Kwento Time case study, Experience, and the Blog empty state.

## Run locally

Use Node.js 22.13 or newer with npm.

```sh
npm ci --ignore-scripts
npm run dev
```

Open [localhost:3000](http://127.0.0.1:3000). For a production-mode preview, run `npm run build` followed by `npm start`.

## Verify changes

```sh
npx playwright install chromium
npm run verify
```

`npm run test:infra` exercises hook protocols, scope rules, agent definitions, and frontend checks. `npm run test:browser` builds the site and tests it on phone, tablet, and desktop. See [runner setup and verification](tooling/infrastructure.md) for the native editor configuration and verification boundary.

## Planning references

- [Project context](CONTEXT.md) records the brief and working decisions.
- [Approved build plan](brainstorming/build-proposal.md) sets the order of work and the checks for each phase.
- [Brainstorming notes](brainstorming/CONTEXT.md) index the research, design concepts, technology options, and Google security guidance.
- [Product map](brainstorming/productmap.md) tracks milestones and content needed for the first release.
