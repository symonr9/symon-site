import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import {
  addHeadingIds,
  checkPost,
  collectionDirectory,
  postSlugs,
  publishedPosts,
  readPost,
  slugFromTitle,
  validSlug,
} from "../content/blog.mjs";

const [command, ...args] = process.argv.slice(2);

try {
  if (command === "new") {
    const title = args.join(" ").trim();
    const slug = slugFromTitle(title);
    if (!validSlug(slug)) throw new Error("Choose a title that makes a short URL slug using letters a–z and digits.");
    if (postSlugs("published").includes(slug)) throw new Error(`A published post already uses ${slug}.`);
    const directory = collectionDirectory("draft");
    mkdirSync(directory, { recursive: true });
    const path = join(directory, `${slug}.md`);
    try {
      writeFileSync(path, `---\ntitle: ${JSON.stringify(title)}\nsummary: ""\ndate: ""\n---\n\n`, { flag: "wx" });
    } catch (error) {
      if (error.code === "EEXIST") throw new Error(`A draft already uses ${slug}.`, { cause: error });
      throw error;
    }
    console.log(`Draft created at ${relative(process.cwd(), path)}\nPreview at http://127.0.0.1:3000/blog/preview/${slug}`);
  } else if (command === "check" && args.length <= 1) {
    const posts = publishedPosts();
    const routes = new Map([
      ["/", new Set(["main-content", "greeting", "selected-work", "experience-preview", "latest-post"])],
      ["/work", new Set(["main-content"])],
      ["/experience", new Set(["main-content", "resume", "dynamic-audit-events"])],
      ["/blog", new Set(["main-content"])],
      ["/projects/kwento-time", new Set(["main-content", "kwento-heading", "project-origin", "storyboard-heading", "shared-notes"])],
    ]);
    if (!posts.length) routes.get("/").delete("latest-post");
    for (const post of posts) routes.set(`/blog/${post.slug}`, addHeadingIds(fromMarkdown(post.markdown)).add("main-content"));
    const [slug] = args;
    if (slug) {
      if (!validSlug(slug)) throw new Error(`Invalid draft slug: ${slug}`);
      if (posts.some((post) => post.slug === slug)) throw new Error(`A published post already uses ${slug}.`);
      const draft = readPost("draft", slug);
      if (!draft) throw new Error(`Draft not found: ${slug}`);
      routes.set(`/blog/${draft.slug}`, addHeadingIds(fromMarkdown(draft.markdown)).add("main-content"));
      routes.get("/").add("latest-post");
      const errors = checkPost(draft, "draft", routes);
      if (errors.length) throw new Error(errors.join("\n"));
      console.log(`Draft ${slug} passed content checks.`);
    } else {
      const errors = posts.flatMap((post) => checkPost(post, "published", routes));
      if (errors.length) throw new Error(errors.join("\n"));
      console.log(`Checked ${posts.length} published blog post(s).`);
    }
  } else {
    throw new Error("Usage: npm run new-post -- \"Post title\" or npm run check:content -- [draft-slug]");
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : "Blog command failed.");
  process.exitCode = 1;
}
