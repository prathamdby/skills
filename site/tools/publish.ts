import stylex from "@stylexjs/unplugin/vite";
import { runnerImport, type Plugin, type Connect } from "vite";
import { skillPath } from "../src/links.ts";
import hosting from "../vercel.json" with { type: "json" };
import { readSources } from "./catalog.ts";
import { documents, siteConfig } from "./discovery.ts";

// Render the same TSX and extracted StyleX classes without a browser or a production server.
async function renderer() {
  const { module } = await runnerImport<typeof import("./pages")>("./tools/pages.tsx", {
    plugins: [stylex({ runtimeInjection: false })],
  });
  return module;
}

function contentType(path: string) {
  if (path.endsWith(".md")) return "text/markdown";
  if (path.endsWith(".json")) return "application/json";
  if (path.endsWith(".xml")) return "application/xml";
  if (path.endsWith("/api-catalog")) return "application/linkset+json";
  return "text/plain";
}

// Mirror the production negotiation on both Vite servers. Generic requests
// (including browser Accept lists and */*) always receive the HTML page.
const negotiate: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url?.split("?")[0];
  for (const rule of hosting.headers) {
    const matches = rule.source.endsWith(":path*")
      ? path?.startsWith(rule.source.slice(0, -":path*".length))
      : path === rule.source;
    if (matches) {
      for (const { key, value } of rule.headers) res.setHeader(key, value);
    }
  }
  if (path === "/" && req.headers.accept === "text/markdown") req.url = "/index.md";
  next();
};

export function publish(): Plugin {
  let site: ReturnType<typeof siteConfig>;
  let snapshot: ReturnType<typeof readSources> | undefined;
  let pages: ReturnType<typeof renderer>;
  return {
    name: "skills-publication",
    configResolved(config) {
      const build = config.command === "build";
      site = siteConfig(process.env, build ? "http://127.0.0.1:4173" : "http://localhost:5173");
      if (build && !site.indexable)
        config.logger.warn(
          "Non-indexable build. Use a Vercel production build or set SITE_URL for a public release.",
        );
    },
    buildStart() {
      if (this.environment.mode === "build") snapshot = readSources();
      pages = renderer();
    },
    transformIndexHtml: {
      order: "post",
      async handler(html) {
        if (!html.includes("<!-- discovery -->") || !html.includes("<!-- directory -->")) {
          throw new Error("Missing publication placeholders in index.html");
        }
        const { head, body } = (await pages).home(site, snapshot ?? readSources());
        return html
          .replace("<!-- discovery -->", () => head)
          .replace("<!-- directory -->", () => body);
      },
    },
    generateBundle: {
      order: "post",
      async handler(_, bundle) {
        if (!snapshot) throw new Error("Missing catalog snapshot");
        const entry = Object.values(bundle).find((file) => file.type === "chunk" && file.isEntry);
        const styles =
          entry?.type === "chunk"
            ? [...(entry.viteMetadata?.importedCss ?? [])].map((path) => `/${path}`)
            : [];
        if (!styles.length) throw new Error("Missing site CSS for skill pages");
        const fonts = Object.values(bundle)
          .map((file) =>
            file.type === "asset" && file.fileName.endsWith(".woff2") ? `/${file.fileName}` : null,
          )
          .filter((value): value is string => value !== null)
          .sort();
        const assets = documents(snapshot, site);
        const { reference } = await pages;
        for (const record of snapshot) {
          assets.set(
            `${skillPath(record.skill.name)}index.html`,
            reference(site, snapshot, record, styles, fonts),
          );
        }
        for (const [path, source] of assets) {
          this.emitFile({ type: "asset", fileName: path.slice(1), source });
        }
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use(negotiate);
    },
    configureServer(server) {
      server.middlewares.use(negotiate);
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0];
        if (!path || !/^(?:\/skills\/|\/\.well-known\/|\/[^/]+\.(?:json|xml|txt|md)$)/.test(path))
          return next();
        const records = readSources();
        const record = records.find(({ skill }) => skillPath(skill.name) === path);
        const body =
          path === "/catalog.json"
            ? JSON.stringify(records.map(({ skill }) => skill))
            : record
              ? (await pages).reference(site, records, record, ["/src/styles/index.css?direct"])
              : documents(records, site).get(path);
        if (body === undefined) return next();
        res.setHeader("Content-Type", `${record ? "text/html" : contentType(path)}; charset=utf-8`);
        res.end(body);
      });
    },
  };
}
