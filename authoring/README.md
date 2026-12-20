# Authoring guide

Read `../AGENTS.md` for the core authoring rules and pre-commit checklist, and read `../skills/engineering/commit/SKILL.md` as the full style anchor before drafting a new skill.

## Style example

Avoid writing skills like a formal state machine or compressed spec sheet:

```markdown
## 1. Lock
Record `scope | hash | paths | terminal`.
Default staged; empty -> NO_CHANGES. Never switch scopes.
Done when editable bytes are fixed.

## 2. Verify
Check hooks ran normally. Report SHA.
Terminals: SUCCESS, NO_CHANGES, BLOCKED.
```

Write them like a clear direct message to a sharp teammate, keeping paragraphs short, cutting obvious reminders, and spelling out every real restriction:

```markdown
Commit only the staged changes by default, and never push. If I ask you to commit unstaged work, make sure the index is empty first so nothing pre-staged sneaks in, and stage only tracked files, never untracked ones. If the scope I asked for is empty, stop and tell me where the other changes are instead of switching scopes on your own.
```

Notice what changed and what stayed. The ledger, terminal codes, hash ritual, headings, and obvious reminders disappeared, while every real constraint stayed crystal clear. Keep that teammate "you" and "I" tone for skill instructions, and inline the runtime output-voice rules from `../AGENTS.md` whenever a skill generates reports, commits, PR copy, or replies.

## Writing deterministic Markdown without scripts

Because this repository keeps zero helper scripts, fragile multi-step operations (like paginated GitHub queries, reply root resolution, or job-log downloads) must be written from first principles with exact commands, query parameters, pagination loops, and fallback steps so any model repeats the same procedure reliably. Put those dense command recipes in a one-level-deep `references/<topic>.md` file inside the owning skill (see `../skills/engineering/gh/references/commands.md` as the model) and point to it from `SKILL.md` with the exact condition for opening it.

## Adding, renaming, or removing a skill

- Update `../README.md` so Quickstart and Reference match the current skill set. Add a row to Why these skills exist only for a distinct underlying failure mode, and leave existing entries alone for internal refinements.
- Keep `../.claude-plugin/marketplace.json` `plugins[0].skills` sorted and identical to the `./skills/<category>/<name>` directories containing `SKILL.md`. Keep `../.agents/plugins/marketplace.json` (which maps the local plugin root `./`) and `../.codex-plugin/plugin.json` (which points `"skills"` to `"./skills/"` and holds top-level plugin descriptions and metadata) valid and accurate when skill categories or top-level scope change.
- Update `../skills/engineering/prath-mode/SKILL.md` so every non-router leaf appears once in the single-skill routing table with a valid relative path, and keep the multi-step workflows accurate.
- When renaming or removing a skill, update or remove every sibling link to it in calling skills and verify fallback behavior still holds.
- Store persistent runtime files outside both the target repo and the skill directory (such as `~/.recon/`, `~/.box/`, and `~/.handoffs/`) so they survive skill updates.

## Deterministic pre-commit checks

Run this read-only verification command from the repository root before every commit to enforce pure Markdown in the skill package, required manifests and parity, README links and sections, `prath-mode` routing and workflow order, strict YAML frontmatter, and internal links. The verifier allows only the listed website files and workflow outside the package. Run the [site checks](../site/README.md) for changes to those files.

```bash
python3 - <<'PY'
import json, re, subprocess, sys
from collections import Counter
from pathlib import Path

try:
    import yaml
except ImportError:
    yaml = None

root = Path(".").resolve()
skills_root = (root / "skills").resolve()
errors = []

def strip_fences(text: str) -> str:
    out, fence_char, fence_len = [], None, 0
    for line in text.splitlines():
        m = re.match(r"^[ ]{0,3}(`{3,}|~{3,})(.*)$", line)
        if fence_char is None:
            if m and not (m.group(1)[0] == "`" and "`" in m.group(2)):
                fence_char, fence_len = m.group(1)[0], len(m.group(1))
                continue
            out.append(line)
        else:
            if re.match(rf"^[ ]{{0,3}}{re.escape(fence_char)}{{{fence_len},}}[ \t]*$", line):
                fence_char, fence_len = None, 0
    return "\n".join(out)

def is_rel_path(val) -> bool:
    return isinstance(val, str) and bool(val) and not Path(val).is_absolute()

def extract_md_links(body: str) -> list[str]:
    targets = []
    for m in re.finditer(r"\]\((?:<([^>\n]+)>|([^)\s]+))(?:\s+[^)\n]*)?\)", body):
        targets.append(m.group(1) or m.group(2))
    return targets

# 1. Pure Markdown + three plugin JSONs + LICENSE only; required files present; strict skills/ layout
allowed_jsons = {
    Path(".claude-plugin/marketplace.json"),
    Path(".agents/plugins/marketplace.json"),
    Path(".codex-plugin/plugin.json"),
}
required_files = allowed_jsons | {
    Path("LICENSE"),
    Path("README.md"),
    Path("AGENTS.md"),
    Path("authoring/README.md"),
    Path("skills/engineering/prath-mode/SKILL.md"),
}
for req in sorted(required_files):
    if not (root / req).is_file():
        errors.append(f"missing required file: {req}")

parsed_jsons = {}
site_files = set("""
.gitignore .oxfmtrc.json DESIGN.md README.md bun.lock bunfig.toml index.html
package.json playwright.config.ts site.config.ts tsconfig.json vercel.json vite.config.ts
e2e/catalog.spec.ts e2e/discovery.spec.ts e2e/scroll-area.spec.ts e2e/stability.spec.ts
public/dm-sans-license.txt public/hugeicons-license.txt public/ibm-plex-mono-license.txt
public/mark.svg public/og-image.png
src/Diagram.tsx src/Directory.tsx src/Explorer.tsx src/Icon.tsx src/Installer.tsx
src/Pixels.tsx src/ScrollArea.tsx src/catalog.ts src/changes.json src/copy.json
src/icons.json src/links.ts src/main.tsx src/methods.ts src/routeTree.gen.ts
src/routes/__root.tsx src/routes/index.tsx
src/styles/base.css src/styles/directory.css src/styles/explorer.css src/styles/index.css
src/styles/installer.css src/styles/motion.css src/styles/reference.css
src/styles/scroll-area.css src/styles/tokens.css
tests/catalog.test.ts tests/discovery.test.ts tests/seo.test.ts
tools/budget.ts tools/catalog.ts tools/discovery.ts tools/measure.ts tools/pages.tsx
tools/publish.ts tools/seo.ts tools/share.ts
""".split())

# Include tracked files even if an ignore rule would hide them as local build output.
site_paths = subprocess.check_output(
    ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "site"],
    encoding="utf-8",
)
for path in site_paths.split("\0"):
    if path and path.removeprefix("site/") not in site_files:
        errors.append(f"unexpected site file: {path}")

def package_files():
    for child in root.iterdir():
        if child.name in {".git", "site"}:
            continue
        yield child
        if child.is_dir():
            yield from child.rglob("*")

for p in sorted(package_files()):
    rel = p.relative_to(root)
    if rel == Path(".github/workflows/site.yml"):
        continue
    if p.is_dir():
        if p.name in ("scripts", "playbooks"):
            errors.append(f"forbidden directory found: {rel}")
        continue
    if rel == Path("LICENSE"):
        continue
    if p.suffix == ".json":
        if rel not in allowed_jsons:
            errors.append(f"unexpected json file: {rel}")
        else:
            try:
                parsed_jsons[rel] = json.loads(p.read_text())
            except Exception as exc:
                errors.append(f"invalid json {rel}: {exc}")
        continue
    if p.suffix != ".md":
        errors.append(f"non-markdown file found: {rel}")
        continue
    if rel.parts[0] == "skills":
        valid_skill = len(rel.parts) == 4 and p.name == "SKILL.md"
        valid_ref = (
            len(rel.parts) == 5
            and rel.parts[3] == "references"
            and p.name != "SKILL.md"
            and (root / rel.parts[0] / rel.parts[1] / rel.parts[2] / "SKILL.md").is_file()
        )
        if not (valid_skill or valid_ref):
            errors.append(f"invalid markdown location under skills/: {rel}")
    elif p.name == "SKILL.md":
        errors.append(f"SKILL.md outside skills/: {rel}")

# 2. Plugin manifest parity and path checks
skill_files = sorted(root.glob("skills/*/*/SKILL.md"))
disk_dirs = sorted("./" + p.relative_to(root).parent.as_posix() for p in skill_files)
claude_path = Path(".claude-plugin/marketplace.json")
if claude_path in parsed_jsons:
    claude_m = parsed_jsons[claude_path]
    if not isinstance(claude_m, dict):
        errors.append(f"{claude_path}: root must be a JSON object")
    else:
        try:
            claude_src = claude_m["plugins"][0]["source"]
            if not is_rel_path(claude_src) or (root / claude_src).resolve() != root:
                errors.append(f"{claude_path}: invalid source path: {claude_src!r}")
            manifest_dirs = claude_m["plugins"][0]["skills"]
            if manifest_dirs != disk_dirs:
                errors.append(f"marketplace skills mismatch: got {manifest_dirs}, want {disk_dirs}")
        except Exception as exc:
            errors.append(f"{claude_path} structure error: {exc}")

agents_path = Path(".agents/plugins/marketplace.json")
if agents_path in parsed_jsons:
    agents_m = parsed_jsons[agents_path]
    if not isinstance(agents_m, dict):
        errors.append(f"{agents_path}: root must be a JSON object")
    else:
        try:
            raw_src = agents_m["plugins"][0]["source"]["path"]
            if not is_rel_path(raw_src) or (root / raw_src).resolve() != root:
                errors.append(f"{agents_path}: invalid source path: {raw_src!r}")
        except Exception as exc:
            errors.append(f"{agents_path} structure error: {exc}")

codex_path = Path(".codex-plugin/plugin.json")
if codex_path in parsed_jsons:
    codex_m = parsed_jsons[codex_path]
    if not isinstance(codex_m, dict):
        errors.append(f"{codex_path}: root must be a JSON object")
    else:
        skills_cfg = codex_m.get("skills")
        if not is_rel_path(skills_cfg) or (root / skills_cfg).resolve() != skills_root:
            errors.append(f"{codex_path}: skills path mismatch: {skills_cfg!r}")

# 3. README exact Quickstart and Reference coverage, plus repo doc link checks
skill_names = sorted(sf.parent.name for sf in skill_files)
readme_path = root / "README.md"
if readme_path.is_file():
    readme_text = readme_path.read_text()
    qs_match = re.search(r"(?ms)^## Quickstart\n(.*?)(?:^## |\Z)", readme_text)
    ref_match = re.search(r"(?ms)^## Reference\n(.*?)(?:^## |\Z)", readme_text)
    if not qs_match:
        errors.append("README missing ## Quickstart section")
    else:
        qs_names = sorted(re.findall(r"(?m)^-\s+`/([a-z0-9-]+)`", qs_match.group(1)))
        if qs_names != skill_names:
            errors.append(f"README Quickstart mismatch: got {qs_names}, want {skill_names}")
    if not ref_match:
        errors.append("README missing ## Reference section")
    else:
        ref_paths = sorted(re.findall(r"\]\((\./skills/[^)\s]+/SKILL\.md)\)", ref_match.group(1)))
        want_refs = sorted("./" + sf.relative_to(root).as_posix() for sf in skill_files)
        if ref_paths != want_refs:
            errors.append(f"README Reference mismatch: got {ref_paths}, want {want_refs}")

for doc in [root / "README.md", root / "AGENTS.md", root / "authoring/README.md"]:
    if not doc.is_file():
        continue
    doc_rel = doc.relative_to(root)
    body = strip_fences(doc.read_text())
    for raw in extract_md_links(body):
        if raw.startswith(("http://", "https://", "mailto:", "#")):
            continue
        dest = raw.split("#", 1)[0]
        if dest.startswith(("/", "~/")):
            errors.append(f"{doc_rel}: non-relative link {raw}")
            continue
        target = (doc.parent / dest).resolve()
        if not target.is_relative_to(root) or not target.is_file():
            errors.append(f"{doc_rel}: broken link {raw}")
    for raw in re.findall(r"`([^`\s]+?\.(?:md|json))(?:#[^`\s]*)?`", body):
        if raw.startswith(("http://", "https://", "~/", "/")) or "<" in raw or "/" not in raw:
            continue
        if doc_rel == Path("AGENTS.md") and raw.startswith("../"):
            target = (skills_root / "engineering/_" / raw).resolve()
            if not target.is_relative_to(skills_root) or not target.is_file():
                errors.append(f"{doc_rel}: broken sibling example path {raw}")
            continue
        target = (doc.parent / raw).resolve()
        if not target.is_relative_to(root) or not target.is_file():
            errors.append(f"{doc_rel}: broken backticked path {raw}")

# 4. Strict YAML frontmatter syntax, key allowlist, bounds, and angle-bracket check
std_keys = {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
block_re = re.compile(r"^[>|][+-]?\d*$|^[>|]\d+[+-]?$")
colon_re = re.compile(r":(?:\s|$)")
for sf in skill_files:
    rel = sf.relative_to(root)
    text = sf.read_text().replace("\r\n", "\n")
    if not text.startswith("---\n") or "\n---\n" not in text[4:]:
        errors.append(f"{rel}: missing or unterminated YAML frontmatter")
        continue
    fm = text[4:text.find("\n---\n", 4)]
    parsed_yaml = None
    if yaml is not None:
        try:
            loaded = yaml.safe_load(fm)
            if not isinstance(loaded, dict):
                errors.append(f"{rel}: frontmatter did not parse as mapping")
            else:
                parsed_yaml = loaded
        except Exception as exc:
            errors.append(f"{rel}: invalid YAML: {exc}")
    meta, raw_vals, key, buf, in_block = {}, {}, None, [], False
    seen_keys = set()
    for line in fm.splitlines():
        if "\t" in line:
            errors.append(f"{rel}: illegal tab character in frontmatter: {line!r}")
            continue
        if not line.strip():
            continue
        if line.lstrip().startswith("#") and (not in_block or not line.startswith(" ")):
            continue
        m = re.match(r"^([a-zA-Z0-9_-]+):(?:[ ]+(.*))?$", line)
        if m:
            if key is not None:
                meta[key] = " ".join(buf).strip()
            k, val = m.group(1), (m.group(2) or "").strip()
            if k in seen_keys:
                errors.append(f"{rel}: duplicate frontmatter key {k!r}")
            seen_keys.add(k)
            key = k
            raw_vals[k] = val
            if block_re.match(val):
                buf, in_block = [], True
            else:
                in_block = False
                quoted = len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"')
                if not quoted and colon_re.search(val):
                    errors.append(f"{rel}: unquoted colon in single-line {k!r}: {val!r}")
                if quoted:
                    val = val[1:-1]
                buf = [val]
        elif key is not None and line.startswith(" "):
            stripped = line.strip()
            if not in_block and key != "metadata" and colon_re.search(stripped):
                errors.append(f"{rel}: unquoted colon in multiline {key!r}: {stripped!r}")
            buf.append(stripped)
        else:
            errors.append(f"{rel}: bad frontmatter line: {line!r}")
    if key is not None:
        meta[key] = " ".join(buf).strip()

    if parsed_yaml is not None:
        keys = set(parsed_yaml.keys())
        name = parsed_yaml.get("name", "")
        desc = parsed_yaml.get("description", "")
        dmi_ok = parsed_yaml.get("disable-model-invocation") is True
    else:
        keys = set(meta.keys())
        name = meta.get("name", "")
        desc = meta.get("description", "")
        dmi_ok = raw_vals.get("disable-model-invocation") in ("true", "True")

    allowed = std_keys | ({"disable-model-invocation"} if sf.parent.name == "prath-mode" else set())
    extra = sorted(keys - allowed)
    if extra:
        errors.append(f"{rel}: unexpected frontmatter keys: {extra}")
    if sf.parent.name == "prath-mode" and not dmi_ok:
        errors.append(f"{rel}: prath-mode must set disable-model-invocation: true")
    if not isinstance(name, str) or name != sf.parent.name:
        errors.append(f"{rel}: name {name!r} != dir {sf.parent.name!r}")
    if not isinstance(name, str) or not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", name) or len(name) > 64:
        errors.append(f"{rel}: invalid name {name!r}")
    desc_str = desc.strip() if isinstance(desc, str) else ""
    if not desc_str or len(desc_str) > 1024:
        errors.append(f"{rel}: description missing or over 1024 chars")
    if "<" in desc_str or ">" in desc_str:
        errors.append(f"{rel}: raw angle bracket in description")

# 5. prath-mode routing coverage, anchored workflow order, and pause/stop rule
router = root / "skills/engineering/prath-mode/SKILL.md"
if router.is_file():
    router_text = router.read_text()
    leaves = sorted(sf.parent.name for sf in skill_files if sf.parent.name != "prath-mode")
    table_rows = re.findall(r"^\|.+\|\s*`([^`\s]+/SKILL\.md)`\s*\|\s*$", router_text, re.M)
    table_leaves = []
    for rel in table_rows:
        target = (router.parent / rel).resolve()
        if not target.is_file():
            errors.append(f"prath-mode broken table link: {rel}")
        else:
            table_leaves.append(target.parent.name)
    counts = Counter(table_leaves)
    if sorted(counts) != leaves or any(c != 1 for c in counts.values()):
        errors.append(f"prath-mode table must route every leaf once: {dict(counts)}")

    save_m = re.search(r"(?ms)^-\s+\*\*Save work\*\*.*?(?=\n-\s+\*\*|\n\n|\Z)", router_text)
    ship_m = re.search(r"(?ms)^-\s+\*\*Ship planned work\*\*.*?(?=\n-\s+\*\*|\n\n|\Z)", router_text)
    if not save_m or not re.search(r"deslop/SKILL\.md.*commit/SKILL\.md", save_m.group(0), re.S):
        errors.append("prath-mode Save work order broken")
    if not ship_m or not re.search(r"deslop/SKILL\.md.*commit/SKILL\.md.*make-pr/SKILL\.md", ship_m.group(0), re.S):
        errors.append("prath-mode Ship planned work order broken")
    if not re.search(r"(?is)blocked[^.\n]*(?:\n[^.\n]*)*stop", router_text) or not re.search(r"(?i)never\s+successful\s+delivery", router_text):
        errors.append("prath-mode missing blocked stop or delivery rule")

# 6. Relative links inside skills/ resolve, never escape skills/, and cover all references/*.md
generic_names = {"AGENTS.md", "SKILL.md", "README.md"}
referenced_files = set()
for md in sorted(root.glob("skills/**/*.md")):
    body = strip_fences(md.read_text())
    md_links = [(raw, False) for raw in extract_md_links(body)]
    bt_links = [(raw, True) for raw in re.findall(r"`([^`\s]+?\.md)(?:#[^`\s]*)?`", body)]
    for raw, is_bt in md_links + bt_links:
        if raw.startswith(("http://", "https://", "mailto:", "#")):
            continue
        if is_bt:
            if raw.startswith(("~/", "/")) or "<" in raw or raw in generic_names:
                continue
        else:
            if raw.startswith(("~/", "/")):
                errors.append(f"{md.relative_to(root)}: non-relative link {raw}")
                continue
        target = (md.parent / raw.split("#", 1)[0]).resolve()
        if not target.is_relative_to(skills_root):
            errors.append(f"{md.relative_to(root)}: link escapes skills/: {raw}")
        elif not target.is_file():
            errors.append(f"{md.relative_to(root)}: broken relative link {raw}")
        else:
            referenced_files.add(target)

for ref_file in sorted(root.glob("skills/*/*/references/*.md")):
    if ref_file.resolve() not in referenced_files:
        errors.append(f"unreferenced reference file: {ref_file.relative_to(root)}")

if errors:
    print("\n".join(errors))
    sys.exit(1)
print(f"PASS ({len(skill_files)} skills checked)")
PY
```

## Testing skill descriptions

Whenever you add a skill, rename one, or change its `description`, test auto-triggering instead of guessing from wording alone:

- Build a temporary trigger set in `/tmp` (never commit scratch evals) with 6 to 10 realistic should-trigger prompts (casual phrasing, implicit wording that avoids the skill's own name, multi-step context) and 6 to 10 near-miss should-not-trigger prompts taken from sibling skills in this repo.
- Hold out about 40% as a validation split. Diagnose misses or false positives only on the training prompts, fix them by broadening the intent category or sharpening a sibling boundary (never by pasting literal test phrases), and score each revision on the validation split.
- Run each prompt 3 times with the skills installed (for example via `claude -p "<query>" --output-format json` checking for a `Skill` tool call) and keep the wording with the best validation pass rate.
