import { expect, test, type Page } from "@playwright/test";

const viewport = { width: 1360, height: 844 };

async function open(page: Page) {
  await page.goto("/");
  await page.locator(".scroll-track[data-overflow]").waitFor();
  await page.evaluate(() => document.fonts.ready);
}

test.use({
  viewport,
  launchOptions: {
    ignoreDefaultArgs: ["--hide-scrollbars"],
    args: ["--disable-features=OverlayScrollbar"],
  },
});

test.describe("classic scrollbars", () => {
  test("keeps the native gutter if the app fails to load", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.goto("/");
    expect(
      await page.evaluate(() => innerWidth - document.documentElement.clientWidth),
    ).toBeGreaterThan(0);
  });

  test("fills the viewport, keeps native keys and restores the system bar for forced colors", async ({
    page,
  }) => {
    await open(page);
    const track = page.locator(".scroll-track");
    await expect(track).toHaveCSS("opacity", "1");
    await expect(track).toHaveAttribute("aria-hidden", "true");
    await expect(track).toHaveCSS("color", "rgb(233, 238, 246)");
    expect(await track.boundingBox()).toEqual({ x: 1344, y: 0, width: 16, height: 844 });
    const thumb = page.locator(".scroll-thumb");
    await expect(thumb).toHaveCSS("width", "4px");
    await expect(thumb).toHaveCSS("background-color", /\/ 0\.4\)$/);
    await expect.poll(() => thumb.evaluate((el) => el.getBoundingClientRect().top)).toBe(3);
    const gutter = () => page.evaluate(() => innerWidth - document.documentElement.clientWidth);
    expect(await gutter()).toBe(0);
    await page.keyboard.press("End");
    await expect
      .poll(() =>
        page
          .locator(".scroll-thumb")
          .evaluate((el) => Math.round(innerHeight - el.getBoundingClientRect().bottom)),
      )
      .toBe(3);
    await page.emulateMedia({ forcedColors: "active" });
    await expect(track).toBeHidden();
    await expect.poll(gutter).toBeGreaterThan(0);
    await page.emulateMedia({ forcedColors: "none" });
    await expect(track).toBeVisible();
    await expect.poll(gutter).toBe(0);
  });

  test("caps the thumb on a short scroll range and hides it when everything fits", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    await page.setViewportSize({ width: 1360, height: 2200 });
    const thumb = page.locator(".scroll-thumb");
    await expect
      .poll(() => thumb.evaluate((el) => el.getBoundingClientRect().height))
      .toBeCloseTo((2200 - 6) * 0.4, 1);
    await page.setViewportSize({ width: 1360, height: 2600 });
    await expect(page.locator(".scroll-track")).toBeHidden();
  });

  test("the first click pages once and dragging works outside the hit zone", async ({ page }) => {
    await open(page);
    const x = viewport.width - 12;
    // Locator clicks wait for stable layout, missing the native gutter handoff.
    await page.mouse.click(x, 700);
    const target = Math.round(viewport.height * 0.9);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(target);
    const thumb = page.locator(".scroll-thumb");
    const y = await thumb.evaluate((el) => el.getBoundingClientRect().top + 10);
    await page.mouse.move(x, y);
    await expect(thumb).toHaveCSS("width", "8px");
    await expect(thumb).toHaveCSS("background-color", /\/ 0\.5\)$/);
    expect(await page.evaluate(() => scrollY)).toBe(target);
    await page.mouse.down();
    await expect(page.locator(".scroll-track")).toHaveAttribute("data-dragging", "");
    await expect(thumb).toHaveCSS("background-color", /\/ 0\.5\)$/);
    await page.mouse.move(600, 1);
    await page.mouse.up();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(thumb).toHaveCSS("width", "4px");
    await page.mouse.wheel(0, 150);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });
});

test("overlay scrollbars show on hover and scroll, then fade without taking space", async ({
  page,
}) => {
  // The OverlayScrollbar launch flag can still leave a native gutter on Linux.
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setScrollbarsHidden", { hidden: true });
  await open(page);
  const track = page.locator(".scroll-track");
  await expect(track).toHaveAttribute("data-overlay", "");
  expect(await page.evaluate(() => innerWidth - document.documentElement.clientWidth)).toBe(0);
  await expect(track).toHaveCSS("opacity", "0");
  await expect(track).toHaveCSS("transition-duration", "0.2s");
  await page.mouse.move(1350, 250);
  await expect(track).toHaveCSS("opacity", "1");
  await expect(track).toHaveCSS("transition-duration", "0.2s");
  await page.mouse.move(100, 100);
  await expect(track).toHaveCSS("opacity", "0");
  await page.evaluate(() => scrollTo(0, 150));
  await expect(track).toHaveCSS("opacity", "1");
  await expect(page.locator(".scroll-thumb")).toHaveCSS("background-color", /\/ 0\.3\)$/);
  await expect(track).toHaveCSS("opacity", "0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(track).toHaveCSS("transition-duration", "0s");
  await expect(page.locator(".scroll-thumb")).toHaveCSS("transition-duration", "0s");
});

test("the edge stays clear of controls and selectable commands", async ({ page }) => {
  await open(page);
  for (const width of [320, 390, 760, 761, 1024, 1360]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.locator(".entry")).toHaveCount(width <= 760 ? 5 : 9);
    const covered = await page
      .locator("button, a, input, code")
      .evaluateAll((nodes) =>
        nodes
          .filter((node) => node.getBoundingClientRect().right > innerWidth - 16)
          .map((node) => node.outerHTML.slice(0, 80)),
      );
    expect(covered, `${width}px`).toEqual([]);
  }
});

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("leaves the edge free until a swipe reveals the draggable thumb", async ({ page }) => {
    await open(page);
    const track = page.locator(".scroll-track");
    const thumb = page.locator(".scroll-thumb");
    await expect(track).toHaveCSS("opacity", "0");
    await expect(track).toHaveCSS("pointer-events", "none");
    const session = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: y === undefined ? [] : [{ x: 384, y }],
      });
    await touch("touchStart", 600);
    await touch("touchMove", 540);
    await touch("touchMove", 470);
    await expect(track).toHaveCSS("opacity", "1");
    await touch("touchEnd");
    await expect(thumb).toHaveCSS("width", "4px");
    const start = await page.evaluate(() => scrollY);
    expect(start).toBeGreaterThan(0);
    const grip = await thumb.evaluate((el) => el.getBoundingClientRect().top + 20);
    await touch("touchStart", grip);
    await expect(thumb).toHaveCSS("width", "8px");
    await expect(thumb).toHaveCSS("background-color", /\/ 0\.6\)$/);
    await touch("touchMove", grip + 150);
    await touch("touchMove", grip + 200);
    await touch("touchEnd");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 200);
    await expect(track).toHaveCSS("opacity", "0");
    await expect(track).toHaveCSS("pointer-events", "none");
  });
});
