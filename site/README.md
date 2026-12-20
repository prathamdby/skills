# Skills site

Run commands from `site/` with Node 24 and Bun `1.4.5-canary.1`. The npm package `bun@1.4.4-canary.20261118.1` contains that runtime. Check `bun --revision` for `1.4.5-canary.1+4ce14ba8b`. Later packages labeled `1.4.5-canary` contain newer runtimes.

```sh
bun ci
bun dev
```

The site reads `../skills/*/*/SKILL.md` and their `references/*.md` files at build time and on development requests. A new skill needs no site edits. `src/copy.json` supplies optional short descriptions, examples and outcomes. `src/changes.json` contains the three newest skill changes with their PR or commit links.

The [desktop](https://doop.design/c/NqV5XIHprj?frame=F519jD0YPz) and [mobile](https://doop.design/c/NqV5XIHprj?frame=JJHCmyIp13) frames share one page. `src/styles/tokens.css` holds the [Night Edition tokens](https://doop.design/c/NqV5XIHprj?page=page-mxue1aqj). StyleX extracts the responsive layout. The component styles handle selectors, motion and the decorative SVG layers. Fontsource supplies local DM Sans and IBM Plex Mono WOFF2 files.

## Checks

```sh
bun lint
bun fmt --check
bun check
bun test
bun run playwright install chromium
bun run compare
bun run e2e
```

`compare` builds both renderers and measures five cold browser contexts per build. The route cost excludes the shared shell. The cold total includes both. The check fails above 150 kB of cold JavaScript, 50 kB of route JavaScript or 20 kB of CSS after Brotli compression.

Run `bun run doctor --base origin/main` for new React findings. Set `RENDERER=dom` before `bun run e2e` to check the fallback. Run `bun run preview`, then `bun run react-doctor scan http://localhost:4173 --trace-out interaction.json.gz` in a separate terminal to profile one interaction.

## Search and agent discovery

`tools/publish.ts` takes one catalog snapshot for the entire build. `tools/pages.tsx` renders HTML for `/` and `/skills/<name>/` with canonical URLs, social metadata and JSON-LD. `tools/seo.ts` derives each skill route's title and description from its `SKILL.md` frontmatter and reads the canonical origin from [site.config.ts](site.config.ts). The home HTML prerenders the same explorer, installer and scrollbar markup the client mounts, with fallbacks for no-script and failed-script loads. Its title opens the source on GitHub.

`tools/discovery.ts` generates the following files from that same snapshot:

- `/sitemap.xml` lists the HTML pages. `/robots.txt` advertises the sitemap and requests search and AI retrieval without training. These signals do not enforce crawler behaviour.
- `/llms.txt` lists commands, `/index.md` explains installation and examples, and `/agents.md` explains when to use each skill. `/catalog.json` feeds the explorer.
- `/.well-known/agent-skills/index.json` links to original Markdown with SHA-256 digests. The adjacent skill directories preserve relative links to references and sibling skills.
- `/.well-known/ai-catalog.json`, `/.well-known/api-catalog` and `/openapi.json` describe the public, read-only resources.

After changing the hero or branding, run `bun run build` and `bun tools/share.ts` with Playwright Chromium installed. Review `public/og-image.png` at 1200 × 630 and rebuild before release.

## Release

Set the Vercel Root Directory to `site/` and select Node.js 24.x. Enable "Include source files outside of the Root Directory" so the build can read `../skills/`. Leave command and output overrides unset. [vercel.json](vercel.json) installs the same Bun version as CI under `/tmp/skills-bun`, runs `bun ci` and `bun run build` in `site/`, and publishes `dist/`.

Vercel deployments read the canonical origin from [site.config.ts](site.config.ts). Vercel production builds use it for canonical, Open Graph, JSON-LD and sitemap URLs, while Vercel previews use it with `noindex` on HTML pages. Unconfigured local builds also use `noindex`. For other hosts, set `SITE_URL` in the production build environment to an HTTPS origin without a path and run `bun run build`.

Preserve `.well-known/` and the headers and rewrite in `vercel.json` on other hosts. An explicit `Accept: text/markdown` on `/` selects `/index.md`. Keep `Vary: Accept` and serve HTML for ordinary browser requests. Do not rewrite unknown paths to the homepage. After deployment, check the live canonical, robots tag, sitemap and Markdown response before submitting `/sitemap.xml` to search engines.

Serve `dist/` at the origin root for Redact. Use `dist-dom/` if Redact fails a required flow, does not improve cold entry or regresses interaction latency. Revalidate `catalog.json` and `index.html` on each visit. Cache hashed assets immutably.

Set `VITE_VITALS_ENDPOINT` and `VITE_RELEASE` at build time to report attributed Web Vitals for a 10% sample. No endpoint means no reporting. Track p75 by release and route. Targets are LCP at most 2.5 s, INP at most 200 ms, CLS at most 0.1 and cached navigation at most 200 ms.
