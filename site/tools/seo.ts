import { license, profile, repo, skillPath, skillSource } from "../src/links.ts";
import type { RecordSource } from "./catalog.ts";
import { description, excerpt, title, type Site } from "./discovery.ts";

export const author = "Pratham Dubey";
export const siteName = "Pratham Dubey’s skills";
export const imageAlt =
  "Agent skills for everyday engineering. A cobalt SKILL.md sheet above a circuit board.";

export function routeMeta(site: Site, records: RecordSource[], record?: RecordSource) {
  const { origin, indexable } = site;
  const home = `${origin}/`;
  const skill = record?.skill;
  const url = skill ? origin + skillPath(skill.name) : home;
  const heading = record
    ? `/${record.skill.name} · ${excerpt(record.description, 60)} | ${author}`
    : title;
  const summary = record ? excerpt(record.description, 160) : description;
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
  const graph = {
    "@context": "https://schema.org",
    "@graph": [person, website, page],
  };
  return {
    title: heading,
    description: summary,
    url,
    image,
    imageAlt,
    author,
    siteName,
    license,
    profile,
    robots: indexable
      ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
      : "noindex, follow",
    type: skill ? "article" : "website",
    jsonLd: JSON.stringify(graph).replaceAll("<", "\\u003c"),
  };
}
