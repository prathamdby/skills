import { expect, test } from "@playwright/test";
import { globSync } from "node:fs";

const files = globSync("../skills/*/*/SKILL.md");
const count = files.length;
const personal = files.filter((file) => file.split(/[\\/]/).includes("personal")).length;

for (const width of [320, 360, 365, 390, 760, 761, 900, 1100, 1360, 2560]) {
  test(`catalog fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const compact = width <= 760;
    const rows = page.locator("#explore .entry");
    const heading = page.locator("#explore article h2");
    await expect(rows).toHaveCount(Math.min(count, compact ? 5 : 9));
    await expect(rows.first()).toBeVisible();
    if (compact) {
      await expect(heading).toBeHidden();
    } else {
      await expect(heading).toBeVisible();
      const selected = page.locator('.entry[aria-pressed="true"]');
      await expect(selected).toHaveAttribute("aria-label", `View ${await heading.innerText()}`);
    }
    await expect(page.locator("#changes")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const overflow = await page
      .locator("html, #install, #explore, #changes")
      .evaluateAll((nodes) =>
        nodes.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.id || el.tagName),
      );
    expect(overflow).toEqual([]);
  });
}

test("each install method displays and copies its exact command", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const commands = {
    Skills: "npx skills@latest add prathamdby/skills",
    "Claude Code":
      "/plugin marketplace add prathamdby/skills\n/plugin install skills@pratham-skills",
    Codex: "codex plugin marketplace add prathamdby/skills\ncodex plugin add skills@pratham-skills",
  };
  const tabs = page.locator(".tabs button");
  await expect(tabs).toHaveCount(3);
  for (const [method, command] of Object.entries(commands)) {
    const tab = tabs.filter({ hasText: method });
    if (method !== "Skills") await tab.click();
    await expect(tab).toHaveAttribute("aria-pressed", "true");
    const snippet = page.locator('#install code:not([aria-hidden="true"])');
    await expect(snippet).toBeVisible();
    await expect(snippet).toHaveText(command);
    await page.getByRole("button", { name: /copy install command/i }).click();
    await expect
      .poll(() =>
        page.evaluate(async () => (await navigator.clipboard.readText()).replaceAll("\r\n", "\n")),
      )
      .toBe(command);
  }
});

test("paging, category changes and clearing an empty search reset the list", async ({ page }) => {
  await page.goto("/");
  const range = page.locator("#explore .range");
  const rows = page.locator("#explore .entry");
  const previous = page.getByRole("button", { name: /previous page/i });
  const next = page.getByRole("button", { name: /next page/i });
  const filters = page.locator(".filters button");
  const query = page.locator("#skill-query");
  await expect(range).toHaveText(`1–9 of ${count}`);
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(range).toHaveText(`10–${Math.min(count, 18)} of ${count}`);
  await expect(rows).toHaveCount(Math.min(count - 9, 9));
  if (count <= 18) await expect(next).toBeDisabled();
  await previous.click();
  await expect(range).toHaveText(`1–9 of ${count}`);
  await next.click();
  await filters.filter({ hasText: "Personal" }).click();
  await expect(rows).toHaveCount(Math.min(personal, 9));
  if (personal <= 9) await expect(range).toBeHidden();
  await query.fill("no such command here");
  await expect(rows).toHaveCount(0);
  await page.getByRole("button", { name: /clear search and filters/i }).click();
  await expect(query).toHaveValue("");
  await expect(query).toBeFocused();
  await expect(filters.filter({ hasText: "All" })).toHaveAttribute("aria-pressed", "true");
  await expect(range).toHaveText(`1–9 of ${count}`);
});

test("focus moves to the other pager button at each end", async ({ page }) => {
  await page.goto("/");
  const next = page.getByRole("button", { name: /next page/i });
  const previous = page.getByRole("button", { name: /previous page/i });
  const pages = Math.ceil(count / 9);
  for (let i = 1; i < pages; i++) await next.click();
  await expect(next).toBeDisabled();
  await expect(previous).toBeFocused();
  for (let i = 1; i < pages; i++) await previous.press("Enter");
  await expect(previous).toBeDisabled();
  await expect(next).toBeFocused();
});

test("slash selects the current query and Escape clears it", async ({ page }) => {
  await page.goto("/");
  const query = page.locator("#skill-query");
  await query.fill("box");
  await query.press("Tab");
  await page.keyboard.press("/");
  await expect(query).toBeFocused();
  await page.keyboard.type("/DESLOP");
  await expect(query).toHaveValue("/DESLOP");
  await expect(page.locator("#explore .entry")).toHaveCount(1);
  await expect(page.locator("#explore article h2")).toHaveText("/deslop");
  await query.press("Escape");
  await expect(query).toHaveValue("");
  await expect(page.locator("#explore .entry")).toHaveCount(9);
});

test("resizing keeps the selected skill on the correct page", async ({ page }) => {
  await page.goto("/");
  const sixth = page.locator("#explore .entry").nth(5);
  await sixth.click();
  await expect(sixth).toHaveAttribute("aria-pressed", "true");
  const heading = page.locator("#explore article h2");
  const selected = await heading.innerText();
  await page.setViewportSize({ width: 760, height: 900 });
  await expect(page.locator(".range")).toHaveText(`6–10 of ${count}`);
  await expect(page.locator('.entry[aria-pressed="true"]')).toContainText(selected);
  await page.setViewportSize({ width: 761, height: 900 });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveText(selected);
  await expect(sixth).toHaveAttribute("aria-pressed", "true");
});

test.describe("compact catalog", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("touch and Enter open details, Return and Escape restore row focus", async ({ page }) => {
    await page.goto("/");
    const rows = page.locator("#explore .entry");
    const query = page.locator("#skill-query");
    const back = page.getByRole("button", { name: /return to skills/i });
    const heading = page.locator("#explore article h2");
    const second = rows.nth(1);
    const tapped = await second.innerText();
    await second.tap();
    await expect(heading).toBeVisible();
    expect(tapped).toContain(await heading.innerText());
    await expect(back).toBeFocused();
    await back.tap();
    await expect(second).toBeFocused();

    await query.fill("personal");
    await expect(rows).toHaveCount(Math.min(personal, 5));
    const first = await rows.first().innerText();
    await query.dispatchEvent("keydown", { key: "Enter", isComposing: true });
    await expect(query).toBeFocused();
    await expect(heading).toBeHidden();
    await query.press("Enter");
    await expect(heading).toBeVisible();
    expect(first).toContain(await heading.innerText());
    await page.keyboard.press("Escape");
    await expect(rows.first()).toBeFocused();
    await expect(query).toHaveValue("personal");
  });
});

test("reduced motion disables row transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const row = page.locator("#explore .entry").first();
  await row.hover();
  await expect(row).toHaveCSS("transition-duration", "0s");
  await expect(row.locator("svg").last()).toHaveCSS("transition-duration", "0s");
});

test("direct links survive refresh and the selected skill points to its Markdown", async ({
  page,
}) => {
  await page.goto("/#explore");
  await expect(page.locator("#skill-query")).toBeInViewport();
  await page.locator("#skill-query").fill("/commit");
  await page.getByRole("button", { name: "View /commit", exact: true }).click();
  const source =
    "https://github.com/prathamdby/skills/blob/main/skills/engineering/commit/SKILL.md";
  await expect(page.getByRole("link", { name: "View SKILL.md" })).toHaveAttribute("href", source);
  const title = page.getByRole("link", { name: "/commit", exact: true });
  await expect(title).toHaveAttribute("href", source);
  await expect(title).toHaveAttribute("target", "_blank");
  await expect(title).not.toHaveAttribute("title");
  await page.locator(".links").getByText("What’s new").click();
  await page.reload();
  await expect(page.locator("#changes")).toBeInViewport();
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.locator("h1")).toBeInViewport();
});

test("section links scroll smoothly, except with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator("#skill-query").waitFor();
  const root = page.locator("html");
  await expect(root).toHaveCSS("scroll-behavior", "smooth");
  const target = page.locator("#explore");
  const destination = await target.evaluate(
    (el) => Math.round(el.getBoundingClientRect().top) - 24,
  );
  await page.getByRole("link", { name: "Explore skills", exact: true }).click();
  await page.waitForFunction((end) => scrollY > 0 && scrollY < end, destination);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(destination, -1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).toHaveCSS("scroll-behavior", "auto");
  await page.getByRole("link", { name: "Back to top", exact: true }).click();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("copy failure selects the prompt and does not announce success", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await page.goto("/");
  const prompt = page.locator("article code");
  await page.getByRole("button", { name: "Copy prompt" }).click();
  await expect(page.locator("article .feedback")).toHaveText("Select and copy");
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(await prompt.textContent());
});

test("a late clipboard result cannot confirm a different installation method", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: () =>
          new Promise<void>((resolve) => {
            window.addEventListener("finish-copy", () => resolve(), { once: true });
          }),
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Copy install command" }).click();
  await page.getByRole("button", { name: "Install with Codex" }).click();
  await page.evaluate(() => window.dispatchEvent(new Event("finish-copy")));
  await expect(page.locator("#install .feedback")).toBeEmpty();
});

test("a failed catalog request offers a retry that restores the explorer", async ({ page }) => {
  await page.route("**/catalog.json", (route) => route.fulfill({ status: 500 }));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Couldn’t load skills" })).toBeVisible();
  const retry = page.getByRole("button", { name: "Try again" });
  await expect(retry).toBeVisible();
  await page.unroute("**/catalog.json");
  await retry.click();
  await expect(page.locator("#skill-query")).toBeVisible();
  await expect(page.locator("#explore .entry")).toHaveCount(Math.min(count, 9));
});

test("an empty repository links to the authoring guide", async ({ page }) => {
  await page.route("**/catalog.json", (route) => route.fulfill({ json: [] }));
  await page.goto("/");
  await expect(page.getByText("No skills yet")).toBeVisible();
  await expect(page.getByRole("link", { name: "Read the authoring guide" })).toHaveAttribute(
    "href",
    /authoring\/README.md$/,
  );
  await expect(page.locator(".entry")).toHaveCount(0);
});

test("a new skill without an example uses its command and has no outcome", async ({ page }) => {
  const name = "x".repeat(64);
  await page.route("**/catalog.json", (route) =>
    route.fulfill({ json: [{ name, category: "notes", summary: "A new skill." }] }),
  );
  await page.goto("/");
  await expect(page.locator("article code")).toHaveText(`/${name}`);
  await expect(page.locator("article h3")).toHaveText("Command");
  await expect(page.locator(".pager")).toHaveCount(0);
  expect(await page.locator(".reading").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});
