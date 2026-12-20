import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { readSources } from "../tools/catalog";
import { excerpt, siteConfig } from "../tools/discovery";
import { skillPath, skillSource } from "../src/links";
import { methods } from "../src/methods";

const records = readSources();
const { origin, indexable } = siteConfig(process.env, "http://127.0.0.1:4173");

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });

test("initial HTML exposes installation, every command and consistent search and sharing metadata", async ({
  page,
  request,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("main h1")).toHaveCount(1);
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `${origin}/`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    indexable ? /^index,/ : /^noindex,/,
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${origin}/`);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    `${origin}/og-image.png`,
  );
  const png = await (await request.get("/og-image.png")).body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  const graph = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  )["@graph"];
  const collection = graph.find((node: { "@type": string }) => node["@type"] === "CollectionPage");
  expect(collection.mainEntity.numberOfItems).toBe(records.length);
  const urls = records.map(({ skill }) => skillPath(skill.name));
  expect(
    await page
      .locator("#explore li a")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href"))),
  ).toEqual(urls);
  expect(collection.mainEntity.itemListElement.map((item: { url: string }) => item.url)).toEqual(
    urls.map((path) => origin + path),
  );
  expect(await page.locator("#install code").allTextContents()).toEqual(
    methods.map((method) => method.command),
  );
  for (const method of methods) {
    await page.getByRole("radio", { name: method.name, exact: true }).check();
    await expect(page.locator("#install code:visible")).toHaveText(method.command);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])).toEqual(
    ["/", ...urls].map((path) => origin + path),
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("all standalone references resolve without scripts and link to the exact skill", async ({
  page,
  request,
}) => {
  for (const record of records) {
    const { skill } = record;
    const path = skillPath(skill.name);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(`/${skill.name}`);
    await expect(page).toHaveTitle(
      `/${skill.name} · ${excerpt(record.description, 60)} | Pratham Dubey`,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      excerpt(record.description, 160),
    );
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", origin + path);
    const { "@graph": graph } = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!,
    );
    expect(graph).toContainEqual(
      expect.objectContaining({
        "@type": expect.arrayContaining(["WebPage", "TechArticle"]),
        url: origin + path,
        isBasedOn: skillSource(skill.category, skill.name),
        headline: `/${skill.name}`,
      }),
    );
    await expect(page.getByRole("link", { name: "View SKILL.md" })).toHaveAttribute(
      "href",
      skillSource(skill.category, skill.name),
    );
    await expect(page.locator("article")).toContainText(skill.summary);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  expect((await request.get("/skills/not-a-command/")).status()).toBe(404);
});

test("prerendered pages include the Vercel insights snippet once", async ({ request }) => {
  const snippet =
    'window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};function loadInsights(){var script=document.createElement("script");script.src="/_vercel/insights/script.js";script.defer=!0;document.head.appendChild(script)}if(document.readyState==="complete")loadInsights();else addEventListener("load",loadInsights,{once:!0});';
  for (const path of ["/", ...records.map(({ skill }) => skillPath(skill.name))]) {
    const html = await (await request.get(path)).text();
    expect(html.split(snippet)).toHaveLength(2);
  }
});

test("agents receive Markdown on explicit request and original source bytes from the skill index", async ({
  request,
}) => {
  const markdown = await request.get("/", { headers: { Accept: "text/markdown" } });
  expect(markdown.headers()["content-type"]).toContain("text/markdown");
  expect(markdown.headers().vary).toContain("Accept");
  expect(await markdown.text()).toBe(await (await request.get("/index.md")).text());
  const html = await request.get("/", { headers: { Accept: "*/*" } });
  expect(html.headers()["content-type"]).toContain("text/html");
  expect(html.headers().link).toContain("/llms.txt");
  const api = await request.get("/.well-known/api-catalog");
  expect(api.headers()["content-type"]).toContain("application/linkset+json");
  expect(api.headers()["access-control-allow-origin"]).toBe("*");
  expect(api.headers()["x-robots-tag"]).toBe("noindex");
  const { skills } = await (await request.get("/.well-known/agent-skills/index.json")).json();
  expect(skills).toHaveLength(records.length);
  for (const skill of skills) {
    const response = await request.get(new URL(skill.url).pathname);
    expect(response.status()).toBe(200);
    expect(
      `sha256:${createHash("sha256")
        .update(await response.body())
        .digest("hex")}`,
    ).toBe(skill.digest);
  }
});
