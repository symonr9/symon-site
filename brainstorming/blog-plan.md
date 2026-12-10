# Blog plan

Symon chooses, writes, and approves every blog post. He writes local Markdown in his own editor. The site provides a straightforward way to start a draft, preview it, check it, and publish it when he’s ready.

## First release

| Surface | Scope |
| --- | --- |
| Homepage | Add **Blog** to the navigation. When a post is published, show the latest one after the flagship project with a title and one-line summary. |
| `/blog` | List published posts newest first with title, date, and summary. Start with a single chronological list. |
| `/blog/[slug]` | Show title, author, publication date, and article. Provide room for real screenshots, code snippets, and related work when the topic calls for them. |

## Local authoring workflow

| Step | What Symon does | What the site or tools handle |
| --- | --- | --- |
| Start | Enter a working title. | Create a blank draft with a suggested URL slug and fields for the title and summary. |
| Write | Write the post and attach images or an optional related project. | Apply the site’s typography and provide fields for captions and alternative text. |
| Preview | Open the draft in the local site. | Show the same page structure readers will see, including how it fits on a phone. Keep private draft text and its assets local. |
| Check | Review the draft and resolve any reported issues. | Flag missing metadata, duplicate slugs, missing image files or alternative text, and broken internal links. |
| Publish | Explicitly approve publishing. | Include the article in the Blog index, latest-post preview, and sitemap. Use a stable article URL and article-specific share metadata. |

Agents can create empty files and run the checks. Symon owns the text and final publish action. Drafts stay out of the production output, Blog index, and sitemap. When there are no published posts, show a plain empty state on the Blog page and let the homepage preview appear with the first article.

## First-release tools

- **Blank draft.** A proposed `npm run new-post` command creates a Markdown file with a suggested slug and authoring fields. Use trusted local MDX when a post needs an embedded component. [Next.js Markdown and MDX](https://nextjs.org/docs/app/guides/mdx)
- **Local preview.** Read the draft in the same article layout used by the live site. The production build reads published entries only.
- **Publish step.** The working proposal is to mark the local Markdown article ready for the next approved site deploy. Run the content checks before the deploy and preserve the URL after first publication. Add a separate command later if publishing as part of a site deploy becomes inconvenient.

Revisit Contentful if Symon later wants to write in a browser. Keep article fields and public URLs independent of the editor. See [technology options](technology-options.md).
