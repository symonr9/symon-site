import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));

function workspace(t) {
  const parent = tmpdir();
  const directory = mkdtempSync(join(parent, "symon-blog-test-"));
  t.after(() => {
    assert.match(relative(parent, directory), /^symon-blog-test-[^/\\]+$/);
    rmSync(directory, { recursive: true, force: true });
  });
  return directory;
}

function command(directory, ...args) {
  return spawnSync(process.execPath, [join(root, "tooling/blog.mjs"), ...args], {
    cwd: root,
    env: { ...process.env, PORTFOLIO_BLOG_DIR: directory },
    encoding: "utf8",
    timeout: 10_000,
  });
}

test("the blog command creates a blank draft and checks it before publication", (t) => {
  const directory = workspace(t);
  const created = command(directory, "new", "A Café Notebook");
  assert.equal(created.status, 0, created.stderr);
  assert.match(created.stdout, /\/blog\/preview\/a-cafe-notebook/);
  const file = join(directory, "drafts", "a-cafe-notebook.md");
  const template = readFileSync(file, "utf8");
  assert.equal(template, '---\ntitle: "A Café Notebook"\nsummary: ""\ndate: ""\n---\n\n');
  const duplicate = command(directory, "new", "A Café Notebook");
  assert.equal(duplicate.status, 1);
  assert.match(duplicate.stderr, /draft already uses/);
  assert.equal(readFileSync(file, "utf8"), template);
  assert.match(command(directory, "check").stdout, /Checked 0 published blog post/);
  assert.match(command(directory, "check", "a-cafe-notebook").stderr, /Add a summary, date, and article body/);

  writeFileSync(file, '---\ntitle: "A Café Notebook"\nsummary: "Synthetic content."\ndate: "2026-12-09"\n---\n\nA test paragraph.\n');
  assert.equal(command(directory, "check", "a-cafe-notebook").status, 0);
  mkdirSync(join(directory, "posts"));
  renameSync(file, join(directory, "posts", "a-cafe-notebook.md"));
  assert.match(command(directory, "check").stdout, /Checked 1 published blog post/);
  assert.match(command(directory, "new", "A Café Notebook").stderr, /published post already uses/);
});

test("content checks reject malformed dates, unsafe markup, broken links, and missing image text", (t) => {
  const directory = workspace(t);
  const draftDirectory = join(directory, "drafts");
  mkdirSync(draftDirectory);
  const file = join(draftDirectory, "verify-me.md");
  const body = '<span>raw HTML</span>\n\n[Bad link](/blog/missing)\n\n[Bad anchor](/work#missing)\n\n[Unsupported URL](javascript:alert(1))\n\n![](./missing.png)';
  function writeDraft(date) {
    writeFileSync(file, `---\ntitle: "Verify me"\nsummary: "Synthetic content."\ndate: "${date}"\n---\n\n${body}\n`);
  }
  writeDraft("2026-02-30");
  assert.match(command(directory, "check", "verify-me").stderr, /real calendar date/);
  writeDraft("2026-12-09");
  const invalid = command(directory, "check", "verify-me");
  assert.equal(invalid.status, 1);
  for (const message of [/raw HTML/, /blog\/missing/, /work#missing/, /javascript:/, /alternative text/, /valid local image/]) {
    assert.match(invalid.stderr, message);
  }
});
