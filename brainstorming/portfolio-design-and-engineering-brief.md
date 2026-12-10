# Symon Ramos portfolio design and engineering

Finish the product design before starting code. The portfolio should help visitors understand Symon’s experience, see what he built, read his writing, and find his résumé. The eventual repo should give human contributors and coding agents the same written rules and a reliable way to check changes.

## In scope

- **Product design.** Continue from the local homepage, Selected Work, Kwento Time case study, Blog, and Experience mockups. Keep the white page, light-blue accents, Polaroid portrait, and phone, tablet, and desktop layouts. See the [design notes](design-concepts.md) and [product map](productmap.md).
- **First design pass.** Refine the Kwento Time case study around Conversation Threads and shared notes. Keep the current Work index and public product screenshots as the starting point. The page should make the product understandable quickly and give the reader one concrete example of what Symon built and why it mattered.
- **Next.js standards.** Plan for App Router, strict TypeScript, Tailwind, and Server Components by default. Put interactive client code in leaf components, use `next/image` for images and `next/font` for fonts, and define semantic structure, keyboard behavior, WCAG AA contrast, and SEO and Open Graph metadata for each route. Set design tokens early and keep portrait motion brief and compatible with reduced motion.
- **Shared engineering workflow.** Plan change-based test suites with versioned, vendor-neutral rules and predictable command-line checks. Cover secret files, generated lockfile edits, destructive commands, formatting, type checking, lint, design tokens, route metadata, and internal links. Keep the after-edit checks fast and reserve production builds and browser checks for a review or ship check.
- **Agent workflows and tools.** Plan project-level Google Modern Web Guidance, UI craft, read-only performance and accessibility review, and content editing. Specify `/new-case-study` and `/ship-check` with portable entry points. Evaluate typed project and article schemas, Playwright and Next.js DevTools integration, separate worktrees for parallel polish, and the requested Lighthouse CI threshold for agent pull requests.

## Kwento Time case study

**Symon’s role.** Symon created Kwento Time solo. He led the research, designed and implemented the app, and made the product and engineering decisions. Put this credit near the top of the case study so readers know who did the work before they see the feature walkthrough.

**The product insight.** Symon found that taking notes about people often means taking notes about a conversation or activity several people shared. He wanted Kwento Time to reflect how people know each other and what they do together. Users can describe relationships between two other people, and Conversation Threads give a shared conversation a place in that network. A note from the conversation can appear on each participant’s notecard. [Kwento Time App Store listing](https://apps.apple.com/us/app/kwento-time/id6792349585)

**Example to show on the page.** Alex and Sam are two people in one Kwento Time notebook. The notebook owner saves a note from a conversation with both of them. The thread gives the note a topic, and either person’s notecard gives the owner a way to find it later. The diagram describes the experience.

```mermaid
flowchart TB
    Thread["Conversation thread"] -->|contains| Note["Note about a group conversation"]
    Note -->|appears on notecard| Alex["Alex"]
    Note -->|appears on notecard| Sam["Sam"]
    Alex <-->|relationship between people| Sam
```

**Shared edit.** Both notecards show the same note. If the owner changes “Dinner at 6” to “Dinner at 7” from Alex’s notecard, Sam’s notecard shows “Dinner at 7” when the owner opens it. This is confirmed behavior. The example uses fictional names and text.

**Three annotated app screenshots.** Use one demo conversation and follow the same note through the three screens.

| Frame | Screen and annotation |
| --- | --- |
| 1. Open the note | Show “Dinner at 6” on Alex’s notecard. Point to the note in its Conversation Thread. |
| 2. Save the edit | Show “Dinner at 7” in the note editor. Point to the changed time and the save action if visible. |
| 3. Check the other notecard | Open Sam’s notecard and point to “Dinner at 7” in the same conversation. |

The proposed layout places the screenshots in a row where the annotations fit and stacks them in the same order on smaller screens. Each frame has a caption that describes what changed. The screenshots still need to be captured from a demo notebook or supplied by Symon for approval.

### Proposed page layout

This sketch shows the reading order and where the app evidence fits. The words on the screen are illustrative.

```text
← Selected work

Kwento Time                           Live product ↗
Solo creator · Research, design, and engineering

The problem
One conversation can include several people.
How do you find the same detail the next time you see either one?

One note across two notecards
[ Alex’s notecard ]   [ Edit the note ]   [ Sam’s notecard ]
   Dinner at 6           Change to 7          Dinner at 7

How shared notes work
Explain the decision to keep the note connected to the thread
and the people involved. Show the effect of editing it once.

← Selected work
```

On wide screens, line up the three screenshot captions in a single row. On smaller screens, keep each caption with its screenshot and show the frames in order down the page. Use one annotation per frame and repeat the key information in the captions so that the example makes sense without zooming in.

**Working proposal for engineering detail.** Keep one short section after the screenshots. Explain the choice, the alternative Symon considered if he can share it, and the result the reader has just seen. The note’s storage and update mechanics need confirmation before they appear in the case study. A deeper technical article can be considered separately.

**Design review.** A reader should be able to say who built Kwento Time, why one note needs to appear under several people, and what changes after an edit.

## Experience page

Use Symon’s résumé as the reference for work history. The proposed order leads with his senior engineering role at CyberLock and sorts earlier roles by end date. Dates sit beside each role on wide screens and above it on phones.

| Role | Dates from the résumé | Proposed emphasis |
| --- | --- | --- |
| Senior Software Engineer, CyberLock, Inc. | June 2020–present | Ownership across frontend and backend systems, with Dynamic Audit Events as the lead contribution. |
| Software Developer / Teaching Assistant, Oregon State University | June 2017–March 2020 | Engineering web applications and teaching. |
| Engineer Intern, Portland General Electric | June–December 2019 | React and PowerApps work for an intranet migration. |
| Production Control Intern, ON Semiconductor | April–September 2018 | Production automation using C# and .NET. |

**Dynamic Audit Events.** This is the confirmed lead example for CyberLock. Symon co-developed the feature. His résumé identifies the video-processing layer and two React dashboards as his own work. The proposed copy names his contribution and explains how it helped operators find footage tied to audit events. Clear the final wording before publishing.

**Placement.** Keep Dynamic Audit Events as a featured highlight inside the CyberLock entry. The proposed layout places a short contribution summary first and a link to the product’s 2026 ESX Innovation Award in Video Analytics below it. [Electronic Security Expo award announcement](https://esxweb.com/esx-announces-2026-innovation-awards-winners/)

The résumé is a reference for the page. The downloadable PDF still needs public approval.

## Blog

**Authoring ownership.** Symon chooses, writes, and approves all articles in local Markdown. The first release includes the blog publishing workflow. Show a homepage preview and a Blog index entry once he publishes an article.

**Proposed workflow.** Create a blank draft with a `new-post` command, preview it on the local site, and check required fields, alternative text, and links. The working proposal is to mark an article ready and include it in the next approved site deploy. See the [blog plan](blog-plan.md).

## Proposed engineering approach

- **Shared checks.** Keep deterministic checks in versioned repository commands. Codex and Claude Code can call them from their own hooks. For a local runner, confirm which hooks and permissions it actually supports. Use a required CI check for merge enforcement when CI is in scope. [Codex hooks](https://learn.chatgpt.com/docs/hooks) · [Claude Code hooks](https://code.claude.com/docs/en/hooks)
- **Agent write access.** Only environments that enforce the guardrails can edit the repository. Verify that each can exercise the checks below before granting write access. CI adds a merge check after edits. Local controls enforce limits before a file read, file write, or shell command takes effect. [Codex permissions](https://learn.chatgpt.com/docs/permissions) · [Claude Code sandboxing](https://code.claude.com/docs/en/sandboxing)
- **First rollout.** Qualify Codex and Claude Code against the same guardrails using their own configuration. Keep the policy and check commands in the repository so a local-model runner can qualify later. Each environment earns write access independently.
- **Secrets and guidance.** Keep secrets outside the agent’s workspace or use an enforced access policy. Shell hooks cover selected tool calls and the Claude shell sandbox on Windows requires WSL2. Pin the Google guidance source and document how to use it in a runner that does not install it automatically. [Claude Code sandboxing](https://code.claude.com/docs/en/sandboxing) · [Google Modern Web Guidance setup](https://developer.chrome.com/docs/modern-web-guidance/get-started)

| When | What the environment must enforce |
| --- | --- |
| Before an action | Reject protected environment-file reads and writes, manual edits to the generated npm lockfile, and destructive shell commands outside the approved scope. |
| After a supported edit | Call the shared formatter and applicable lint or design token checks with the changed paths. |
| Before handoff | Run the required checks for the change. A type error, failing lint check, or broken route check must produce output the agent can use to fix it. |

Use harmless fixtures to verify the blocked actions, and confirm that ordinary edits and approved npm-managed lockfile changes still work. Give advice-only access to a runner that has yet to qualify, with the same safeguards around protected reads.

### Proposed checks by change

| Change | Check before handoff |
| --- | --- |
| Planning notes only | Check formatting and links in the changed notes. |
| Blog or case study content | Validate required fields, images, and links. Preview the affected page and confirm drafts stay out of the production build when publishing behavior changes. |
| Component, style, or route | Run lint and type checking. Check affected screens in a browser. For route changes, also verify metadata, internal links, and a production build. |
| Hooks, dependencies, or release settings | Run the guardrail checks for the affected environments and verify a clean install and production build when the dependency or build setup changes. |

Keep checks after individual writes focused on the changed paths. The requested PR gate runs Lighthouse CI for every agent-opened pull request with minimum scores of 95 for Performance, Accessibility, and SEO. Define the routes and test conditions during implementation planning so the results can be compared.

## Approved build order

Symon approved the build order on December 10, 2026. Qualify the editing environments, build the Home → Selected Work → Kwento Time path, add Experience and blog authoring, verify a local production build, and review the public release separately. See the [build plan](build-proposal.md) for what each phase delivers and how to verify it.

## Open questions

- Confirm the proposed short engineering section for Kwento Time and verify any explanation of storage or updates against Symon’s implementation.
- Who will capture or supply the three app screenshots from a demo notebook?
- Confirm the public wording for the Dynamic Audit Events highlight inside Experience.
- Confirm whether a placeholder-only `.env.example` is an exception to the `.env*` rule. Verify the guardrails in the actual Codex and Claude Code environments before granting write access.
- How will the first release host the site, serve optimized images, and run browser verification? Draft previews will be local.
- Which résumé version can visitors download?

## Deferred

- Application code, setup scripts, hook configuration, tool installation, and CI changes follow product-design review and explicit approval to begin implementation.
- A separate Dynamic Audit Events case study is outside the first release. Experience carries the highlight.
- Revisit Contentful if Symon wants a browser editor later.
- Local-model runner qualification follows the first rollout. The shared rules and checks apply when that runner is added.
