import { lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { imageSize } from "image-size";
import { parse, stringify } from "yaml";
import { slugFromTitle, validSlug } from "../content/blog.mjs";

const folder = resolve(process.env.PORTFOLIO_CASE_STUDY_DIR ?? "content/case-studies/drafts");
const args = process.argv.slice(2);
const imageFile = /^\.\/[a-z0-9][a-z0-9_-]*\.(?:png|jpeg|jpg|webp|avif)$/i;

function create(title) {
  const slug = slugFromTitle(title);
  if (!validSlug(slug)) throw new Error("Choose a title that makes a short URL slug using a–z and digits.");
  if (slug === "kwento-time") throw new Error("The live Kwento Time case study already uses this slug.");
  const fields = stringify({
    title,
    summary: "",
    projectUrl: "",
    shareTitle: "",
    shareDescription: "",
    heroImage: { path: "", alt: "", width: null, height: null, sizes: "" },
  });
  const draft = `---\n${fields}---\n\n## Context\n\n## My contribution\n\n## Decision and tradeoff\n\n## Result\n\n## Evidence\n`;
  mkdirSync(folder, { recursive: true });
  const path = join(folder, `${slug}.md`);
  try {
    writeFileSync(path, draft, { flag: "wx" });
  } catch (error) {
    if (error.code === "EEXIST") throw new Error(`A draft already uses ${slug}.`, { cause: error });
    throw error;
  }
  console.log(`Created ${relative(process.cwd(), path)}`);
}

function checkImage(image) {
  if (!imageFile.test(image?.path ?? "")) return ["Choose a local PNG, JPEG, WebP, or AVIF using ./filename."];
  const errors = [];
  if (typeof image.alt !== "string" || !image.alt.trim()) errors.push("Add descriptive alternative text.");
  if (typeof image.sizes !== "string" || !image.sizes.trim()) errors.push("Add the responsive sizes value.");

  const path = join(folder, image.path);
  if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) return [...errors, "The image file could not be found beside the draft."];
  try {
    const { width, height } = imageSize(readFileSync(path));
    if (!width || width !== image.width || !height || height !== image.height) {
      errors.push(`Set the image dimensions to match the file (${width} × ${height}).`);
    }
  } catch {
    errors.push("The local image could not be decoded.");
  }
  return errors;
}

function check(slug) {
  if (!validSlug(slug ?? "")) throw new Error("Supply the draft slug to check.");
  const path = join(folder, `${slug}.md`);
  if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) throw new Error(`No case-study draft uses ${slug}.`);
  const source = readFileSync(path, "utf8");
  const header = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  if (!header) throw new Error("Add YAML front matter between two --- lines.");
  const fields = parse(header[1], { maxAliasCount: 0 }) ?? {};
  const errors = [];
  for (const key of ["title", "summary", "shareTitle", "shareDescription"]) {
    if (typeof fields[key] !== "string" || !fields[key].trim()) errors.push(`Fill in ${key}.`);
  }
  if (fields.projectUrl != null && fields.projectUrl !== "") {
    const url = typeof fields.projectUrl === "string" ? URL.parse(fields.projectUrl) : null;
    if (!url || !["https:", "http:"].includes(url.protocol) || url.username || url.password) {
      errors.push("Use an absolute HTTP or HTTPS project URL without credentials.");
    }
  }
  errors.push(...checkImage(fields.heroImage));
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(`Case-study fields passed for ${slug}.`);
}

try {
  if (args[0] === "--check" && args.length === 2) check(args[1]);
  else if (args.length && !args[0].startsWith("-")) create(args.join(" ").trim());
  else throw new Error('Usage: npm run new-case-study -- "Project title" or npm run new-case-study -- --check <slug>');
} catch (error) {
  console.error(error instanceof Error ? error.message : "Case-study command failed.");
  process.exitCode = 1;
}
