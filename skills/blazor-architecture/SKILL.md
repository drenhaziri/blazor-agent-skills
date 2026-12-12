---
name: blazor-architecture
description: Component boundaries, reuse, modularity, and service separation. Use when working on Blazor code relevant to this responsibility.
---

# Blazor Architecture

## Apply when
Creating or changing components, shared UI libraries, feature modules, or application-service integration.

## Rules
- Razor derives the component class name from its filename. Give injected properties and other members distinct names. For example, in `Orders.razor`, use `@inject IOrders OrderService`. An injected property named `Orders` causes compiler error CS0542.
- Keep domain decisions, business validation, workflows, and authorization enforcement outside `.razor` and `.razor.cs`. UI state, event wiring, formatting, and presentation behavior belong in components.
- Do not alter shared components for a single module's needs without explicit authorization. Prefer composition, parameters, templates, callbacks, or a feature-specific wrapper.
- Do not couple shared components to module-specific services, domain entities, DTOs, enums, or ViewModels. Generic `TItem` and presentation contracts are permitted: the shared component must not inspect the business meaning of the type.
- Feature components may consume application DTOs directly for simple read-only views. Introduce ViewModels/input models when UI state, composition, editing, or validation warrants them. Do not mandate mapping layers or mapping libraries.
- Keep modules cohesive; avoid speculative abstractions, unnecessary wrappers, and circular dependencies.

## Example: shared grid without CRM coupling
```razor
@typeparam TItem
@foreach (var item in Items)
{
    <div @key="item">@ItemTemplate(item)</div>
}
@code {
    [Parameter, EditorRequired] public IReadOnlyList<TItem> Items { get; set; } = [];
    [Parameter, EditorRequired] public RenderFragment<TItem> ItemTemplate { get; set; } = default!;
}
```
Feature usage: `<GenericList TItem="CustomerRow" Items="rows" ItemTemplate="row => ..." />` (illustrative; supply a valid Razor fragment in real usage). Do **not** inject `ICustomerService` into `GenericList`.

## Example: business rule placement
```csharp
// Application service, not component code-behind
public Task<DiscountQuote> QuoteDiscountAsync(OrderId orderId, CancellationToken ct)
    => pricingService.QuoteAsync(orderId, ct);
```
A component may toggle `isDialogOpen` and invoke this service; it must not decide discount eligibility.

## Verify
Inspect shared-component consumers and public parameters; ensure no feature-specific imports or dependencies were introduced. Check that domain decisions are enforced by the application/domain layer. Build the consuming Razor project to catch generated C# naming conflicts.
