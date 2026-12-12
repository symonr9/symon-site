# Technology and Contentful options

## Proposed first release

| Area | Proposal | Tradeoff |
| --- | --- | --- |
| Framework | Next.js App Router with TypeScript. Prerender public pages where practical and use Server Components for content. | Leave client components for interactions that need browser state or animation. [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) |
| Styling | CSS custom properties and CSS Modules for a small, custom layout. Tailwind CSS is a reasonable alternative if utility classes suit the owner's workflow. | Both can use the same typography, color, and spacing choices. Choose one main authoring approach after comparing a page. |
| Motion | Start with CSS for links and focus and a simple portrait transform in CSS or the browser’s animation API. | Revisit Motion for React or GSAP only if the design needs coordinated transitions or a timeline. [Motion accessibility](https://motion.dev/docs/react-accessibility) · [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) |
| Content | Store structured project and experience data with the repo. Use local Markdown for blog posts, with trusted local MDX when a post needs an embedded component. | Public content edits can be versioned. Keep private drafts in a local workspace. [Next.js MDX guide](https://nextjs.org/docs/app/guides/mdx) |
| Hosting | Compare a managed Next.js deployment and static-file hosting after the local prototype. | Static export needs host-level headers and preprocessed images or a compatible custom image loader. A Next.js runtime offers native image optimization and room for Draft Mode or on-demand revalidation. [Next.js static export](https://nextjs.org/docs/app/guides/static-exports) |
| Quality | Type check, lint, and build locally. Use Chrome DevTools or Lighthouse, a keyboard pass, and a mobile Playwright smoke test for the résumé and case-study paths. | Add automation when the routes are stable enough to define expected behavior. [Lighthouse overview](https://developer.chrome.com/docs/lighthouse/overview/) |

A first case study needs a stable slug, title, short summary, dates, role, images with alt text, body, outcome, and optional approved links for live demo and source. Keep that shape independent of where the entries are stored so the pages can use the same fields if Contentful is adopted.

Prerender the blog index and published articles from local Markdown. Share image, prose, and code styles across articles and projects. Keep published slugs stable and exclude drafts from production routes and sitemap entries. See the [blog plan](blog-plan.md).

## Is Contentful worth adding?

| Option | Use when | What it costs to maintain |
| --- | --- | --- |
| Git-managed content | One owner edits a handful of pieces occasionally and is comfortable with Git. | Small content changes go through a commit and build. The site has no CMS account, quotas, or availability dependency. |
| Contentful at build time | A browser editor or media library would make regular publishing easier. | Keep the delivery token in the build environment. Trigger a rebuild on publication, including unpublishes and deletes, and retain the last good deploy if a new build fails. Test restored content and missing assets. [Delivery API](https://www.contentful.com/developers/docs/references/content-delivery-api/) · [Contentful webhooks](https://www.contentful.com/developers/docs/concepts/webhooks/) |
| Contentful with preview and a Next.js runtime | An editor needs to see drafts on the actual site before publishing or updates need on-demand revalidation. | Separate delivery and preview tokens, protect previews, scope revalidation, and test cache separation for draft content. [Contentful Next.js Draft Mode](https://www.contentful.com/developers/docs/tools/vercel/vercel-nextjs/using-draft-mode-to-fetch-unpublished-content-from-contentfuls-apis/) |

**First-release decision.** Symon will write in his editor using local Markdown. Revisit Contentful if a browser editor or shared media library would make the workflow easier. Keep the public résumé PDF independent of the content source.
