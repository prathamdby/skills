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
