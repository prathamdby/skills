import { chromium, type Browser, type Page, type Request } from "playwright";
import { preview } from "vite";
import { bundleBytes, limits } from "./budget";

const runs = 5;

// Run in Chromium so the measurements exclude Playwright round trips. The frame
// after the DOM matches gives the browser a chance to paint the result.
function instrument(query: string) {
  function measure(name: string, start: number, ready: () => boolean) {
    function check() {
      if (!ready()) return requestAnimationFrame(check);
      requestAnimationFrame(() => performance.measure(name, { start }));
    }
    requestAnimationFrame(check);
  }

  measure("usable", 0, () => {
    const input = document.querySelector<HTMLInputElement>("#skill-query:enabled");
    return (
      !!input &&
      !input.readOnly &&
      input.checkVisibility() &&
      !!document.querySelector("#explore .entry")
    );
  });
  window.addEventListener(
    "click",
    (event) => {
      measure("anchor", event.timeStamp, () => {
        const target = document.getElementById("explore");
        return (
          location.hash === "#explore" &&
          !!target &&
          target.getBoundingClientRect().top < innerHeight
        );
      });
    },
    { capture: true, once: true },
  );
  window.addEventListener(
    "input",
    (event) => {
      if (!(event.target instanceof HTMLInputElement) || event.target.value !== query) return;
      measure("typing", event.timeStamp, () => {
        const rows = document.querySelectorAll("#explore .entry");
        return rows.length === 1 && !!rows[0]?.textContent?.includes(query);
      });
    },
    true,
  );
}

async function duration(page: Page, name: string) {
  const timing = await page.waitForFunction(
    (key) => performance.getEntriesByName(key, "measure")[0]?.duration ?? 0,
    name,
  );
  return timing.jsonValue();
}

async function sample(browser: Browser, url: string, scripts: Set<string>) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(10_000);
  try {
    const query = "deslop";
    await page.addInitScript(instrument, query);
    const trace = (request: Request) => {
      const resource = new URL(request.url());
      if (resource.pathname === "/_vercel/insights/script.js") return;
      // Module preloads can appear as link requests instead of script requests.
      if (request.resourceType() === "script" || /\.m?js$/.test(resource.pathname)) {
        scripts.add(resource.href);
      }
    };
    page.on("request", trace);
    await page.goto(url, { waitUntil: "networkidle" });
    const usable = await duration(page, "usable");
    page.off("request", trace);

    await page.getByRole("link", { name: "Explore skills", exact: true }).click();
    const anchor = await duration(page, "anchor");
    await page.locator("#skill-query").pressSequentially(query);
    const typing = await duration(page, "typing");
    return { usable, anchor, typing };
  } finally {
    await page.close();
  }
}

async function measure(browser: Browser, dir: string) {
  const server = await preview({
    configFile: false,
    build: { outDir: dir },
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
  });
  try {
    const url = server.resolvedUrls?.local[0];
    if (!url) throw new Error(`No preview URL for ${dir}`);
    const scripts = new Set<string>();
    const samples = [];
    for (let i = 0; i < runs; i++) samples.push(await sample(browser, url, scripts));
    if (!scripts.size) throw new Error(`No startup scripts observed in ${dir}`);

    const requested = new Set<string>();
    for (const script of scripts) {
      if (!script.startsWith(url)) throw new Error(`Cannot budget external script ${script}`);
      requested.add(decodeURIComponent(new URL(script).pathname.slice(1)));
    }
    const sizes = bundleBytes(dir, requested);
    console.log(`${dir} Brotli bytes (route JS is included in cold JS)`);
    for (const key of ["coldJS", "routeJS", "css"] as const) {
      const over = sizes[key] > limits[key];
      console.log(`  ${key}: ${sizes[key]} / ${limits[key]}${over ? " OVER BUDGET" : ""}`);
      if (over) process.exitCode = 1;
    }

    console.log(
      `Median of ${runs} runs in Chromium (cold search, warm anchor, last input to paint)`,
    );
    for (const key of ["usable", "anchor", "typing"] as const) {
      const times = samples.map((run) => run[key]).sort((a, b) => a - b);
      console.log(`  ${key}: ${times[Math.floor(runs / 2)]!.toFixed(1)} ms`);
    }
  } finally {
    await server.close();
  }
}

const browser = await chromium.launch();
try {
  await measure(browser, "dist");
  if (process.argv.includes("--compare")) await measure(browser, "dist-dom");
} finally {
  await browser.close();
}
