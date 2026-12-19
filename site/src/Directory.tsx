import * as stylex from "@stylexjs/stylex";
import { useState, type ReactNode } from "react";
import changes from "./changes.json";
import { Diagram } from "./Diagram";
import { Icon, Mark } from "./Icon";
import { repo, guide, historyUrl, external, license, profile } from "./links";

const tablet = "@media (max-width: 1100px)";
const mobile = "@media (max-width: 760px)";
const rule = "var(--atlas-rule)";
const layout = stylex.create({
  page: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100dvh",
    width: { default: "min(88%, var(--atlas-max-page))", [tablet]: "94%", [mobile]: "100%" },
    margin: "auto",
    borderInlineColor: rule,
    borderInlineStyle: "solid",
    borderInlineWidth: { default: 1, [mobile]: 0 },
  },
  content: { display: "flex", flexDirection: "column", flex: "auto" },
  hero: {
    display: "grid",
    gridTemplateColumns: { default: "58% 42%", [mobile]: "1fr" },
    borderBottomColor: rule,
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
  },
  intro: {
    alignSelf: "center",
    paddingTop: { default: "clamp(46px,4.8vw,72px)", [mobile]: "42px" },
    paddingBottom: { default: "clamp(42px,4.4vw,68px)", [mobile]: "var(--atlas-space-xxl)" },
    paddingInlineStart: { default: "8%", [tablet]: "6.5%", [mobile]: "5%" },
    paddingInlineEnd: { default: "4%", [mobile]: "5%" },
  },
  headline: {
    fontSize: {
      default: "clamp(39px,4.45vw,var(--atlas-text-display))",
      [tablet]: "4.8vw",
      [mobile]: "clamp(29px,8.95vw,56px)",
    },
    marginBottom: { default: 18, [mobile]: 15 },
    letterSpacing: "var(--atlas-track-headline)",
  },
  lead: {
    fontSize: { default: "clamp(17px,1.37vw,19px)", [mobile]: "var(--atlas-text-lead)" },
    maxWidth: { default: "40ch", [mobile]: "47ch" },
    lineHeight: 1.46,
    letterSpacing: "-.012em",
  },
  visual: {
    display: { default: "grid", [mobile]: "none" },
    alignItems: "center",
    borderLeftColor: rule,
    borderLeftStyle: "solid",
    borderLeftWidth: 1,
    overflow: "hidden",
  },
  changes: {
    flex: "auto",
    alignContent: "center",
    display: "grid",
    borderBottomColor: rule,
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
    gridTemplateColumns: { default: "39% 61%", [tablet]: "36% 64%", [mobile]: "100%" },
    gap: { default: 0, [mobile]: 22 },
    paddingBlock: { default: "clamp(var(--atlas-space-section),5vw,76px)", [mobile]: 42 },
    paddingInline: { default: "4.6%", [tablet]: "4%", [mobile]: "6%" },
  },
});

function Navigation() {
  return (
    <nav className="atlas-nav" aria-label="Main">
      <a className="brand" href="#top" aria-label="Go to the top of Skills">
        <Mark />
        <b>prathamdby</b>
        <span>/ skills</span>
      </a>
      <div className="links">
        <a href="#explore">Explore skills</a>
        <a href="#changes">What’s new</a>
      </div>
      <a className="repo" href={repo} aria-label="View on GitHub" {...external}>
        <Icon name="github" size={19} />
        GitHub
        <Icon name="external" size={16} />
      </a>
    </nav>
  );
}

function Artwork() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      className={`${stylex.props(layout.visual).className} visual${expanded ? " expanded" : ""}`}
      aria-hidden="true"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setExpanded(true);
      }}
      onPointerDown={() => setExpanded(true)}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") setExpanded(false);
      }}
      onPointerCancel={() => setExpanded(false)}
      onPointerLeave={() => setExpanded(false)}
    >
      <Diagram />
    </div>
  );
}

function Changes() {
  return (
    <section id="changes" className={`${stylex.props(layout.changes).className} block`}>
      <div>
        <h2>What’s new</h2>
        <a className="subtle" href={historyUrl} {...external}>
          View history <Icon name="external" />
        </a>
      </div>
      <div>
        {changes.map(({ date, iso, url, message }) => (
          <a className="log" key={url} href={url} {...external}>
            <time dateTime={iso}>{date}</time>
            <span>{message}</span>
            <Icon name="external" />
          </a>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="foot-grid">
        <div className="foot-intro">
          <a className="foot-brand" href="#top" aria-label="Go to the top of Skills">
            <Mark />
            Skills
          </a>
          <p>Open-source Markdown skills for coding agents.</p>
          <a className="foot-profile" href={profile} {...external}>
            <Icon name="github" size={19} />
            @prathamdby
          </a>
        </div>
        <nav aria-label="Explore skills">
          <h2>Explore</h2>
          <a href="#install">Installation</a>
          <a href="#explore">Browse skills</a>
          <a href="#changes">What’s new</a>
        </nav>
        <nav aria-label="Repository">
          <h2>Repository</h2>
          <a href={repo} {...external}>
            GitHub <Icon name="external" />
          </a>
          <a href={guide} {...external}>
            Authoring guide <Icon name="external" />
          </a>
          <a href={historyUrl} {...external}>
            Commit history <Icon name="external" />
          </a>
        </nav>
      </div>
      <div className="foot-meta">
        <span>© 2026 Pratham Dubey</span>
        <a href="/llms.txt">For agents</a>
        <a href={license} {...external}>
          MIT License
        </a>
        <a href="#top">
          Back to top <Icon name="up" size={16} />
        </a>
      </div>
      <div className="foot-word" aria-hidden="true">
        Skills
      </div>
    </footer>
  );
}

export function Directory({
  total,
  installer,
  children,
}: {
  total: number;
  installer: ReactNode;
  children: ReactNode;
}) {
  const count = total === 1 ? "One Markdown skill" : `${total || ""} Markdown skills`.trim();
  return (
    <div {...stylex.props(layout.page)}>
      <Navigation />
      <main id="main-content" {...stylex.props(layout.content)}>
        <section {...stylex.props(layout.hero)}>
          <div {...stylex.props(layout.intro)}>
            <h1 {...stylex.props(layout.headline)}>
              Agent skills for
              <br />
              everyday engineering.
            </h1>
            <p {...stylex.props(layout.lead)}>
              <span id="total">{`${count} you can use`}</span> to plan changes, review code and ship
              pull requests.
            </p>
            {installer}
          </div>
          <Artwork />
        </section>
        {children}
        <Changes />
      </main>
      <Footer />
    </div>
  );
}
