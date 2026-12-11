import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const dev = "http://127.0.0.1:4312";

test("published posts reach Home, the index, the article, and the sitemap", async ({ page, request }) => {
  await page.goto("/");
  const preview = page.getByRole("region", { name: "From the blog" });
  await expect(preview.getByRole("link", { name: "Published test fixture" })).toBeVisible();
  await expect(preview.getByRole("link", { name: "Earlier test fixture" })).toHaveCount(0);
  await page.getByRole("navigation").getByRole("link", { name: "Blog" }).click();
  const index = page.getByRole("list", { name: "Published posts" });
  await expect(index.getByRole("link")).toHaveText(["Published test fixture", "Earlier test fixture"]);
  await index.getByRole("link", { name: "Published test fixture" }).click();
  await expect(page).toHaveURL(/\/blog\/sample-post$/);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", "A synthetic post for checking the blog workflow.");
  await expect(page.getByRole("article").getByText("Symon Ramos")).toBeVisible();
  const diagram = page.getByRole("img", { name: "Two blue bars in a test diagram" });
  await diagram.scrollIntoViewIfNeeded();
  await expect.poll(() => diagram.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText("Synthetic diagram")).toBeVisible();
  await page.getByRole("link", { name: "jump to this section" }).click();
  await expect(page).toHaveURL(/#section-what-to-check$/);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const entries = await sitemap.text();
  expect(entries).toContain("/blog/sample-post");
  expect(entries).toContain("/blog/earlier-post");
  expect(entries).not.toContain("draft-only");
});

test("draft posts, draft media, and the sample résumé are absent from production routes", async ({ page, request }) => {
  await page.goto("/blog");
  await expect(page.getByText("Private draft fixture")).toHaveCount(0);
  for (const path of ["/blog/draft-only", "/blog/preview/draft-only", "/blog/media/draft/draft-diagram.png", "/resume.pdf"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("the local draft preview uses the article layout and its local image", async ({ page }) => {
  const response = await page.goto(`${dev}/blog/preview/draft-only`);
  expect(response?.status()).toBe(200);
  const article = page.getByRole("article");
  await expect(article.getByRole("heading", { level: 1, name: "Private draft fixture" })).toBeVisible();
  await expect(article.getByText("Local draft preview")).toBeVisible();
  const image = article.getByRole("img", { name: "Two blue bars in a draft diagram" });
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
});

test("a visitor can download the synthetic résumé from the local Experience page", async ({ page, request }) => {
  await page.goto(dev);
  await page.getByRole("link", { name: "Résumé", exact: true }).click();
  await expect(page).toHaveURL(/\/experience#resume$/);
  await expect(page.getByRole("heading", { name: "Dynamic Audit Events" })).toBeVisible();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download sample résumé (PDF)" }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("resume-download-sample.pdf");
  expect((await readFile(await download.path())).subarray(0, 5).toString()).toBe("%PDF-");
  const response = await request.get(`${dev}/resume.pdf`);
  expect(response.headers()["content-type"]).toBe("application/pdf");
  expect(response.headers()["cache-control"]).toBe("no-store");
});
