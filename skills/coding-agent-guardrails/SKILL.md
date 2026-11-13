---
name: coding-agent-guardrails
description: Scope control, inspection, minimal diffs, and verification. Use when working on Blazor code relevant to this responsibility.
---

# Coding Agent Guardrails

## Apply when
Any agent changes a Blazor codebase. This is the default cross-cutting skill.

## Rules
- Inspect existing project conventions, nearby components, service contracts, and consumers before changing code.
- Keep changes inside requested scope; explain necessary additional edits before broadening scope.
- Never modify shared components for feature-specific behavior without explicit user authorization.
- Prefer the smallest maintainable change; do not rewrite working code or introduce frameworks/packages without need.
- Do not invent APIs or contracts before searching for existing ones.
- Do not weaken authorization, validation, nullable checks, analyzers, or tests to pass a build.
- Do not claim tests passed unless executed. Report commands, results, and unverified areas.
- If requirements conflict with architecture, stop and present options instead of silently bypassing rules.

## Example: agent decision record
```text
Request: Add a CRM-specific column to customer listing.
Inspect: Existing SharedGrid<TItem>, its consumers, and CRM list.
Decision: Render the CRM-specific column using existing column template
          in CRM. Do not edit SharedGrid.
Verification: Build affected project and test CRM list; report results.
```

## Verify
Review changed-file list, public contract diffs, shared-component diffs, dependency changes, and test/build output.
