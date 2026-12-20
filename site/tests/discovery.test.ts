import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { readSources } from "../tools/catalog";
import { documents, rawPath, resources, siteConfig } from "../tools/discovery";
import { productionOrigin } from "../site.config";
import changes from "../src/changes.json";
import { methods } from "../src/methods";
import { repo, skillPath } from "../src/links";
import hosting from "../vercel.json";

const origin = "https://skills.example.org";
const local = "http://localhost:4173";
const site = { origin, indexable: true };

test("the three newest changes pair local dates with commit or pull request links", () => {
  expect(changes).toHaveLength(3);
  const display = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
  let previous = Infinity;
  for (const { date, iso, message, url } of changes) {
    expect(message.trim().length).toBeGreaterThan(0);
    expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/);
    const timestamp = Date.parse(iso);
    expect(timestamp).toBeLessThan(previous);
    previous = timestamp;
    // Keep the calendar day in the author's offset, even across UTC midnight.
    expect(date).toBe(display.format(new Date(iso.slice(0, 10))));
    expect(url.startsWith(`${repo}/`)).toBe(true);
    expect(url.slice(repo.length)).toMatch(/^\/(commit\/[0-9a-f]{40}|pull\/[1-9]\d*)$/);
  }
});

test("CI, Vercel and package.json pin the same Bun version and Vercel builds the site into dist", () => {
  const file = new URL("../../.github/workflows/site.yml", import.meta.url);
  const workflow = readFileSync(file, "utf8");
  const bunPackage = /^\s*npm install\b[^#\r\n]* (bun@\d\S*)/m;
  const pin = workflow.match(bunPackage)?.[1];
  expect(pin).toBeDefined();
  const runtimePin = /\[\[ "\$\(bun --revision\)" == ([^+\s]+)\+\* \]\]/;
  const runtime = workflow.match(runtimePin)?.[1];
  expect(runtime).toBeDefined();
  const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  expect(manifest.packageManager).toBe(`bun@${runtime}`);
  expect(runtimePin.exec('[[ "$(bun --revision)" == 1.4.5-canary.1+* ]]')?.[1]).toBe(
    "1.4.5-canary.1",
  );
  const [install, ci] = hosting.installCommand.split(" && ");
  expect(install.match(bunPackage)?.[1]).toBe(pin);
  const prefix = install.match(/--prefix (\S+)/)?.[1];
  expect(prefix).toBeDefined();
  expect(ci).toBe(`${prefix}/bin/bun ci`);
  expect(hosting.buildCommand).toBe(`${prefix}/bin/bun run build`);
  expect(hosting.outputDirectory).toBe("dist");
});

test("Vercel builds use the pinned production origin and previews stay non-indexable", () => {
  expect(productionOrigin).toBe("https://skills-prathamdby.vercel.app");
  expect(siteConfig({}, local)).toEqual({ origin: local, indexable: false });
  expect(siteConfig({ SITE_URL: origin + "/" }, local)).toEqual(site);
  expect(siteConfig({ VERCEL: "1", VERCEL_ENV: "production" }, local)).toEqual({
    origin: productionOrigin,
    indexable: true,
  });
  expect(
    siteConfig(
      {
        VERCEL: "1",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "skills-nine-gold.vercel.app",
        SITE_URL: "https://stale.example.org",
      },
      local,
    ),
  ).toEqual({ origin: productionOrigin, indexable: true });
  expect(
    siteConfig({ VERCEL: "1", VERCEL_ENV: "preview", VERCEL_URL: "random.example.org" }, local),
  ).toEqual({ origin: productionOrigin, indexable: false });
  for (const url of [
    "http://example.org",
    origin + "/path",
    origin + "?test",
    "https://user@example.org",
  ]) {
    expect(() => siteConfig({ SITE_URL: url }, local)).toThrow("SITE_URL");
  }
});

test("all discovery representations come from the same records and methods", () => {
  const records = readSources();
  const files = documents(records, site);
  for (const resource of resources) expect(files.has(resource.path)).toBe(true);
  const catalog = JSON.parse(files.get("/catalog.json")!);
  expect(catalog).toEqual(records.map((record) => record.skill));
  const index = JSON.parse(files.get("/.well-known/agent-skills/index.json")!);
  expect(index.skills).toHaveLength(records.length);
  for (const [i, record] of records.entries()) {
    const { skill, markdown, references } = record;
    const path = rawPath(record);
    expect(index.skills[i]).toMatchObject({
      name: skill.name,
      url: origin + path,
      description: record.description,
      digest: `sha256:${createHash("sha256").update(markdown).digest("hex")}`,
    });
    expect(files.get(path)).toBe(markdown);
    for (const [file, source] of Object.entries(references)) {
      expect(files.get(new URL(file, origin + path).pathname)).toBe(source);
    }
    for (const file of ["/index.md", "/agents.md", "/llms.txt", "/sitemap.xml"]) {
      expect(files.get(file)).toContain(origin + skillPath(skill.name));
    }
    expect(files.get("/agents.md")).toContain(record.description);
    if (skill.example) expect(files.get("/index.md")).toContain(`/${skill.name} ${skill.example}`);
  }
  for (const method of methods) expect(files.get("/index.md")).toContain(method.command);
  expect(files.get("/robots.txt")).toContain(`Sitemap: ${origin}/sitemap.xml`);
  expect(files.get("/sitemap.xml")).not.toContain("index.md");
  expect(
    JSON.parse(files.get("/.well-known/ai-catalog.json")!).entries.map(
      (entry: { url: string }) => entry.url,
    ),
  ).toEqual(resources.map((r) => origin + r.path));
  expect(
    JSON.parse(files.get("/.well-known/api-catalog")!).linkset[0]["service-desc"][0].href,
  ).toBe(origin + "/openapi.json");
});

test("an empty snapshot publishes no stale skill or example", () => {
  const files = documents([], site);
  expect(files.get("/catalog.json")).toBe("[]");
  expect(files.get("/index.md")).toContain("No skills yet.");
  expect(files.get("/sitemap.xml")?.match(/<loc>/g)).toHaveLength(1);
  expect(JSON.parse(files.get("/.well-known/agent-skills/index.json")!).skills).toEqual([]);
});
