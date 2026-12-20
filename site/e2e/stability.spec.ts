import { expect, test, type Page } from "@playwright/test";

test.use({
  launchOptions: {
    ignoreDefaultArgs: ["--hide-scrollbars"],
    args: ["--disable-features=OverlayScrollbar"],
  },
});

function snapshot(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const round = (value: number) => Math.round(value * 10) / 10;
    const rect = (el: Element | null) => {
      if (!el) return null;
      const box = el.getBoundingClientRect();
      return [round(box.x), round(box.y), round(box.width), round(box.height)];
    };
    const visible = (el: Element) =>
      el.getClientRects().length > 0 &&
      getComputedStyle(el).display !== "none" &&
      getComputedStyle(el).visibility !== "hidden";
    const track = document.querySelector(".scroll-track");
    const thumb = document.querySelector(".scroll-thumb");
    const trackStyle = track && getComputedStyle(track);
    const thumbStyle = thumb && getComputedStyle(thumb);
    const range = document.querySelector<HTMLElement>(".range");
    const rangeAfter = range ? getComputedStyle(range, "::after").content : null;
    return {
      gutter: innerWidth - root.clientWidth,
      scrollHeight: root.scrollHeight,
      scrollWidth: root.scrollWidth,
      scrollArea: root.hasAttribute("data-scroll-area"),
      track: trackStyle
        ? {
            display: trackStyle.display,
            opacity: trackStyle.opacity,
            visibility: trackStyle.visibility,
            rect: rect(track),
          }
        : null,
      thumb: thumbStyle
        ? {
            width: thumbStyle.width,
            background: thumbStyle.backgroundColor,
            rect: rect(thumb),
          }
        : null,
      rects: {
        heading: rect(document.querySelector("h1")),
        install: rect(document.querySelector("#install")),
        installer: rect(document.querySelector(".installer")),
        tabs: rect(document.querySelector(".installer .tabs")),
        explore: rect(document.querySelector("#explore")),
        window: rect(document.querySelector("#explore .window")),
        workspace: rect(document.querySelector(".workspace")),
        aside: rect(document.querySelector(".workspace aside")),
        items: rect(document.querySelector(".workspace .items")),
        article: rect(document.querySelector("#explore article")),
        pager: rect(document.querySelector(".pager")),
        range: rect(range),
        changes: rect(document.querySelector("#changes")),
        footer: rect(document.querySelector("footer")),
      },
      entries: [...document.querySelectorAll("#explore .entry")].filter(visible).map((el) => ({
        label: el.getAttribute("aria-label"),
        rect: rect(el),
        style: {
          color: getComputedStyle(el).color,
          background: getComputedStyle(el).backgroundColor,
          weight: getComputedStyle(el).fontWeight,
        },
      })),
      rangeText: rangeAfter && rangeAfter !== "none" ? rangeAfter : range?.innerText.trim(),
      tabs: [...document.querySelectorAll(".installer .tabs button")].map((el) => ({
        text: el.textContent,
        pressed: el.getAttribute("aria-pressed"),
        rect: rect(el),
      })),
      visibleCode: [...document.querySelectorAll("#install code")]
        .filter(visible)
        .map((el) => el.textContent),
      fonts: [...document.fonts].map((font) => `${font.family}:${font.weight}:${font.status}`),
    };
  });
}

for (const device of [
  { name: "desktop", viewport: { width: 1360, height: 844 }, isMobile: false, hasTouch: false },
  { name: "compact", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  test.describe(`first paint stability on ${device.name}`, () => {
    test.use({
      viewport: device.viewport,
      isMobile: device.isMobile,
      hasTouch: device.hasTouch,
    });

    test("keeps the prerendered explorer and scrollbar layout identical after hydration", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await page.route(/\/assets\/index-.*\.js$/, async (route) => {
        await gate;
        await route.continue();
      });
      await page.goto("/", { waitUntil: "commit" });
      let before;
      try {
        await page
          .locator(".scroll-track[data-boot]")
          .waitFor({ state: "attached", timeout: 15_000 });
        await page.evaluate(() => document.fonts.ready);
        before = await snapshot(page);
      } finally {
        release();
      }
      expect(before.scrollArea).toBe(true);
      expect(before.gutter).toBe(0);
      expect(before.track).not.toBeNull();
      expect(before.track?.visibility).toBe("visible");
      expect(before.entries.length).toBeGreaterThan(0);
      await page.locator(".scroll-track[data-overflow]").waitFor({ timeout: 15_000 });
      await page.waitForTimeout(100);
      const after = await snapshot(page);
      expect(after).toEqual(before);
    });
  });
}

test.describe("initial document and performance budget", () => {
  test.use({ viewport: { width: 1360, height: 844 } });

  test("shows working skill links and installation choices when the app script fails", async ({
    page,
  }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-load-failed", "");
    await expect(page.locator("#explore .window")).toBeHidden();
    const fallback = page.locator(".explorer-fallback");
    await expect(fallback).toBeVisible();
    await expect(fallback.locator("li a").first()).toHaveAttribute("href", /^\/skills\//);
    await expect(page.locator(".installer-fallback")).toBeVisible();
    await expect(page.locator("#install .tabs")).toBeHidden();
    await expect(page.locator("#how")).toBeHidden();
    const command = page.locator("#install code:visible");
    await expect(command).toHaveText("npx skills@latest add prathamdby/skills");
    await expect(command).not.toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".fallback-hint:visible")).toHaveText(
      "Run in your terminal to pick skills.",
    );
    await page.getByRole("radio", { name: "Claude Code", exact: true }).check();
    await expect(command).toHaveText(
      "/plugin marketplace add prathamdby/skills\n/plugin install skills@pratham-skills",
    );
    await expect(page.locator(".fallback-hint:visible")).toHaveText(
      "Run each line in Claude Code.",
    );
    expect(
      await page.evaluate(() => innerWidth - document.documentElement.clientWidth),
    ).toBeGreaterThan(0);
  });

  test("shows the fallback when the entry module throws during evaluation", async ({ page }) => {
    await page.route(/\/assets\/index-.*\.js$/, (route) =>
      route.fulfill({ contentType: "text/javascript", body: 'throw new Error("entry failed");' }),
    );
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-load-failed", "");
    await expect(page.locator(".explorer-fallback")).toBeVisible();
    await expect(page.locator("#explore .window")).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.hasAttribute("data-scroll-area")),
    ).toBe(false);
    const gutter = await page.evaluate(() => {
      document.body.style.minHeight = "2000px";
      return innerWidth - document.documentElement.clientWidth;
    });
    expect(gutter).toBeGreaterThan(0);
  });

  test("restores the native scrollbar when the catalog request fails", async ({ page }) => {
    await page.route("**/catalog.json", (route) => route.fulfill({ status: 500 }));
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Couldn’t load skills" })).toBeVisible();
    await expect(page.locator(".scroll-track")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.hasAttribute("data-scroll-area")),
    ).toBe(false);
    const gutter = await page.evaluate(() => {
      document.body.style.minHeight = "2000px";
      return innerWidth - document.documentElement.clientWidth;
    });
    expect(gutter).toBeGreaterThan(0);
  });

  test("hides a compact-only pager on wide screens and shows it at compact width", async ({
    page,
  }) => {
    const skills = Array.from({ length: 7 }, (_, index) => ({
      name: `skill-${index}`,
      category: index < 5 ? "engineering" : "personal",
      summary: `Skill ${index} summary.`,
      example: `run ${index}`,
    }));
    await page.route("**/catalog.json", (route) => route.fulfill({ json: skills }));
    await page.setViewportSize({ width: 761, height: 844 });
    await page.goto("/");
    await expect(page.locator(".pager")).toBeHidden();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".pager")).toBeVisible();
    await expect(page.locator(".range")).toHaveText("1–5 of 7");
    await expect(page.locator(".range .range-text")).toBeHidden();
    expect(
      await page
        .locator("#explore .range")
        .evaluate((el) => getComputedStyle(el, "::after").content),
    ).toBe('"1–5 of 7"');
    await expect(page.locator("#explore .entry")).toHaveCount(5);
  });

  test("keeps critical font and scrollbar styles in the initial document", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const stylesheet = /<link rel="stylesheet"[^>]*href="([^"]+)"/.exec(html)?.[1];
    expect(stylesheet).toBeTruthy();
    const css = await (await request.get(stylesheet!)).text();
    expect(css).toContain("html[data-scroll-area]");
    expect(css).toContain(".scroll-track");
    expect(css).toContain("@font-face");
    expect([...html.matchAll(/rel="preload"[^>]*as="font"/g)]).toHaveLength(3);
    expect(html).toContain('class="scroll-track"');
    expect(html).toContain('id="skill-query"');
    const reference = await (await request.get("/skills/commit/")).text();
    const fonts = [
      ...reference.matchAll(
        /<link rel="preload" href="([^"]+)" as="font" type="font\/woff2" crossorigin="anonymous"\/>/g,
      ),
    ].map((match) => match[1]);
    expect(fonts).toHaveLength(3);
    for (const href of fonts) {
      const response = await request.get(href);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("font");
    }
  });

  test("keeps cold-load layout shift near zero", async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 300,
      downloadThroughput: (400 * 1024) / 8,
      uploadThroughput: (400 * 1024) / 8,
    });
    await page.addInitScript(() => {
      const target = window as unknown as { layoutShifts: number[] };
      target.layoutShifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          hadRecentInput?: boolean;
          value: number;
        })[]) {
          if (!entry.hadRecentInput) target.layoutShifts.push(entry.value);
        }
      }).observe({ type: "layout-shift", buffered: true } as PerformanceObserverInit);
    });
    await page.goto("/", { waitUntil: "load" });
    await page.locator(".scroll-track[data-overflow]").waitFor({ timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const cls = await page.evaluate(() =>
      (window as unknown as { layoutShifts: number[] }).layoutShifts.reduce(
        (sum, value) => sum + value,
        0,
      ),
    );
    expect(cls).toBeLessThan(0.0005);
  });
});

test.describe("no-script fallback", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });

  test("switches commands, hints, and accessible text with the installation radios", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator(".explorer-fallback li a").first()).toBeVisible();
    await expect(page.locator("#explore .window")).toBeHidden();
    await expect(page.locator(".installer-fallback")).toBeVisible();
    const code = page.locator("#install code:visible");
    await expect(code).toHaveText("npx skills@latest add prathamdby/skills");
    await expect(code).not.toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".fallback-hint:visible")).toHaveText(
      "Run in your terminal to pick skills.",
    );
    await page.getByRole("radio", { name: "Codex", exact: true }).check();
    await expect(code).toHaveText(
      "codex plugin marketplace add prathamdby/skills\ncodex plugin add skills@pratham-skills",
    );
    await expect(code).not.toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".fallback-hint:visible")).toHaveText(
      "Run both lines in your terminal.",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });

  test("keeps the static install command visible on reference pages", async ({ page }) => {
    await page.goto("/skills/commit/");
    await expect(page.locator("#install code:visible")).toHaveText(
      "npx skills@latest add prathamdby/skills",
    );
    await page.getByRole("radio", { name: "Codex", exact: true }).check();
    await expect(page.locator("#install code:visible")).toHaveText(
      "codex plugin marketplace add prathamdby/skills\ncodex plugin add skills@pratham-skills",
    );
  });
});
