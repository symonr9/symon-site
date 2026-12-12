import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { imageSize } from "image-size";
import { fromMarkdown } from "mdast-util-from-markdown";
import { parse } from "yaml";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reservedSlugs = /^(?:media|preview|con|prn|aux|nul|com[1-9]|lpt[1-9])$/;
const imageTypes = new Map([
  [".avif", "image/avif"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);

/** @typedef {"published" | "draft"} Collection */
/** @typedef {{ slug: string, title: string, summary: string, date: string, markdown: string }} Post */
/** @typedef {ReturnType<typeof fromMarkdown>} MarkdownTree */
/** @typedef {MarkdownTree | MarkdownTree["children"][number] | import("mdast").PhrasingContent | import("mdast").ListItem} MarkdownNode */

/** @param {string} title */
export function slugFromTitle(title) {
  return title.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** @param {string} slug */
export function validSlug(slug) {
  return slug.length <= 100 && slugPattern.test(slug) && !reservedSlugs.test(slug);
}

/** @param {Collection} collection */
export function collectionDirectory(collection) {
  const folder = collection === "published" ? "posts" : "drafts";
  return process.env.PORTFOLIO_BLOG_DIR
    ? resolve(/* turbopackIgnore: true */ process.env.PORTFOLIO_BLOG_DIR, folder)
    : join(process.cwd(), "content", folder);
}

/** @param {Collection} collection */
export function postSlugs(collection) {
  const directory = collectionDirectory(collection);
  if (!existsSync(/* turbopackIgnore: true */ directory)) return [];
  return readdirSync(/* turbopackIgnore: true */ directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && entry.name !== "CLAUDE.md")
    .map((entry) => entry.name.slice(0, -3));
}

/** @param {string} date */
function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(`${date}T`);
}

/** @param {Collection} collection @param {string} slug @returns {Post | undefined} */
export function readPost(collection, slug) {
  if (!validSlug(slug)) return undefined;
  const path = join(/* turbopackIgnore: true */ collectionDirectory(collection), `${slug}.md`);
  if (!lstatSync(/* turbopackIgnore: true */ path, { throwIfNoEntry: false })?.isFile()) return undefined;

  const source = readFileSync(/* turbopackIgnore: true */ path, "utf8");
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${slug}.md needs YAML front matter between two --- lines.`);
  const fields = parse(match[1], { maxAliasCount: 0 });
  const { title, summary, date } = fields ?? {};
  if (typeof title !== "string" || !title.trim()) throw new Error(`${slug}.md needs a title.`);
  if (summary != null && typeof summary !== "string") throw new Error(`${slug}.md summary must be text.`);
  if (date != null && date !== "" && (typeof date !== "string" || !validDate(date))) {
    throw new Error(`${slug}.md date must be a real calendar date in YYYY-MM-DD format.`);
  }
  const post = { slug, title: title.trim(), summary: summary?.trim() ?? "", date: date ?? "", markdown: match[2].trim() };
  if (collection === "published" && (!post.summary || !post.date || !post.markdown)) {
    throw new Error(`${slug}.md needs a summary, date, and article body before publication.`);
  }
  return post;
}

export function publishedPosts() {
  return postSlugs("published").map((slug) => {
    const post = readPost("published", slug);
    if (!post) throw new Error(`Invalid published post filename: ${slug}.md`);
    return post;
  }).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** @param {string} date */
export function formatPostDate(date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

/** @param {Collection} collection @param {string} file */
export function readBlogImage(collection, file) {
  const type = imageTypes.get(extname(file).toLowerCase());
  if (!type || !/^[a-z0-9][a-z0-9_-]*\.[a-z0-9]+$/i.test(file)) return undefined;
  const path = join(/* turbopackIgnore: true */ collectionDirectory(collection), file);
  if (!lstatSync(/* turbopackIgnore: true */ path, { throwIfNoEntry: false })?.isFile()) return undefined;
  const bytes = readFileSync(/* turbopackIgnore: true */ path);
  try {
    const { width, height, type: format } = imageSize(bytes);
    if (!width || !height || (type !== `image/${format}` && !(type === "image/jpeg" && format === "jpg"))) return undefined;
    return { bytes, width, height, type };
  } catch {
    return undefined;
  }
}

/** @param {MarkdownNode} node @returns {Generator<MarkdownNode>} */
function* nodes(node) {
  yield node;
  if ("children" in node) {
    for (const child of node.children) yield* nodes(child);
  }
}

/** @param {MarkdownNode} node @returns {string} */
function text(node) {
  if (node.type === "text" || node.type === "inlineCode") return node.value;
  return "children" in node ? node.children.map(text).join("") : "";
}

/** Add stable IDs to article headings and return the set for link validation.
 * @param {MarkdownTree} tree
 */
export function addHeadingIds(tree) {
  const ids = new Set();
  for (const node of nodes(tree)) {
    if (node.type !== "heading") continue;
    const base = `section-${slugFromTitle(text(node)) || "heading"}`;
    let id = base;
    for (let suffix = 2; ids.has(id); suffix += 1) id = `${base}-${suffix}`;
    node.data = { ...node.data, hProperties: { id } };
    ids.add(id);
  }
  return ids;
}

/** @param {string} url */
export function blogImageName(url) {
  return url.startsWith("./") ? url.slice(2) : "";
}

/** @param {Post} post @param {Collection} collection @param {Map<string, Set<string> | undefined>} routes */
export function checkPost(post, collection, routes) {
  const errors = [];
  if (!post.summary || !post.date || !post.markdown) errors.push("Add a summary, date, and article body before publishing.");
  const tree = fromMarkdown(post.markdown);
  const headings = addHeadingIds(tree);
  const parts = [...nodes(tree)];
  const definitions = new Map();
  for (const part of parts) {
    if (part.type === "definition" && !definitions.has(part.identifier)) definitions.set(part.identifier, part.url);
  }
  for (const part of parts) {
    if (part.type === "html") errors.push("Use Markdown in the article body instead of raw HTML.");
    if (part.type === "heading" && part.depth === 1) errors.push("Start article sections at level 2 (##).");
    if (part.type === "image" || part.type === "imageReference") {
      const url = part.type === "image" ? part.url : definitions.get(part.identifier) ?? "";
      if (!part.alt?.trim()) errors.push(`Add alternative text for ${url}.`);
      try {
        if (!readBlogImage(collection, blogImageName(url))) errors.push(`Image ${url} must be a valid local image beside the post.`);
      } catch {
        errors.push(`Could not read image ${url}.`);
      }
    }
    if (part.type === "link" || part.type === "linkReference") {
      const url = part.type === "link" ? part.url : definitions.get(part.identifier) ?? "";
      if (/^(https?:\/\/|mailto:)/i.test(url)) continue;
      if (url.startsWith("#") && headings.has(url.slice(1))) continue;
      if (url.startsWith("/") && !url.startsWith("//") && !url.includes("\\")) {
        const target = new URL(url, "https://portfolio.invalid");
        const pathname = target.pathname.replace(/\/$/, "") || "/";
        const anchors = routes.get(pathname);
        if (routes.has(pathname) && (!target.hash || anchors?.has(target.hash.slice(1)))) continue;
      }
      errors.push(`Broken or unsupported link: ${url}`);
    }
  }
  return [...new Set(errors)].map((message) => `${post.slug}.md: ${message}`);
}
