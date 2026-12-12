import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", heading: "Hi, I’m Symon", title: "Symon Ramos" },
  { path: "/work", heading: "Selected work", title: "Selected work" },
  { path: "/projects/kwento-time", heading: "Kwento Time", title: "Kwento Time" },
  { path: "/experience", heading: "Experience", title: "Experience" },
  { path: "/blog", heading: "Blog", title: "Blog" },
];

test("home leads to the live Kwento Time case-study flow", async ({ page }) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Hi, I’m Symon" })).toBeVisible();
  await expect(page.getByText("I'm a senior software engineer with 7+ years of experience of enjoying building software.", { exact: true })).toBeVisible();
  await expect(page.getByText("Portrait placeholder")).toBeVisible();
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.getByRole("navigation").getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");

  const images = page.getByRole("img", { name: /Conversation Threads/ });
  await expect(images).toHaveCount(2);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  }

  await page.getByRole("link", { name: "Explore this project" }).click();
  await expect(page).toHaveURL(/\/projects\/kwento-time$/);
  await expect(page.getByRole("heading", { level: 1, name: "Kwento Time" })).toBeVisible();
  await expect(page.getByRole("navigation").getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "location");
  await expect(page.getByRole("listitem").filter({ hasText: "Open Sam’s notecard" })).toContainText("Dinner at 7");
  await expect(page.getByRole("link", { name: "Visit Kwento Time" })).toHaveAttribute("href", "https://kwentotime.netlify.app/");
  await page.getByRole("link", { name: "Back to selected work" }).click();
  await expect(page).toHaveURL(/\/work$/);
  expect(browserErrors).toEqual([]);
});

test("experience, unpublished blog, and missing project have honest navigation states", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Résumé" }).click();
  await expect(page).toHaveURL(/\/experience#resume$/);
  await expect(page.getByRole("heading", { name: "Résumé" })).toBeVisible();
  await expect(page.getByText("The public résumé download is coming soon.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dynamic Audit Events" })).toBeVisible();
  await page.getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page.getByText("No posts yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Blog", exact: true })).toHaveAttribute("aria-current", "page");

  const missing = await page.goto("/projects/does-not-exist");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Return home" }).click();
  await expect(page.getByRole("heading", { name: "Hi, I’m Symon" })).toBeVisible();
});

test("reduced motion keeps the portrait still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".portrait-print")).toHaveCSS("animation-name", "portrait-settle");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".portrait-print")).toHaveCSS("animation-name", "none");
});

test("navigation and content still fit at 200% text size", async ({ page }) => {
  for (const entry of pages) {
    await page.goto(entry.path);
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    await expect(page.getByRole("heading", { level: 1, name: entry.heading })).toBeVisible();
    await expect(page.getByRole("navigation").getByRole("link", { name: "Experience" })).toBeVisible();
    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(overflows, `Text resize caused horizontal overflow on ${entry.path}`).toBe(false);
  }
});

test("keyboard navigation works without JavaScript", async ({ browser, baseURL }, testInfo) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: testInfo.project.use.viewport });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await page.getByRole("link", { name: "Explore my work" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1, name: "Selected work" })).toBeVisible();
  } finally {
    await context.close();
  }
});

for (const entry of pages) {
  test(`${entry.path} has metadata, working links, and an accessible layout`, async ({ page, request }) => {
    expect((await page.goto(entry.path))?.ok()).toBe(true);
    await expect(page.getByRole("heading", { level: 1, name: entry.heading })).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(entry.title));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", entry.title);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const layout = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(layout.content).toBeLessThanOrEqual(layout.viewport + 1);

    const base = new URL(page.url());
    const links = await page.getByRole("link").evaluateAll((nodes) => nodes.map((node) => (node as HTMLAnchorElement).href));
    for (const url of new Set(links)) {
      const link = new URL(url);
      if (link.origin !== base.origin) continue;
      const response = await request.get(link.href);
      expect(response.ok(), `Broken internal link from ${entry.path}: ${link.pathname}${link.hash}`).toBe(true);
      if (link.hash) {
        const id = decodeURIComponent(link.hash.slice(1));
        expect(await response.text(), `Missing link target from ${entry.path}: ${link.hash}`).toContain(`id="${id}"`);
      }
    }

    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations).toEqual([]);
  });
}
