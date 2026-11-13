#!/usr/bin/env python3
"""Dependency-free structural checks for the skill catalog."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
errors = []
skills = sorted((root / "skills").glob("*/SKILL.md"))
if not skills:
    errors.append("No skill files found")
for skill in skills:
    content = skill.read_text(encoding="utf-8")
    match = re.match(r"\A---\n(.*?)\n---\n", content, re.S)
    if not match:
        errors.append(f"{skill}: missing YAML frontmatter")
        continue
    front = match.group(1)
    name = re.search(r"^name:\s*(.+)$", front, re.M)
    desc = re.search(r"^description:\s*(.+)$", front, re.M)
    if not name or name.group(1).strip() != skill.parent.name:
        errors.append(f"{skill}: name must match directory")
    if not desc or len(desc.group(1).strip()) < 25:
        errors.append(f"{skill}: description missing/too short")
    for heading in ("## Apply when", "## Rules", "## Example", "## Verify"):
        if heading not in content:
            errors.append(f"{skill}: missing {heading}")
    if f"skills/{skill.parent.name}/SKILL.md" not in (root / "README.md").read_text():
        errors.append(f"{skill}: missing README link")
for filename in ("AGENTS.md", "CLAUDE.md", "README.md", "LICENSE", "CONTRIBUTING.md"):
    if not (root / filename).is_file():
        errors.append(f"Missing {filename}")
if errors:
    print("\n".join(errors), file=sys.stderr)
    sys.exit(1)
print(f"Validated {len(skills)} skills and repository entry points")
