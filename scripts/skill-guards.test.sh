#!/usr/bin/env bash
# Guards for marketplace parity, README links, prath-mode routing,
# frontmatter bounds, SKILL.md line caps, and relative markdown links.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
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
    if key is not None:
        meta[key] = " ".join(buf).strip()
    return meta

# Check 3: prath-mode inline routing covers every non-router leaf, no playbooks/ dir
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
md_re = re.compile(r"(?:\]\(([^)\s]+\.md)\)|`([^`\s]+\.md)`)")
for md in sorted(root.glob("skills/**/*.md")):
    rel_file = md.relative_to(root)
    for m in md_re.finditer(md.read_text()):
        raw = m.group(1) or m.group(2)
        if any(tok in raw for tok in ("<", ">", "{", "}", "*", "http://", "https://")):
            continue
        if raw.startswith(("~/", "/")):
            continue
        # Only check paths that contain a slash or match a sibling .md file pattern
        if "/" not in raw and raw not in ("SKILL.md", "REFERENCE.md"):
            continue
        if "authoring/" in raw:
            link_errors.append(f"{rel_file}: forbidden authoring dependency {raw}")
            continue
        target = (md.parent / raw).resolve()
        if not target.is_file():
            link_errors.append(f"{rel_file}: broken relative link {raw}")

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

echo
echo "passed=$PASS failed=$FAIL"
[ "$FAIL" -eq 0 ]
