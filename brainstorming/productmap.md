# Symon Ramos product map

- **Status** — The local build plan was approved on December 10, 2026. The design reference covers Home, Work, Blog, and Experience.
- **Goal** — Help a recruiter identify the owner’s focus, see relevant work, and download the résumé. Give an engineering reviewer enough detail to discuss a concrete decision and the resulting outcome.

## First release

| Destination | Content | Expected visitor action |
| --- | --- | --- |
| `/` | Symon Ramos, professional focus, portrait, selected work, latest post, compact experience, and contact | Find the flagship project, blog, or résumé from the homepage |
| `/work` | Selected work index with the flagship project first and relevant supporting projects below | Browse projects and open a case study |
| `/projects/[slug]` | Problem, personal contribution, meaningful decision, result, project visuals, and public demo or source links where available | Understand the work and reach the supporting evidence |
| `/blog` | A dated list of published posts with a short description for each | Browse what Symon has written and find a relevant article |
| `/blog/[slug]` | An article with a date, author, readable prose, and an optional related project | Read or share a post directly |
| `/experience` | Chronological work history with roles, companies, dates, and attributable outcomes | Review Symon’s work history and reach the résumé from shared navigation |
| `/resume.pdf` | Approved, searchable résumé PDF with the intended public contact information | Open or save the PDF from an explicit **Download résumé (PDF)** link |

Plan the blog authoring workflow for the first release. The first article appears when Symon publishes it. RSS and a larger project archive can follow when there’s a reason to add them. See the [blog plan](blog-plan.md).

## Timeline

See the [approved build plan](build-proposal.md) for the phased engineering rollout and its verification checks.

Phase 2 focuses on Home → Selected Work → Kwento Time. The case study shows who built the app, why a note belongs with the conversation and its participants, and how an edit appears on a second notecard. Three labeled illustrations stand in for app captures during review.

Phase 3 adds development-only résumé download testing and a local writing workflow to the same review branch as Phase 2. Approved Markdown moves from the private draft collection to the published collection. The public résumé and first authored post are pending Symon’s approval.

Phase 4 adds a local case-study scaffold and one ship check for local and GitHub PR verification. The Lighthouse gate requires 95 in Performance, Accessibility, and SEO on each of three mobile runs per audited route.

| Stage | Work | Ready to move on when |
| --- | --- | --- |
| 0. Research and planning | Benchmark portfolios, map the site, outline design and stack choices, and capture the security plan | Recommendations and open questions are recorded in this folder |
| 1. Content and direction | Select the audience and headline, rank projects, outline case studies, shortlist portraits, and agree on the blog workflow | The chosen direction is clear enough for a local prototype with labeled fixtures |
| 2. Local prototype | Build the Next.js homepage, selected-work index, one case study, blog index, article template, and experience page. Test phones, tablets, and desktop. Try a brief portrait-only animation. | The work, blog, experience, and résumé are easy to find across screen sizes, and the portrait stays still in reduced-motion mode |
| 3. Local release candidate | Finish case studies, verify the blog draft and publication workflow, optimize photos, add metadata, and test links and the production build | Readers can complete the applicable tasks below, and Symon has approved public copy and assets |
| 4. Hosting review | Choose the host and domain, verify HTTPS and headers on the actual responses, and validate indexing settings and URLs | The owner has approved publishing and the host checks pass |

## Content inventory

| Input | What to gather |
| --- | --- |
| Identity | Symon Ramos and the supplied hero subtitle. Confirm target roles and preferred public contact method. |
| Flagship project | [Kwento Time](https://kwentotime.netlify.app/), using examples from Conversation Threads in the mockup. Gather one design or engineering tradeoff, Symon’s scope, and an observable outcome for the case study. |
| Supporting projects | One or two projects that show different skills, with a screenshot or concise evidence for each |
| Work experience | Use the supplied résumé for roles and dates. Lead the CyberLock entry with Dynamic Audit Events and confirm the details cleared for public use. |
| Photography | A primary portrait, an optional second photo, and a crop approved for both desktop and mobile |
| Résumé | Public PDF version, final contact fields, selectable text, a stable filename, and a working download |
| Blog | An authoring workflow and any article Symon chooses to publish. Support an optional image, code sample, or related project link. |

## Review tasks

1. On a phone, ask a new reader to identify the owner’s professional focus and find the most relevant project. Ask them to say what the owner contributed after reading it.
2. Ask them to find and save the résumé and find a way to contact the owner. Record where they hesitate and what they expected a label to mean.
3. Ask them to find the blog from the homepage. Test a draft with the authoring workflow and check that a published sample opens directly. Test the homepage, case study, and article in the local build with a keyboard, reduced motion, and JavaScript disabled.
4. Use [the security and launch checks](security.md) and [the design review criteria](design-concepts.md) on a production build.

## Decision log

| Decision | Status |
| --- | --- |
| Symon Ramos, Next.js, personal projects, experience, blog, and downloadable résumé | Requested |
| Site as a career portfolio first, with peers and collaborators as a secondary audience | Proposed. Confirm target roles and primary audience. |
| Pure white background, light-blue accents, and Studio index styling in the editorial layout | Requested. The current mockup uses a left portrait beside “Hi, I’m Symon” and tests a new type pairing. |
| Portrait-only animation | Proposed. Start with a small transform and revisit Motion for React if the site needs coordinated animation. |
| Local Markdown for blog posts | Chosen. Symon writes in his own editor. Revisit Contentful if browser editing becomes useful. |
| Agent write access | Qualify Codex for Phase 1. Keep the shared context files and defer other editing agents until their guardrails can be verified. |
| Host, domain, analytics, public contact details, and assets | Open |
