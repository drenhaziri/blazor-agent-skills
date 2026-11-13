---
name: blazor-performance
description: Rendering efficiency, virtualization, and API/data access. Use when working on Blazor code relevant to this responsibility.
---

# Blazor Performance

## Apply when
Optimizing large lists, search, rendering, component boundaries, and backend traffic.

## Rules
- Measure or identify a concrete bottleneck before introducing complex optimizations.
- Prefer server-side pagination/filtering for large datasets; consider `Virtualize` for long visible lists when item sizing/data provider assumptions hold.
- Avoid API calls in render loops, per-row N+1 requests, and expensive expressions in markup.
- Debounce or explicitly submit high-frequency search input; cancel or reject stale responses.
- Use stable `@key` values for identity-sensitive dynamic lists.
- Cache only with explicit expiration/invalidation and tenant/user isolation.
- Avoid premature component micro-optimization that obscures code.

## Example: stable keyed list
```razor
@foreach (var product in products)
{
    <ProductRow @key="product.Id" Product="product" />
}
```
For large server-backed datasets, use a paging endpoint rather than loading every row merely to display the first page.

## Verify
Measure renders/network calls for representative data sizes; verify filters and pagination are enforced server-side.
