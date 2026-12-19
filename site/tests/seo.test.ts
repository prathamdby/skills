import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { productionOrigin } from "../site.config";
import { skillPath, skillSource } from "../src/links";
import { readSources } from "../tools/catalog";
import { documents, excerpt, siteConfig } from "../tools/discovery";
import { routeMeta } from "../tools/seo";

const origin = productionOrigin;
const local = "http://localhost:4173";
const site = { origin, indexable: true };

function locs(sitemap: string) {
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

test("sitemap and robots list every skill from the snapshot under the canonical origin", () => {
  const records = readSources();
  const files = documents(records, siteConfig({ VERCEL: "1", VERCEL_ENV: "production" }, local));
  const urls = locs(files.get("/sitemap.xml")!);
  expect(urls).toHaveLength(records.length + 1);
  expect(urls).toEqual([
    `${origin}/`,
    ...records.map(({ skill }) => origin + skillPath(skill.name)),
  ]);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls.some((url) => url.includes("skills-nine-gold"))).toBe(false);
  expect(files.get("/robots.txt")).toContain(`Sitemap: ${origin}/sitemap.xml`);
});

test("sitemap tracks added and removed skill files", () => {
  const root = mkdtempSync(join(tmpdir(), "sitemap-"));
  try {
    const dir = join(root, "notes", "outline");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "SKILL.md"),
      "---\nname: outline\ndescription: Outline this project.\n---\n",
    );
    let records = readSources(root);
    expect(locs(documents(records, site).get("/sitemap.xml")!)).toEqual([
      `${origin}/`,
      `${origin}/skills/outline/`,
    ]);
    rmSync(dir, { recursive: true, force: true });
    records = readSources(root);
    expect(locs(documents(records, site).get("/sitemap.xml")!)).toEqual([`${origin}/`]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("every route gets unique frontmatter metadata, canonical, social tags, and JSON-LD", () => {
  const records = readSources();
  const routes = [
    routeMeta(site, records),
    ...records.map((record) => routeMeta(site, records, record)),
  ];
  expect(routes).toHaveLength(records.length + 1);
  expect(new Set(routes.map((route) => route.title)).size).toBe(routes.length);
  expect(new Set(routes.map((route) => route.description)).size).toBe(routes.length);

  const home = routes[0];
  expect(home.title).toBe("Markdown skills for coding agents | Pratham Dubey");
  expect(home.url).toBe(`${origin}/`);
  expect(home.image).toBe(`${origin}/og-image.png`);
  expect(home.robots).toMatch(/^index, follow/);
  const homeGraph = JSON.parse(home.jsonLd)["@graph"];
  expect(homeGraph).toContainEqual(
    expect.objectContaining({ "@type": "WebSite", url: `${origin}/`, name: home.title }),
  );
  const collection = homeGraph.find(
    (node: { "@type": string }) => node["@type"] === "CollectionPage",
  );
  expect(collection.mainEntity.numberOfItems).toBe(records.length);
  expect(collection.mainEntity.itemListElement.map((item: { url: string }) => item.url)).toEqual(
    records.map(({ skill }) => origin + skillPath(skill.name)),
  );

  for (const [i, record] of records.entries()) {
    const meta = routes[i + 1];
    const path = skillPath(record.skill.name);
    expect(meta.url).toBe(origin + path);
    expect(meta.title).toContain(`/${record.skill.name} · `);
    expect(meta.title.endsWith("| Pratham Dubey")).toBe(true);
    expect(meta.description).toBe(excerpt(record.description, 160));
    expect(meta.type).toBe("article");
    expect(meta.image).toBe(`${origin}/og-image.png`);
    expect(meta.robots).toMatch(/^index, follow/);
    const graph = JSON.parse(meta.jsonLd)["@graph"];
    expect(graph).toContainEqual(expect.objectContaining({ "@type": "WebSite" }));
    expect(graph).toContainEqual(
      expect.objectContaining({
        "@type": expect.arrayContaining(["WebPage", "TechArticle"]),
        url: origin + path,
        headline: `/${record.skill.name}`,
        description: meta.description,
        isBasedOn: skillSource(record.skill.category, record.skill.name),
      }),
    );
  }
});

test("new skills derive titles and descriptions from SKILL.md frontmatter automatically", () => {
  const root = mkdtempSync(join(tmpdir(), "meta-"));
  try {
    const dir = join(root, "notes", "outline");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "SKILL.md"),
      "---\nname: outline\ndescription: >\n  Outline a project from the source tree and keep open questions visible.\n  Use whenever the user asks for a fresh outline. Do not use for reviews.\n---\n",
    );
    const records = readSources(root);
    const meta = routeMeta(site, records, records[0]);
    expect(meta.title).toBe(`/outline · ${excerpt(records[0].description, 60)} | Pratham Dubey`);
    expect(meta.description).toBe(
      "Outline a project from the source tree and keep open questions visible.",
    );
    expect(meta.description).toBe(excerpt(records[0].description, 160));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("excerpt cuts titles and descriptions at word boundaries", () => {
  expect(excerpt("Alpha beta gamma delta.", 12)).toBe("Alpha beta…");
  expect(excerpt("abcdefghijklmnop", 8)).toBe("abcdefg…");
  expect(excerpt("alpha, beta, gamma", 17)).toBe("alpha, beta…");
  expect(excerpt("Alpha beta gamma.", 18)).toBe("Alpha beta gamma.");
  expect(excerpt("First sentence. Second sentence here.", 160)).toBe("First sentence.");
});

test("Vercel previews use the production canonical URL with noindex", () => {
  const records = readSources();
  const preview = routeMeta(
    siteConfig({ VERCEL: "1", VERCEL_ENV: "preview" }, local),
    records,
    records[0],
  );
  expect(preview.url).toBe(`${origin}${skillPath(records[0].skill.name)}`);
  expect(preview.robots).toBe("noindex, follow");
});
