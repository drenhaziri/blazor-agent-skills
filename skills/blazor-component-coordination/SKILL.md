---
name: blazor-component-coordination
description: Parent-child contracts, shared state ownership, and cross-component communication. Use when implementing coordinated controls, multi-component forms, cross-page state, or cascading state.
---

# Blazor Component Coordination

## Apply when
Implementing coordinated controls, multi-component forms, cross-page state, or cascading state.

## Rules
- Prefer parameters and `EventCallback<T>` for direct parent-child communication; children must not silently mutate parameter ownership.
- Use cascading values for genuinely ambient context, not to avoid a few explicit parameters.
- Use scoped state services with notifications only when components cannot reasonably share a parent owner; respect hosting-model lifetime differences.
- Dispose event subscriptions and avoid static mutable per-user state.
- Do not assume cascading values cross static-to-interactive render boundaries automatically.
- Define source of truth, update direction, and teardown before adding a state abstraction.
## Example
```razor
@* Child.razor: controlled input; parent owns the value. *@
<button @onclick="() => ValueChanged.InvokeAsync(!Value)">@Value</button>
@code {
    [Parameter] public bool Value { get; set; }
    [Parameter] public EventCallback<bool> ValueChanged { get; set; }
}
```
The parent binds `Value` and handles updates; a child should not assign to its own `Value` parameter to fake two-way ownership.

## Verify
Exercise multiple instances, navigation, re-render, event unsubscribe, and the actual render-mode boundary.
