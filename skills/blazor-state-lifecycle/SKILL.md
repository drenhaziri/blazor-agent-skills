---
name: blazor-state-lifecycle
description: State ownership, lifecycle, rendering, and disposal. Use when working on Blazor code relevant to this responsibility.
---

# Blazor State Lifecycle

## Apply when
Handling parameters, local/shared state, lifecycle methods, event subscriptions, and rendering.

## Rules
- Treat `[Parameter]` values as parent-owned. Use `EventCallback<T>` to request changes rather than mutating parameters as local state.
- Keep state local unless multiple components truly need coordinated ownership. Never use static mutable state for user/session state.
- Load data in the lifecycle method appropriate to its dependencies: `OnInitializedAsync` for initialization; `OnParametersSetAsync` for parameter-driven loading.
- Do not assume initialization runs only once across prerender and interactive execution; design idempotent loads or use a supported persisted-state strategy.
- Avoid redundant `StateHasChanged` calls; Blazor normally rerenders after event callbacks.
- Dispose event subscriptions, timers, and interop resources. Cancel component-owned operations on disposal when appropriate.

## Example: parent-owned selection
```razor
<button @onclick="() => SelectedIdChanged.InvokeAsync(ItemId)">Select</button>
@code {
    [Parameter] public Guid ItemId { get; set; }
    [Parameter] public Guid? SelectedId { get; set; }
    [Parameter] public EventCallback<Guid?> SelectedIdChanged { get; set; }
}
```
Avoid assigning `SelectedId = ItemId` inside the child.

## Verify
Check ownership of each mutable state value, parameter changes, disposal, and behavior under prerender/reconnect when applicable.
