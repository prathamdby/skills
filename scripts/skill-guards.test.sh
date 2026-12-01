#!/usr/bin/env bash
# Guards for marketplace parity, README links, prath-mode routing,
# frontmatter bounds, SKILL.md line caps, and relative markdown links.
set -euo pipefail

SCRIPT_PATH="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
ROOT="${SKILL_GUARDS_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$ROOT"

PASS=0
FAIL=0

assert() {
  local name="$1" got="$2" want="$3"
  if [ "$got" = "$want" ]; then
    PASS=$((PASS + 1))
    echo "ok $name"
  else
    FAIL=$((FAIL + 1))
    echo "not ok $name: got $(printf %q "$got") want $(printf %q "$want")"
  fi
}

# 1. marketplace plugins[0].skills == sorted skills/*/*/SKILL.md dirs
disk_list="$(
  find skills -mindepth 3 -maxdepth 3 -type f -name SKILL.md \
    | sed 's|/SKILL.md$||' \
    | sed 's|^|./|' \
    | sort
)"
manifest_list="$(
  python3 - <<'PY'
import json
from pathlib import Path
data = json.loads(Path(".claude-plugin/marketplace.json").read_text())
for path in sorted(data["plugins"][0]["skills"]):
    print(path)
PY
)"
assert "marketplace sorted set equality" "$manifest_list" "$disk_list"

# 2. every ./skills/ path linked from README.md exists as a file
missing=0
while IFS= read -r path; do
  [ -z "$path" ] && continue
  if [ ! -f "$path" ]; then
    missing=$((missing + 1))
    echo "missing README skill path: $path"
  fi
done < <(grep -oE '\./skills/[^)[:space:]]+' README.md | sort -u)
assert "README ./skills/ links exist" "$missing" "0"

# 3-6. prath-mode routing, frontmatter bounds, SKILL.md line cap, relative links
py_check="$(
  python3 - <<'PY'
from pathlib import Path
import re

root = Path(".").resolve()
skill_files = sorted(root.glob("skills/*/*/SKILL.md"))
leaves = sorted(p.parent.name for p in skill_files if p.parent.name != "prath-mode")
leaf_set = set(leaves)

def parse_frontmatter(text: str):
    if not text.startswith("---\n"):
        raise ValueError("missing frontmatter")
    end = text.find("\n---\n", 4)
    if end < 0:
        raise ValueError("unterminated frontmatter")
    meta = {}
    key = None
    buf = []
    for line in text[4:end].splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        if re.match(r"^[a-zA-Z0-9_-]+:", line):
            if key is not None:
                meta[key] = " ".join(buf).strip()
            k, raw = line.split(":", 1)
            key = k.strip()
            val = raw.strip()
            buf = [] if val in (">", "|", ">-", "|-") else [val]
        elif key is not None and line.startswith((" ", "\t")):
            buf.append(line.strip())
        else:
            raise ValueError(f"bad frontmatter line: {line!r}")
    if key is not None:
        meta[key] = " ".join(buf).strip()
    return meta

def section_body(text: str, heading: str) -> str:
    m = re.search(rf"(?m)^## {re.escape(heading)}\s*$", text)
    if not m:
        return ""
    rest = text[m.end():]
    nxt = re.search(r"(?m)^## ", rest)
    return rest[:nxt.start()] if nxt else rest

# Check 3: prath-mode inline routing covers every non-router leaf, workflow order, and stop rule
router_errors = []
router_path = root / "skills/engineering/prath-mode/SKILL.md"
playbooks_dir = root / "skills/engineering/prath-mode/playbooks"
if playbooks_dir.exists():
    router_errors.append("skills/engineering/prath-mode/playbooks directory should be removed")
router_text = router_path.read_text()
routed = set()
for rel in re.findall(r"`([^`\s]+/SKILL\.md)`", router_text):
    target = (router_path.parent / rel).resolve()
    if not target.is_file():
        router_errors.append(f"prath-mode link does not resolve: {rel}")
    else:
        name = target.parent.name
        if name not in leaf_set:
            router_errors.append(f"prath-mode links unknown leaf: {name}")
        routed.add(name)
missing_routes = sorted(leaf_set - routed)
if missing_routes:
    router_errors.append("prath-mode missing routes: " + ", ".join(missing_routes))

workflows = section_body(router_text, "Multi-step workflows")
save_line = next((l for l in workflows.splitlines() if "Save work" in l), "")
ship_line = next((l for l in workflows.splitlines() if "Ship planned work" in l), "")
if re.findall(r"`\.\./([a-z0-9-]+)/SKILL\.md`", save_line) != ["deslop", "commit"]:
    router_errors.append("prath-mode Save work workflow must order deslop then commit")
if re.findall(r"`\.\./([a-z0-9-]+)/SKILL\.md`", ship_line) != ["deslop", "commit", "make-pr"]:
    router_errors.append("prath-mode Ship planned work workflow must order deslop, commit, then make-pr")

rules = section_body(router_text, "Routing rules").lower()
if not any("blocked" in l and "stop" in l for l in rules.splitlines()):
    router_errors.append("prath-mode Routing rules must stop workflows when a step is blocked")

# Check 4: frontmatter name & description bounds
fm_errors = []
for sf in skill_files:
    rel = sf.relative_to(root)
    try:
        meta = parse_frontmatter(sf.read_text())
    except ValueError as e:
        fm_errors.append(f"{rel}: {e}")
        continue
    name = meta.get("name", "")
    desc = meta.get("description", "")
    if name != sf.parent.name:
        fm_errors.append(f"{rel}: name {name!r} != dir {sf.parent.name!r}")
    if not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", name) or len(name) > 64:
        fm_errors.append(f"{rel}: invalid kebab-case or length > 64: {name!r}")
    if not desc or len(desc) > 1024:
        fm_errors.append(f"{rel}: description missing or > 1024 chars")

# Check 5: SKILL.md <= 100 lines
line_errors = []
for sf in skill_files:
    n = len(sf.read_text().splitlines())
    if n > 100:
        line_errors.append(f"{sf.relative_to(root)}: {n} lines (> 100)")

# Check 6: relative .md links inside skills/ resolve and avoid authoring/
link_errors = []
md_link_re = re.compile(r"\]\(([^)\s]+\.md(?:#[^)\s]*)?)\)")
code_link_re = re.compile(r"`([^`\s]+\.md(?:#[^`\s]*)?)`")

def check_md_target(md: Path, raw: str, is_markdown_link: bool):
    if any(tok in raw for tok in ("<", ">", "{", "}", "*", "http://", "https://")):
        return
    path_part = raw.split("#", 1)[0]
    if path_part.startswith(("~/", "/")):
        return
    if not is_markdown_link and "/" not in path_part and path_part not in ("SKILL.md", "REFERENCE.md"):
        return
    rel_file = md.relative_to(root)
    if "authoring/" in path_part:
        link_errors.append(f"{rel_file}: forbidden authoring dependency {raw}")
        return
    target = (md.parent / path_part).resolve()
    if not target.is_file():
        link_errors.append(f"{rel_file}: broken relative link {raw}")

for md in sorted(root.glob("skills/**/*.md")):
    content = md.read_text()
    for m in md_link_re.finditer(content):
        check_md_target(md, m.group(1), True)
    for m in code_link_re.finditer(content):
        check_md_target(md, m.group(1), False)

def emit(label, errs):
    if errs:
        print(f"FAIL:{label}")
        for e in errs:
            print(f"  {e}")
    else:
        print(f"PASS:{label}")

emit("router", router_errors)
emit("frontmatter", fm_errors)
emit("lines", line_errors)
emit("links", link_errors)
PY
)"

check_py_group() {
  local key="$1" label="$2"
  if echo "$py_check" | grep -q "^PASS:${key}$"; then
    assert "$label" "PASS" "PASS"
  else
    echo "$py_check" | awk -v k="$key" '$0 == "FAIL:" k {show=1; next} /^(PASS|FAIL):/ {show=0} show {print}'
    assert "$label" "FAIL" "PASS"
  fi
}

check_py_group "router" "prath-mode inline routing coverage"
check_py_group "frontmatter" "SKILL.md frontmatter bounds"
check_py_group "lines" "SKILL.md 100-line cap"
check_py_group "links" "skills relative markdown links"

if [ "${SKILL_GUARDS_SKIP_SELF_TEST:-0}" != "1" ]; then
  self_tmp="$(mktemp -d)"
  trap 'rm -rf "$self_tmp"' EXIT
  cp -a "$ROOT/README.md" "$ROOT/.claude-plugin" "$ROOT/skills" "$self_tmp/"

  expect_guard_failure() {
    local name="$1" expected="$2"
    local out rc=0
    out="$(SKILL_GUARDS_ROOT="$self_tmp" SKILL_GUARDS_SKIP_SELF_TEST=1 bash "$SCRIPT_PATH" 2>&1)" || rc=$?
    if [ "$rc" -ne 0 ] && echo "$out" | grep -qF "$expected"; then
      assert "self-test $name" "PASS" "PASS"
    else
      echo "$out"
      assert "self-test $name" "FAIL" "PASS"
    fi
  }

  # Colon-less frontmatter line must fail
  cp "$self_tmp/skills/personal/restate/SKILL.md" "$self_tmp/bak"
  python3 - "$self_tmp/skills/personal/restate/SKILL.md" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
p.write_text(p.read_text().replace("name: restate\n", "name: restate\nbogus line\n", 1))
PY
  expect_guard_failure "colon-less frontmatter" "bad frontmatter line"
  mv "$self_tmp/bak" "$self_tmp/skills/personal/restate/SKILL.md"

  # Bare markdown link and fragment link must fail
  cp "$self_tmp/skills/engineering/gh/SKILL.md" "$self_tmp/bak"
  printf '\nSee [notes](notes.md) and [sec](references/missing.md#part).\n' >> "$self_tmp/skills/engineering/gh/SKILL.md"
  expect_guard_failure "bare markdown link" "broken relative link notes.md"
  expect_guard_failure "fragment markdown link" "broken relative link references/missing.md#part"
  mv "$self_tmp/bak" "$self_tmp/skills/engineering/gh/SKILL.md"

  # Swapped ship order and missing stop rule must fail
  cp "$self_tmp/skills/engineering/prath-mode/SKILL.md" "$self_tmp/bak"
  python3 - "$self_tmp/skills/engineering/prath-mode/SKILL.md" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
txt = p.read_text()
txt = txt.replace(
    "then run `../deslop/SKILL.md`, `../commit/SKILL.md`, and `../make-pr/SKILL.md`",
    "then run `../commit/SKILL.md`, `../deslop/SKILL.md`, and `../make-pr/SKILL.md`",
)
txt = "\n".join(l for l in txt.splitlines() if "blocked" not in l.lower()) + "\n"
p.write_text(txt)
PY
  expect_guard_failure "ship order" "Ship planned work workflow must order deslop, commit, then make-pr"
  expect_guard_failure "blocked stop rule" "Routing rules must stop workflows when a step is blocked"
  mv "$self_tmp/bak" "$self_tmp/skills/engineering/prath-mode/SKILL.md"
fi

echo
echo "passed=$PASS failed=$FAIL"
[ "$FAIL" -eq 0 ]
