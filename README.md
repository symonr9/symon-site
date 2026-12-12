# Symon Ramos

Symon Ramos is a personal portfolio and blog with selected projects, work experience, and a résumé section. The site includes Home, Work, the Kwento Time case study, Experience, and a blog written in local Markdown.

## Run locally

Use Node.js 22.19 or newer with npm. The PR workflow uses Node.js 24.

```sh
npm ci --ignore-scripts
npm run dev
```

Open [localhost:3000](http://127.0.0.1:3000). For a production-mode preview, run `npm run build` followed by `npm start`.

## Write a blog post

1. Run `npm run new-post -- "Your working title"`. Open the generated Markdown file in `content/drafts/` in your editor. The filename becomes the URL slug.
2. Run `npm run dev` and open the preview URL printed by the command. Fill in the summary and the publication date in `YYYY-MM-DD` format. Use `##` for the first section heading. Drafts and their images are Git-ignored.
3. Run `npm run check:content -- your-working-title` to check metadata, Markdown, images, and internal links.
4. When the post is approved, move its Markdown file and any images you reference to `content/posts/`. Keep the filename stable. Run `npm run verify` to check the production build. Published posts appear on Blog and in the sitemap. Home shows the latest one.

Keep images beside the article, using simple filenames with a post-specific prefix. Add alt text and an optional caption with `![Diagram of the request flow](./my-post-flow.png "Request flow")`. Use PNG, JPG, WebP, or AVIF. Use a root-relative link for other pages and `#section-your-heading` for a heading in the current post. Set `PORTFOLIO_SITE_URL` to the public origin when a host is approved so the sitemap uses the correct addresses.

Local development includes a clearly labeled sample PDF on Experience. Production shows the résumé availability message until a public PDF is approved.

## Start a case study

Run `npm run new-case-study -- "Your project title"` to create an empty Markdown draft in `content/case-studies/drafts/`. Add the project summary, optional public URL, share title and description, and an image with alternative text, its real dimensions, and a responsive `sizes` value. Put the image beside the draft and reference it as `./filename.png`. Run `npm run new-case-study -- --check your-project-title` to validate the fields for review. The draft gives you a starting point for a future case-study page.

## Verify changes

```sh
npx playwright install chromium
npm run ship-check
```

`npm run test:infra` exercises hook protocols, scope rules, agent definitions, and content checks. `npm run test:browser` builds the site and tests it on phone, tablet, and desktop. Its synthetic blog content uses a separate build directory to keep the normal local build free of test posts. See [runner setup and verification](tooling/infrastructure.md) for the native editor configuration and verification boundary.

`npm run ship-check` reports routes affected by the Git diff and runs `npm run verify` followed by the Lighthouse gate. Use `npm run ship-check -- --base origin/codex/portfolio-phase-one` when reviewing the stacked draft. GitHub Actions uses the PR’s target branch automatically.

The Lighthouse gate requires 95 or higher in Performance, Accessibility, and SEO on every run. It audits Home, Work, Kwento Time, Experience, Blog, and a synthetic article three times each with Lighthouse’s default mobile profile. The loopback audit build exercises release indexing metadata. Normal previews retain `noindex`. See `test-results/lighthouse/` for JSON and HTML reports. Set `CHROME_PATH` to a Chrome executable if the default browser cannot launch.

## Planning references

- [Project context](CONTEXT.md) records the brief and working decisions.
- [Approved build plan](brainstorming/build-proposal.md) sets the order of work and the checks for each phase.
- [Brainstorming notes](brainstorming/CONTEXT.md) index the research, design concepts, technology options, and Google security guidance.
- [Product map](brainstorming/productmap.md) tracks milestones and content needed for the first release.
