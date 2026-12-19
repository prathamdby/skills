import { renderToStaticMarkup } from "react-dom/server";
import { Fragment } from "react";
import { Directory } from "../src/Directory";
import { Icon, Mark } from "../src/Icon";
import { guide, license, profile, repo, skillPath, skillSource } from "../src/links";
import { methods } from "../src/methods";
import type { RecordSource } from "./catalog";
import { description, rawPath, resources, title, type Site } from "./discovery";

const author = "Pratham Dubey";
const imageAlt =
  "Agent skills for everyday engineering. A cobalt SKILL.md sheet above a circuit board.";

function metadata(site: Site, records: RecordSource[], record?: RecordSource) {
  const { origin, indexable } = site;
  const home = `${origin}/`;
  const skill = record?.skill;
  const url = skill ? origin + skillPath(skill.name) : home;
  const heading = skill
    ? `/${skill.name} · ${skill.summary.length <= 60 ? skill.summary : "Markdown agent skill"} | Pratham Dubey`
    : title;
  const summary = skill ? [skill.summary, skill.outcome].filter(Boolean).join(" ") : description;
  const image = `${origin}/og-image.png`;
  const person = { "@type": "Person", "@id": `${home}#author`, name: author, url: profile };
  const website = {
    "@type": "WebSite",
    "@id": `${home}#website`,
    name: title,
    url: home,
    publisher: { "@id": person["@id"] },
    inLanguage: "en",
  };
  const page = {
    "@type": skill ? ["WebPage", "TechArticle"] : "CollectionPage",
    "@id": `${url}#page`,
    url,
    name: heading,
    description: summary,
    image,
    inLanguage: "en",
    license,
    isPartOf: { "@id": website["@id"] },
    author: { "@id": person["@id"] },
    ...(skill
      ? {
          headline: `/${skill.name}`,
          articleSection: skill.category,
          isBasedOn: skillSource(skill.category, skill.name),
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Skills", item: home },
              { "@type": "ListItem", position: 2, name: `/${skill.name}`, item: url },
            ],
          },
        }
      : {
          about: {
            "@type": "SoftwareSourceCode",
            name: "prathamdby/skills",
            codeRepository: repo,
            license,
          },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: records.length,
            itemListElement: records.map(({ skill }, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: `/${skill.name}`,
              url: origin + skillPath(skill.name),
            })),
          },
        }),
  };
  const graph = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [person, website, page],
  }).replaceAll("<", "\\u003c");
  return (
    <>
      <title>{heading}</title>
      <meta name="description" content={summary} />
      <meta name="author" content={author} />
      <meta
        name="robots"
        content={
          indexable
            ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
            : "noindex, follow"
        }
      />
      <link rel="canonical" href={url} />
      <link rel="license" href={license} />
      <link rel="author" href={profile} />
      <meta property="og:type" content={skill ? "article" : "website"} />
      <meta property="og:site_name" content="Pratham Dubey’s skills" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={heading} />
      <meta property="og:description" content={summary} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:alt" content={imageAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={heading} />
      <meta name="twitter:description" content={summary} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />
      {resources
        .filter((r) => !record || r.rel !== "alternate")
        .map((r) => (
          <link key={r.path} rel={r.rel} type={r.type} href={r.path} title={r.title} />
        ))}
      {record && <link rel="alternate" href={rawPath(record)} type="text/markdown" />}
      <link rel="api-catalog" href="/.well-known/api-catalog" type="application/linkset+json" />
      <link rel="ai-catalog" href="/.well-known/ai-catalog.json" type="application/json" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph }} />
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
  return {
    head: renderToStaticMarkup(metadata(site, records)),
    body: renderToStaticMarkup(
      <Directory total={records.length} installer={<Installation />}>
        <Commands records={records} />
      </Directory>,
    ),
  };
}

export function reference(
  site: Site,
  records: RecordSource[],
  record: RecordSource,
  styles: string[],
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
