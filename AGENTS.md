# Agent instructions — Blazor Agent Skills

This file is the shared entry point for agents operating in this repository or in projects that adopt these instructions.

## Mandatory workflow

1. Read `skills/coding-agent-guardrails/SKILL.md` before any code modification.
2. Inspect the relevant code, existing conventions, contracts, and consumers before proposing edits.
3. Read `skills/blazor-architecture/SKILL.md` for component, service, or module changes. Read additional skill files only when relevant (see README.md skill table).
4. Prefer the smallest maintainable change; avoid speculative refactoring, new packages, or unnecessary mapping layers.
5. Never put domain/business decisions in `.razor` or `.razor.cs`; component-local UI behavior is allowed.
6. Never modify a shared component for one module's special case without explicit user authorization. Prefer composition, templates, parameters, callbacks, or a module-specific wrapper. Do not treat generic type parameters as domain coupling.
7. Preserve security boundaries, public contracts, and existing behavior. If the task conflicts with a guardrail, explain the conflict and seek direction.
8. Run relevant build/tests when possible; report exactly what ran and what remains unverified.

## Skill routing

- Architecture/reuse/services → `skills/blazor-architecture/SKILL.md`
- State/lifecycle/render/disposal → `skills/blazor-state-lifecycle/SKILL.md`
- Async/concurrency/cancellation → `skills/blazor-async/SKILL.md`
- Forms/validation/editing → `skills/blazor-forms/SKILL.md`
- Authentication/authorization/tenancy → `skills/blazor-security/SKILL.md`
- JavaScript interop/DOM → `skills/blazor-interop/SKILL.md`
- Rendering/API performance → `skills/blazor-performance/SKILL.md`
- Error handling/recovery → `skills/blazor-resilience/SKILL.md`
- Render modes/prerendering → `skills/blazor-render-modes/SKILL.md`
- Cross-component state → `skills/blazor-component-coordination/SKILL.md`
- Project setup/scaffolding → `skills/blazor-project-setup/SKILL.md`
- Accessibility/focus/keyboard → `skills/blazor-accessibility/SKILL.md`

Do not blindly apply every skill to every change. More-specific project instructions may add constraints; never silently override security requirements or explicit user constraints.
