import { renderToStaticMarkup } from "react-dom/server";
import { Fragment } from "react";
import { Directory } from "../src/Directory";
import { Explorer } from "../src/Explorer";
import { Icon, Mark } from "../src/Icon";
import { Installer } from "../src/Installer";
import { ScrollArea } from "../src/ScrollArea";
import { guide, license, profile, repo, skillPath, skillSource } from "../src/links";
import { methods } from "../src/methods";
import type { RecordSource } from "./catalog";
import { rawPath, resources, type Site } from "./discovery";
import { author, routeMeta } from "./seo";

const insights =
  'window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};function loadInsights(){var script=document.createElement("script");script.src="/_vercel/insights/script.js";script.defer=!0;document.head.appendChild(script)}if(document.readyState==="complete")loadInsights();else addEventListener("load",loadInsights,{once:!0});';

function metadata(site: Site, records: RecordSource[], record?: RecordSource) {
  const meta = routeMeta(site, records, record);
  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="author" content={meta.author} />
      <meta name="robots" content={meta.robots} />
      <link rel="canonical" href={meta.url} />
      <link rel="license" href={meta.license} />
      <link rel="author" href={meta.profile} />
      <meta property="og:type" content={meta.type} />
      <meta property="og:site_name" content={meta.siteName} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={meta.url} />
      <meta property="og:image" content={meta.image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:alt" content={meta.imageAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={meta.image} />
      <meta name="twitter:image:alt" content={meta.imageAlt} />
      {resources
        .filter((r) => !record || r.rel !== "alternate")
        .map((r) => (
          <link key={r.path} rel={r.rel} type={r.type} href={r.path} title={r.title} />
        ))}
      {record && <link rel="alternate" href={rawPath(record)} type="text/markdown" />}
      <link rel="api-catalog" href="/.well-known/api-catalog" type="application/linkset+json" />
      <link rel="ai-catalog" href="/.well-known/ai-catalog.json" type="application/json" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: meta.jsonLd }} />
      <script dangerouslySetInnerHTML={{ __html: insights }} />
    </>
  );
}

// These controls work before the client loads, including with scripting disabled.
function Installation() {
  return (
    <section id="install" className="install-box" aria-label="Install skills">
      <div
        className="installer static-install"
        role="radiogroup"
        aria-label="Installation method"
        style={{ gridTemplateColumns: `repeat(${methods.length}, max-content) 1fr` }}
      >
        {methods.map(({ name, command, hint }, index) => (
          <Fragment key={name}>
            <label>
              <input type="radio" name="method" defaultChecked={index === 0} />
              {name}
            </label>
            <div className="snippet">
              <div className="commands">
                <code>{command}</code>
              </div>
            </div>
            <p>{hint}</p>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

function Commands({ records }: { records: RecordSource[] }) {
  return (
    <section id="explore" className="reference-list">
      <h2>Explore skills</h2>
      {records.length ? (
        <ul>
          {records.map(({ skill }) => (
            <li key={skill.name}>
              <a href={skillPath(skill.name)}>
                <Icon name={skill.name} />/{skill.name}
              </a>
              <p>{skill.summary}</p>
            </li>
          ))}
        </ul>
      ) : (
        <a href={guide}>No skills yet. Read the authoring guide.</a>
      )}
    </section>
  );
}

export function home(site: Site, records: RecordSource[]) {
  const skills = records.map(({ skill }) => skill);
  return {
    head: renderToStaticMarkup(metadata(site, records)),
    body: renderToStaticMarkup(
      <ScrollArea>
        <Directory total={records.length} installer={<Installer />}>
          <Explorer skills={skills} />
        </Directory>
      </ScrollArea>,
    ),
  };
}

export function reference(
  site: Site,
  records: RecordSource[],
  record: RecordSource,
  styles: string[],
  fonts: string[] = [],
) {
  const { skill, description, manual, references } = record;
  const { name, category, summary, example, outcome } = skill;
  return (
    "<!doctype html>" +
    renderToStaticMarkup(
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="theme-color" content="#101011" />
          <link rel="icon" href="/mark.svg" />
          {styles.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
          {fonts.map((href) => (
            <link
              key={href}
              rel="preload"
              href={href}
              as="font"
              type="font/woff2"
              crossOrigin="anonymous"
            />
          ))}
          {metadata(site, records, record)}
        </head>
        <body id="top">
          <div className="reference">
            <nav className="atlas-nav" aria-label="Breadcrumb">
              <a href="/" className="brand">
                <Mark /> Skills
              </a>
              <span aria-current="page">/{name}</span>
            </nav>
            <main id="main-content">
              <article>
                <div className="meta">
                  <span>{category}</span>
                  <a href={skillSource(category, name)}>
                    View SKILL.md <Icon name="external" />
                  </a>
                </div>
                <h1>/{name}</h1>
                <p>{summary}</p>
                {description !== summary && (
                  <>
                    <h2>When to use /{name}</h2>
                    <p>{description}</p>
                  </>
                )}
                {manual && <p>Start this skill yourself. It is not invoked automatically.</p>}
                <h2>{example ? "Example prompt" : "Command"}</h2>
                <div className="snippet">
                  <code>
                    /{name}
                    {example && ` ${example}`}
                  </code>
                </div>
                {outcome && (
                  <>
                    <h2>What you get</h2>
                    <p>{outcome}</p>
                  </>
                )}
                <h2>How do I install /{name}?</h2>
                <Installation />
                <h2>Sources</h2>
                <p>
                  Part of <a href={repo}>prathamdby/skills</a> by <a href={profile}>{author}</a> ·{" "}
                  <a href={license}>MIT License</a>
                </p>
                <a href={rawPath(record)}>Read the original Markdown</a>
                {Object.keys(references).map((file) => (
                  <a key={file} href={rawPath(record).replace(/SKILL\.md$/, file)}>
                    {file}
                  </a>
                ))}
              </article>
              <Commands records={records} />
            </main>
            <nav aria-label="Resources">
              <a href="/#explore">Search skills</a>
              <a href="/llms.txt">For agents</a>
              <a href="#top">Back to top</a>
            </nav>
          </div>
        </body>
      </html>,
    )
  );
}
