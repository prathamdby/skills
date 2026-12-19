import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readCatalog } from "../tools/catalog";
import { filterSkills, results } from "../src/catalog";

test("new skills use their Markdown description without an editorial entry", () => {
  const root = mkdtempSync(join(tmpdir(), "catalog-"));
  try {
    expect(() => readCatalog(join(root, "missing"))).toThrow("Missing skills directory");
    expect(readCatalog(root)).toEqual([]);
    const dir = join(root, "notes", "outline");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "SKILL.md");
    writeFileSync(
      file,
      "---\r\nname: outline\r\ndescription: >\r\n  Outline this\r\n  project.\r\n---\r\n",
    );
    expect(readCatalog(root)).toEqual([
      { name: "outline", category: "notes", summary: "Outline this project." },
    ]);
    writeFileSync(file, "---\nname: wrong\n---\n");
    expect(() => readCatalog(root)).toThrow("Invalid skill metadata");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("search combines categories with case-insensitive command and summary matches", () => {
  const skills = readCatalog();
  expect(filterSkills(skills, "  /COMMIT  ", "engineering").some((s) => s.name === "commit")).toBe(
    true,
  );
  expect(filterSkills(skills, " /commit ", "personal")).toEqual([]);
  expect(filterSkills(skills, "handoff", "")[0].name).toBe("handoff");
  expect(filterSkills(skills, "personal", "")).toEqual(
    skills.filter((s) => s.category === "personal"),
  );
});

for (const compact of [true, false]) {
  const size = compact ? 5 : 9;
  for (const count of [0, 1, size, size + 1]) {
    test(`${count} results in a ${size}-row list`, () => {
      const skills = Array.from({ length: count }, (_, i) => ({
        name: `task-${i}`,
        category: "tools",
        summary: "Demo",
      }));
      const { visible, current, start } = results(skills, `task-${count - 1}`, compact);
      expect(start).toBe(count > size ? size : 0);
      expect(visible).toEqual(skills.slice(start));
      expect(current).toBe(skills.at(-1));
      expect(results(skills, "deleted", compact).current).toBe(skills[0]);
    });
  }
}
