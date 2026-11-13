---
name: blazor-security
description: Authorization, hosting-model boundaries, and tenant isolation. Use when working on Blazor code relevant to this responsibility.
---

# Blazor Security

## Apply when
Handling authentication, authorization, browser storage, sensitive data, tenant IDs, or SSR/interactive boundaries.

## Rules
- `AuthorizeView` only controls UI visibility; enforce authorization at application/API/data boundaries.
- Treat WebAssembly code and browser inputs as untrusted. Never ship secrets or privileged credentials to the browser.
- Validate tenant/resource access server-side; never trust a tenant ID, role, or object ID solely because a component supplied it.
- Do not store per-user sensitive state in singleton/static mutable objects. Scope caches and keys to tenant/user where needed.
- Sanitize untrusted HTML before rendering with `MarkupString`; prefer plain text rendering.
- Preserve antiforgery protection for cookie-authenticated state-changing endpoints as appropriate to the hosting model.
- Distinguish Blazor Server/interactive server, WebAssembly, and static SSR behavior when choosing controls.

## Example: UI is not enforcement
```razor
<AuthorizeView Policy="CanEditOrders">
    <button @onclick="EditAsync">Edit</button>
</AuthorizeView>
```
The `EditAsync` service/API endpoint must **also** authorize the current principal for the specific order and tenant. Hiding the button alone is insufficient.

## Verify
Test unauthorized direct API calls, cross-tenant IDs, forged form values, and disconnected/reconnected sessions where relevant.
