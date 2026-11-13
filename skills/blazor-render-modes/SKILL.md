---
name: blazor-render-modes
description: Render modes, prerendering, hydration, and interactive boundaries. Use when changing SSR, interactive server, WebAssembly, Auto render modes, or prerendered components.
---

# Blazor Render Modes

## Apply when
Changing SSR, interactive server, WebAssembly, Auto render modes, or prerendered components.

## Rules
- Inspect the hosting model, render mode, and target framework before choosing an API or service lifetime.
- Do not assume browser APIs or JavaScript interop are available during static SSR or prerender.
- Do not assume initialization happens exactly once across prerender and interactivity; avoid duplicate side effects and fetches. Use supported persisted component state where appropriate.
- Do not pass arbitrary nonserializable values (such as render fragments or delegates) across interactive render-mode boundaries.
- Choose an explicit render mode only where interactivity is needed; document tradeoffs before disabling prerender globally.
- Never treat prerendered markup as evidence that the browser is interactive.
## Example
```razor
@* Interactive event handling needs an interactive render mode. *@
@rendermode InteractiveServer
<button @onclick="() => expanded = !expanded">Toggle</button>
@if (expanded) { <p>Details</p> }
@code { private bool expanded; }
```
When adding browser-only initialization, use the appropriate interactive lifecycle and guard for disposal/disconnection; do not call JS in `OnInitializedAsync`.

## Verify
Check app configuration, prerender-to-interactive transition, duplicated API requests, and navigation between render modes.
