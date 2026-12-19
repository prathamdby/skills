import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import type { Skill } from "../src/catalog.ts";
import copy from "../src/copy.json" with { type: "json" };

const skills = fileURLToPath(new URL("../../skills/", import.meta.url));

export interface RecordSource {
  skill: Skill;
  description: string;
  manual: boolean;
  markdown: string;
  references: Record<string, string>;
}

export function readSources(root = skills): RecordSource[] {
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Missing skills directory: ${root}. Include repository files outside site/.`);
  }
  const names = new Set<string>();
  const records = globSync("*/*/SKILL.md", { cwd: root }).map((file) => {
    const [category, name] = file.split(/[\\/]/);
    const markdown = readFileSync(join(root, file), "utf8");
    const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown);
    const metadata = header && parse(header[1]);
    if (
      !metadata ||
      metadata.name !== name ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category) ||
      typeof metadata.description !== "string" ||
      !metadata.description.trim()
    ) {
      throw new Error(`Invalid skill metadata in ${file}`);
    }
    if (names.has(name)) throw new Error(`Duplicate command /${name}`);
    names.add(name);
    const details = Object.hasOwn(copy, name)
      ? copy[name as keyof typeof copy]
      : { summary: metadata.description.trim() };
    const cwd = join(root, category, name);
    const references = Object.fromEntries(
      globSync("references/*.md", { cwd })
        .sort()
        .map((path) => [path.replaceAll("\\", "/"), readFileSync(join(cwd, path), "utf8")]),
    );
    return {
      skill: { name, category, ...details },
      description: metadata.description.trim(),
      manual: metadata["disable-model-invocation"] === true,
      markdown,
      references,
    };
  });
  return records.sort((a, b) => a.skill.name.localeCompare(b.skill.name, "en"));
}

export function readCatalog(root = skills): Skill[] {
  return readSources(root).map(({ skill }) => skill);
}
