import { useEffect, useRef, useState } from "react";
import { filterSkills, results, type Skill } from "./catalog";
import { Icon } from "./Icon";
import { CopyAction } from "./Installer";
import { external, guide, skillSource } from "./links";
import { Pixels } from "./Pixels";

const compactLayout = matchMedia("(max-width: 760px)");
const title = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function Background() {
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !field.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.08) return;
        observer.disconnect();
        if (!reduced.matches) entry.target.classList.add("energized");
      },
      { threshold: 0.08 },
    );
    observer.observe(field.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="pixelmap" aria-hidden="true" ref={field}>
      <Pixels />
    </div>
  );
}

function Details({ skill }: { skill: Skill }) {
  const { name, category, summary, example, outcome } = skill;
  const source = skillSource(category, name);
  return (
    <article>
      <div className="meta">
        <span>{title(category)}</span>
        <a href={source} {...external}>
          View SKILL.md <Icon name="external" size={16} />
        </a>
      </div>
      <h2>
        <Icon name={name} size={30} />
        <a href={source} {...external}>
          /{name}
        </a>
      </h2>
      <p className={summary.length > 180 ? "long" : undefined}>{summary}</p>
      <h3>{example ? "Example prompt" : "Command"}</h3>
      <div className="snippet">
        <code>
          <span>/{name}</span>
          {example ? ` ${example}` : ""}
        </code>
        <CopyAction />
      </div>
      {outcome && (
        <>
          <h3>What you get</h3>
          <p>{outcome}</p>
        </>
      )}
    </article>
  );
}

function Empty({ hasSkills, reset }: { hasSkills: boolean; reset: () => void }) {
  return (
    <div className="empty">
      <strong>{hasSkills ? "No matching skills" : "No skills yet"}</strong>
      <p>
        {hasSkills
          ? "Search by skill name, category or keyword."
          : "This is where you’ll find commands for your coding agent."}
      </p>
      {hasSkills ? (
        <button onClick={reset}>Clear search and filters</button>
      ) : (
        <a href={guide} {...external}>
          Read the authoring guide
        </a>
      )}
    </div>
  );
}

function focus(target: HTMLElement | null) {
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "nearest" });
}

export function Explorer({ skills }: { skills: Skill[] }) {
  const [compact, setCompact] = useState(compactLayout.matches);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(
    !compact && skills.slice(0, 9).some((skill) => skill.name === "peer-review")
      ? "peer-review"
      : "",
  );
  const field = useRef<HTMLInputElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const active = useRef<HTMLButtonElement>(null);
  const categories = ["", ...new Set(skills.map((skill) => skill.category).sort())];
  const matches = filterSkills(skills, query, category);
  const { current, visible, start, size } = results(matches, selected, compact);
  const end = start + visible.length;

  function search(text: string, filter = category) {
    setQuery(text);
    setCategory(filter);
    setSelected("");
  }
  function clear(filter = category) {
    search("", filter);
    field.current?.focus();
  }
  function select(skill: Skill) {
    setSelected(skill.name);
    if (compact) {
      setOpen(true);
      requestAnimationFrame(() => focus(back.current));
    }
  }
  function close() {
    setOpen(false);
    requestAnimationFrame(() => focus(active.current));
  }
  function turn(direction: number, button: HTMLButtonElement) {
    const other = direction > 0 ? button.previousElementSibling : button.nextElementSibling;
    setSelected(matches[start + direction * size].name);
    requestAnimationFrame(() => {
      if (button.disabled && other instanceof HTMLButtonElement)
        other.focus({ preventScroll: true });
    });
  }

  useEffect(() => {
    function resize() {
      setCompact(compactLayout.matches);
      setOpen(false);
    }
    compactLayout.addEventListener("change", resize);
    return () => compactLayout.removeEventListener("change", resize);
  }, []);

  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
      if (event.key === "Escape" && open) {
        event.preventDefault();
        close();
      } else if (event.key === "/" && event.target !== field.current) {
        event.preventDefault();
        setOpen(false);
        requestAnimationFrame(() => {
          focus(field.current);
          field.current?.select();
        });
      }
    }
    document.addEventListener("keydown", keyboard);
    return () => document.removeEventListener("keydown", keyboard);
  }, [open]);

  return (
    <section id="explore" aria-label="Skill explorer">
      <Background />
      <div className="window">
        <div className={open ? "workspace open" : "workspace"}>
          <aside>
            <div className="query">
              <label htmlFor="skill-query">Search skills</label>
              <div className="search">
                <Icon name="search" size={19} />
                <input
                  ref={field}
                  id="skill-query"
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  autoCapitalize="none"
                  autoComplete="off"
                  placeholder="Try /commit"
                  value={query}
                  onChange={(event) => search(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing) return;
                    if (event.key === "Enter" && visible.length) select(visible[0]);
                    if (event.key === "Escape" && !open) {
                      event.preventDefault();
                      clear();
                    }
                  }}
                />
                {query ? (
                  <button className="clear" aria-label="Clear search" onClick={() => clear()}>
                    <Icon name="Cancel01" size={16} />
                  </button>
                ) : (
                  <kbd>/</kbd>
                )}
              </div>
            </div>
            <div className="filters" role="group" aria-label="Category">
              {categories.map((filter) => (
                <button
                  key={filter}
                  aria-pressed={category === filter}
                  title={title(filter) || "All"}
                  aria-label={`Show ${title(filter) || "all"} skills`}
                  onClick={() => {
                    if (category !== filter) search(query, filter);
                  }}
                >
                  <span>{title(filter) || "All"}</span>
                </button>
              ))}
            </div>
            <span className="sr-only" role="status">
              {matches.length} {matches.length === 1 ? "skill" : "skills"}
              {current && !compact ? `, showing /${current.name}` : ""}
            </span>
            <div className="items" key={start}>
              {visible.map((skill) => (
                <button
                  key={skill.name}
                  className="entry"
                  ref={skill === current ? active : null}
                  aria-label={`View /${skill.name}`}
                  aria-pressed={skill === current}
                  onClick={() => select(skill)}
                >
                  <Icon name={skill.name} size={19} />
                  <span>
                    /{skill.name}
                    <small>{skill.summary}</small>
                  </span>
                  <Icon name="right" size={17} />
                </button>
              ))}
              {!current && <Empty hasSkills={!!skills.length} reset={() => clear("")} />}
            </div>
            {matches.length > size && (
              <div className="pager">
                <span
                  className="range"
                  role="status"
                >{`${start + 1}–${end} of ${matches.length}`}</span>
                <button
                  id="prev"
                  aria-label="Go to previous page"
                  disabled={!start}
                  onClick={(e) => turn(-1, e.currentTarget)}
                >
                  <Icon name="left" />
                </button>
                <button
                  id="next"
                  aria-label="Go to next page"
                  disabled={end === matches.length}
                  onClick={(e) => turn(1, e.currentTarget)}
                >
                  <Icon name="right" />
                </button>
              </div>
            )}
          </aside>
          <div className="reading" key={current?.name}>
            <button id="back" ref={back} onClick={close}>
              <Icon name="left" size={19} />
              Return to skills
            </button>
            {current ? (
              <Details skill={current} />
            ) : (
              <p>
                {skills.length
                  ? "Try another name or category."
                  : "When you add a skill, its command and example will appear here."}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
