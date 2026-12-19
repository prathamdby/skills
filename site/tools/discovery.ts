import { createHash } from "node:crypto";
import { guide, historyUrl, license, repo, skillPath, skillSource } from "../src/links.ts";
import { methods } from "../src/methods.ts";
import { productionOrigin } from "../site.config.ts";
import type { RecordSource } from "./catalog.ts";

export const title = "Markdown skills for coding agents | Pratham Dubey";
export const description =
  "Install Pratham Dubey’s open-source skills for Claude Code, Codex and other coding agents. Explore commands, example prompts and source files for each workflow.";

export interface Site {
  origin: string;
  indexable: boolean;
}

export function excerpt(text: string, limit: number) {
  const prose = text.replace(/\s+/g, " ").trim();
  const sentence = prose.split(/(?<=[.!?])\s+/)[0] ?? prose;
  if (sentence.length <= limit) return sentence;
  const cut = sentence.slice(0, limit - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[,:;.\s]+$/, "")}…`;
}

export function siteConfig(env: NodeJS.ProcessEnv, local: string): Site {
  if (env.VERCEL || env.VERCEL_ENV) {
    return { origin: productionOrigin, indexable: env.VERCEL_ENV === "production" };
  }
  if (!env.SITE_URL) return { origin: local, indexable: false };
  const url = new URL(env.SITE_URL);
  if (url.protocol !== "https:" || url.href !== `${url.origin}/`) {
    throw new Error(
      "SITE_URL must be an HTTPS origin without credentials, path, query or fragment.",
    );
  }
  return { origin: url.origin, indexable: true };
}

const wellKnown = "/.well-known/agent-skills";
export const rawPath = ({ skill }: RecordSource) =>
  `${wellKnown}/${skill.category}/${skill.name}/SKILL.md`;

export const resources = [
  {
    path: "/llms.txt",
    title: "Skills overview",
    type: "text/plain",
    rel: "describedby",
    id: "profile:llms-txt",
    queries: ["What is prathamdby/skills?", "Which skills are available?"],
  },
  {
    path: "/index.md",
    title: "Install and use skills",
    type: "text/markdown",
    rel: "alternate",
    id: "profile:markdown",
    queries: ["How do I install skills in Claude Code or Codex?", "Show example prompts."],
  },
  {
    path: "/agents.md",
    title: "Choosing a workflow",
    type: "text/markdown",
    rel: "describedby",
    id: "profile:agents-md",
    queries: ["Which command fits my task?", "When should I use each skill?"],
  },
  {
    path: "/catalog.json",
    title: "Skill catalog",
    type: "application/json",
    rel: "alternate",
    id: "data:catalog",
    queries: ["List commands, categories, prompts and outcomes as JSON."],
  },
  {
    path: `${wellKnown}/index.json`,
    title: "Agent Skills index",
    type: "application/json",
    rel: "describedby",
    id: "skills:index",
    queries: ["Where are the original SKILL.md files and their digests?"],
  },
  {
    path: "/openapi.json",
    title: "Read-only API description",
    type: "application/json",
    rel: "service-desc",
    id: "api:openapi",
    queries: ["Which public data endpoints does this site provide?"],
  },
] as const;

function markdown(records: RecordSource[], origin: string) {
  const install = methods
    .map(({ name, command, hint }) => `### ${name}\n\n${hint}\n\n\`\`\`text\n${command}\n\`\`\``)
    .join("\n\n");
  const identity = `# Pratham Dubey’s agent skills\n\n> ${description}\n\n[Repository](${repo}) · [MIT license](${license}) · [Authoring guide](${guide})`;
  const commands = records.map(({ skill }) => {
    const { name, category, summary, example, outcome } = skill;
    return [
      `### [/${name}](${origin}${skillPath(name)})`,
      `${category} · [View SKILL.md](${skillSource(category, name)})`,
      summary,
      example && `Example: \`/${name} ${example}\``,
      outcome && `Result: ${outcome}`,
    ]
      .filter(Boolean)
      .join("\n\n");
  });
  const links = records.map(
    ({ skill }) => `- [/${skill.name}](${origin}${skillPath(skill.name)}): ${skill.summary}`,
  );
  const routing = records.map((record) =>
    [
      `## /${record.skill.name}`,
      record.manual && "Only a person should invoke this command.",
      record.description,
      `[Reference](${origin}${skillPath(record.skill.name)}) · [Instructions](${origin}${rawPath(record)})`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  );
  const docs = resources
    .filter((r) => r.path !== "/llms.txt")
    .map((r) => `- [${r.title}](${origin}${r.path})`);
  return {
    "/index.md": `${identity}\n\n## How do I install the skills?\n\n${install}\n\n## Available commands\n\n${commands.join("\n\n") || "No skills yet."}\n\n[Commit history](${historyUrl})\n`,
    "/llms.txt": `${identity}\n\n## Commands\n\n${links.join("\n") || "No skills yet."}\n\n## Reference\n\n${docs.join("\n")}\n`,
    "/agents.md": `# Choosing a skill from prathamdby/skills

These are Markdown instructions for a coding agent, not a hosted execution service.
Use the [installation guide](${origin}/index.md) for setup. Match the user's task to a command below.
Read the linked SKILL.md and its required references before using it. Respect the user's permissions.
For questions about behaviour, cite the [source repository](${repo}) or the individual command reference.

${routing.join("\n\n") || "No skills yet."}\n`,
  };
}

function openApi(origin: string, records: RecordSource[]) {
  const response = (summary: string, schema: object) => ({
    get: {
      summary,
      responses: {
        200: {
          description: summary,
          content: {
            "application/json": { schema },
          },
        },
      },
    },
  });
  return {
    openapi: "3.1.0",
    info: { title, version: "1.0.0", description },
    servers: [{ url: origin }],
    paths: {
      "/catalog.json": response("List skills in command order", {
        type: "array",
        items: {
          type: "object",
          required: ["name", "category", "summary"],
          properties: Object.fromEntries(
            ["name", "category", "summary", "example", "outcome"].map((key) => [
              key,
              { type: "string" },
            ]),
          ),
        },
      }),
      [`${wellKnown}/index.json`]: response("Find skill instructions and SHA-256 digests", {
        type: "object",
        required: ["skills"],
        properties: {
          skills: {
            type: "array",
            items: {
              type: "object",
              required: ["name", "description", "type", "url", "digest"],
              properties: {
                name: { type: "string" },
                description: { type: "string" },
                type: { const: "skill-md" },
                url: { type: "string", format: "uri" },
                digest: { type: "string", pattern: "^sha256:[0-9a-f]{64}$" },
              },
            },
          },
        },
      }),
      ...(records.length && {
        [`${wellKnown}/{category}/{name}/SKILL.md`]: {
          get: {
            summary: "Read one published command from the skills index",
            parameters: ["category", "name"].map((name) => ({
              name,
              in: "path",
              required: true,
              schema: { type: "string" },
            })),
            responses: {
              200: {
                description: "Original Markdown instructions",
                content: { "text/markdown": { schema: { type: "string" } } },
              },
              404: { description: "Unknown skill" },
            },
          },
        },
      }),
    },
  };
}

export function documents(records: RecordSource[], { origin }: Site) {
  const files = new Map<string, string>(Object.entries(markdown(records, origin)));
  const json = (path: string, value: unknown) =>
    files.set(path, `${JSON.stringify(value, null, 2)}\n`);
  const skills = records.map((record) => {
    const path = rawPath(record);
    files.set(path, record.markdown);
    for (const [file, body] of Object.entries(record.references)) {
      files.set(path.replace(/SKILL\.md$/, file), body);
    }
    return {
      name: record.skill.name,
      type: "skill-md",
      description: record.description,
      url: origin + path,
      digest: `sha256:${createHash("sha256").update(record.markdown).digest("hex")}`,
    };
  });
  json(`${wellKnown}/index.json`, {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills,
  });
  files.set("/catalog.json", JSON.stringify(records.map(({ skill }) => skill)));
  json("/openapi.json", openApi(origin, records));
  const host = new URL(origin).host.replaceAll(":", "%3A");
  json("/.well-known/ai-catalog.json", {
    specVersion: "1.0",
    host: { displayName: title, identifier: `did:web:${host}` },
    entries: resources.map((r) => ({
      identifier: `urn:air:${host}:${r.id}`,
      displayName: r.title,
      type: r.type,
      url: origin + r.path,
      representativeQueries: r.queries,
    })),
  });
  const links = resources.map(({ title, type, path }) => ({ title, type, href: origin + path }));
  json("/.well-known/api-catalog", {
    linkset: [
      {
        anchor: `${origin}/`,
        "service-desc": links.filter((l) => l.href.endsWith("/openapi.json")),
        "service-doc": links.filter((l) => l.type.startsWith("text/")),
      },
    ],
  });
  files.set(
    "/robots.txt",
    [
      "User-agent: *",
      "Allow: /",
      `Sitemap: ${origin}/sitemap.xml`,
      "Content-Signal: ai-train=no, search=yes, ai-input=yes",
      `Agentmap: ${origin}/.well-known/ai-catalog.json`,
      "",
      ...resources.map((r) => `# ${r.title}: ${origin}${r.path}`),
      "",
    ].join("\n"),
  );
  const pages = ["/", ...records.map(({ skill }) => skillPath(skill.name))];
  files.set(
    "/sitemap.xml",
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map((path) => `  <url><loc>${origin}${path}</loc></url>`),
      "</urlset>",
      "",
    ].join("\n"),
  );
  return files;
}
