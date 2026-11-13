# Contributing

Contributions are welcome. Open an issue or pull request describing the failure mode and affected Blazor hosting models.

For a new rule, document: (1) when it applies, (2) the harmful pattern, (3) a preferred alternative, (4) legitimate exceptions, and (5) how to verify it. Prefer concise, runnable-looking examples. Do not mandate interfaces, mapping frameworks, or ViewModels without a real need.

For a new skill, add `skills/<slug>/SKILL.md` with YAML `name` and `description`, then update the README table and AGENTS.md routing. Run `python3 scripts/validate_skills.py`.

Keep changes focused and avoid introducing dependencies to the validator. Security-sensitive changes deserve explicit threat-model reasoning and tests.
