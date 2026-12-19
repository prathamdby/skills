import { chromium } from "playwright";
import { preview } from "vite";

// Generate offline from the built hero, including the local fonts, mark and SVG.
// Commit the PNG so a normal deployment doesn't need a browser.
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
try {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(10_000);
    await page.goto(server.resolvedUrls!.local[0]);
    await page.locator("#skill-query").waitFor();
    await page.locator("#total").evaluate((el) => {
      el.textContent = "Markdown skills you can use";
    });
    await page.addStyleTag({
      content: `
      body { overflow: hidden; }
      #root > div { width: 100%; border: 0; }
      .links, .repo, .install-box, #explore, #changes, footer, .scroll-track { display: none; }
      .atlas-nav { height: 116px; padding: 0 6%; }
      .brand { font-size: 30px; gap: 10px; }
      .brand svg { width: 44px; height: 44px; }
      main > section:first-child { height: 514px; border: 0; grid-template-columns: 56% 44%; }
      main > section:first-child > div:first-child { padding: 0 0 32px 72px; }
      main h1 { font-size: 58px !important; margin-bottom: 28px !important; }
      main h1 + p { font-size: 24px !important; max-width: 34ch !important; }
      .visual { border: 0; background: radial-gradient(ellipse, var(--atlas-wash), transparent 72%); }
    `,
    });
    await page.locator(".diagram").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "public/og-image.png" });
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
