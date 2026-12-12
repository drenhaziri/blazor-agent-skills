# Blazor Agent Skills

Practical, framework-aware guardrails for AI coding agents working on **ASP.NET Core Blazor** applications. Designed for public reuse, small diffs, and architectural integrity—not for forcing a specific clean-architecture template.

## Skills

| Skill | Responsibility |
| --- | --- |
| [`blazor-architecture`](skills/blazor-architecture/SKILL.md) | Component boundaries, reuse, modularity, and service separation |
| [`blazor-state-lifecycle`](skills/blazor-state-lifecycle/SKILL.md) | State ownership, lifecycle, rendering, and disposal |
| [`blazor-async`](skills/blazor-async/SKILL.md) | Cancellation, concurrency, and asynchronous UI operations |
| [`blazor-forms`](skills/blazor-forms/SKILL.md) | Form models, validation, submissions, and unsaved changes |
| [`blazor-security`](skills/blazor-security/SKILL.md) | Authorization, hosting-model boundaries, and tenant isolation |
| [`blazor-interop`](skills/blazor-interop/SKILL.md) | JavaScript interop, DOM ownership, and resource cleanup |
| [`blazor-performance`](skills/blazor-performance/SKILL.md) | Rendering efficiency, virtualization, and API/data access |
| [`blazor-resilience`](skills/blazor-resilience/SKILL.md) | Error handling, retry safety, and UI recovery |
| [`blazor-render-modes`](skills/blazor-render-modes/SKILL.md) | Render modes, prerendering, hydration, and interactive boundaries |
| [`blazor-component-coordination`](skills/blazor-component-coordination/SKILL.md) | Parent-child contracts, shared state ownership, and cross-component communication |
| [`blazor-project-setup`](skills/blazor-project-setup/SKILL.md) | New Blazor project setup, hosting model decisions, and configuration |
| [`blazor-accessibility`](skills/blazor-accessibility/SKILL.md) | Accessible components, keyboard interaction, focus, and semantic UI |
| [`coding-agent-guardrails`](skills/coding-agent-guardrails/SKILL.md) | Scope control, inspection, minimal diffs, and verification |

Each skill includes **when to apply it, enforceable rules, code examples, and verification checks**. Rules are defaults with explicit applicability, not blanket bans on ordinary UI logic.

## Install with npm (Node.js 20+)

After the package is published to npm, pass `--yes` to install in a terminal or CI. Use `--dry-run` to preview the files without writing them.

```sh
npx @drenhaziri/blazor-skills install --all --agent codex --yes
npx @drenhaziri/blazor-skills install blazor-architecture blazor-security --agent claude --yes
npx @drenhaziri/blazor-skills list
npx @drenhaziri/blazor-skills install --all --agent cursor,copilot --dry-run
```

The CLI installs canonical `SKILL.md` files into `.agents/skills` (Codex), `.claude/skills` (Claude), `.cursor/skills` (Cursor), or `.github/skills` (Copilot). It does **not** edit project `AGENTS.md` or `CLAUDE.md`, execute downloaded code, or overwrite existing skills unless `--force` is explicitly passed. `--dir` selects a project root. Existing installations can be updated with `--force` after reviewing changes; this is not a remote update mechanism. Verify agent support and discovery for your installed version.

The installer resolves the selected project root and rejects symbolic links beneath it on the destination path, including during a dry run. Ordinary installs use exclusive file creation.

If other users can modify the destination, install into a private checkout:

```sh
blazor-skills install --dir /path/to/project --private-checkout --all --yes
```

This requires Git and trusted source repository metadata. The CLI clones the repository’s committed HEAD into a fresh directory under your system temporary directory, installs there, and prints the checkout path. Local edits and untracked files are excluded. Review or commit the result in that checkout before removing it. Use a trusted temporary directory with private access for newly created directories.

If untrusted jobs share your OS account or can modify the source Git metadata, use a fresh isolated runner, check out the project from a trusted remote, and run the ordinary installer there. A process with the same filesystem access can replace a checked directory before the installer writes.

**Optional project instruction:** add this line to your own `AGENTS.md` (and point `CLAUDE.md` at it if desired):

> For Blazor work, load the relevant skills from your agent's installed skills directory. Apply `coding-agent-guardrails` and `blazor-architecture` for component changes; load other skills only when relevant. Keep business rules out of components and do not modify shared components for feature-specific needs without authorization.

The npm package is prepared but **not published** by this repository. The npm scope must be owned and the package name available.

## Comparison with Microsoft's dotnet-blazor skills

Microsoft's `dotnet/skills` Blazor plugin uses the same `skills/<name>/SKILL.md` structure and `name`/`description` YAML frontmatter. It additionally supports plugin marketplace packaging; that is a separate distribution mechanism, not a requirement for the Agent Skills format. Our repo is an independent architectural-guardrails catalog, not a fork or copy of Microsoft's skill content.

Their catalog covers project creation, UI planning, component authoring, user input, API data flow, authentication, JavaScript interop, prerendering, and cross-component coordination. We already covered many as guardrails; we added dedicated **project setup**, **render modes/prerendering**, and **component coordination** skills for gaps, plus **accessibility** as an additional quality concern. For authentication, form behavior, API fetches, JS interop, and UI planning, existing skills remain the owners rather than creating duplicate skills.

See the upstream project at `https://github.com/dotnet/skills/tree/main/plugins/dotnet-blazor` for their implementation-specific workflows.

## Quick start

**Repository as the agent-instruction root:** Keep `AGENTS.md` at the repository root. `CLAUDE.md` points Claude to it. Agents that support `AGENTS.md` can read the same entry point. Support and automatic discovery vary by agent, so configure your agent to read `AGENTS.md` and the selected `SKILL.md` files when necessary.

**Use in another project:** Prefer the npm installer above or the standard Agent Skills installer. For manual use, copy selected `skills/` entries into the agent-specific skills directory. Do not overwrite existing project instructions. These files are guidance, not runtime enforcement.

**Suggested invocation:** "Follow AGENTS.md. For this change, read skills/blazor-architecture/SKILL.md and skills/blazor-forms/SKILL.md before editing." Agents with native skill discovery can select skills by their frontmatter descriptions.

## Core principles

1. **UI behavior is not business logic.** Dialog toggles, event handling, display state, and rendering belong in components. Pricing, authorization decisions, and workflows belong in application/domain layers.
2. **Shared components stay domain-agnostic.** A shared `DataGrid<TItem>` can receive a `CustomerRow` type argument but must not depend on CRM services, DTO definitions, or CRM-specific branches.
3. **No forced ViewModel/mapping ceremony.** Use a DTO directly for a simple read-only view if appropriate. Introduce input/ViewModels when editing, composition, or UI concerns justify them. Simple mapping functions are fine; no mapping package is required.
4. **Shared component edits need authorization** when driven by a single module's requirements. Prefer composition, templates, or feature wrappers first.
5. **Inspect, change minimally, verify, report.** An agent must not invent existing contracts or claim unrun tests passed.

## Example: choosing the correct layer

```razor
<button @onclick="() => isDialogOpen = true">Edit</button>
@if (isDialogOpen)
{
    <EditCustomerDialog OnClose="() => isDialogOpen = false" />
}
```

This is legitimate component-level **presentation behavior**. A rule that prohibited all component logic would be wrong. A rule calculating discount eligibility in the same component would also be wrong.

## Skill selection

Start every task with [`coding-agent-guardrails`](skills/coding-agent-guardrails/SKILL.md). Add [`blazor-architecture`](skills/blazor-architecture/SKILL.md) for component or service changes. Load only the specialized skills relevant to the task; don't flood the agent context with all files for a tiny edit.

## Repository layout

```text
AGENTS.md
CLAUDE.md
skills/<skill-name>/SKILL.md
scripts/validate_skills.py
cli/index.mjs
package.json
tests/cli.test.mjs
.github/workflows/validate.yml
LICENSE
```

## Validation

Run `npm test && npm run validate && npm pack --dry-run` to check frontmatter, expected sections, and local references. CI runs this validator on pushes and pull requests. **This is structural validation, not a proof of architectural correctness.** Test generated application code in its own build/test pipeline.

## Scope and compatibility

These guidelines target modern ASP.NET Core Blazor (including interactive server, WebAssembly, and SSR where applicable). Hosting models differ: apply only rules relevant to the actual runtime. Examples are illustrative snippets, not a standalone buildable application. Review framework version changes before treating a pattern as universal.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Add narrowly scoped rules with a motivation, correct/incorrect examples where useful, exceptions, and a verification method. Avoid rules that force boilerplate without measurable benefit.

## License

MIT. See [LICENSE](LICENSE).
