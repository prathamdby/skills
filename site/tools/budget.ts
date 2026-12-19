import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
import type { Manifest } from "vite";

export const limits = { coldJS: 150_000, routeJS: 50_000, css: 20_000 };

export function bundleBytes(dir: string, requested: ReadonlySet<string>) {
  const manifest: Manifest = JSON.parse(readFileSync(join(dir, ".vite/manifest.json"), "utf8"));

  function includeStatic(key: string, files: Set<string>) {
    const chunk = manifest[key];
    if (!chunk) throw new Error(`Missing ${key} in ${dir}/.vite/manifest.json`);
    if (files.has(chunk.file)) return;
    files.add(chunk.file);
    for (const dependency of chunk.imports ?? []) includeStatic(dependency, files);
  }

  const entry = new Set<string>();
  includeStatic("index.html", entry);

  // On this single route, every startup script outside the static shell is route cost.
  // Follow static imports of preloaded chunks, but not unrequested dynamic imports.
  const cold = new Set(entry);
  for (const [key, chunk] of Object.entries(manifest)) {
    if (requested.has(chunk.file)) includeStatic(key, cold);
  }
  for (const file of requested) cold.add(file);

  function bytes(file: string) {
    return brotliCompressSync(readFileSync(join(dir, file)), {
      params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
    }).byteLength;
  }

  let coldJS = 0;
  let routeJS = 0;
  for (const file of cold) {
    const size = bytes(file);
    coldJS += size;
    if (!entry.has(file)) routeJS += size;
  }
  const css = readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".css"))
    .reduce((total, file) => total + bytes(file), 0);
  return { coldJS, routeJS, css };
}
