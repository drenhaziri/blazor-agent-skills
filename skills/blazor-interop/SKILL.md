---
name: blazor-interop
description: JavaScript interop, DOM ownership, and resource cleanup. Use when working on Blazor code relevant to this responsibility.
---

# Blazor Interop

## Apply when
Using JS libraries, browser APIs, DOM manipulation, or JS modules.

## Rules
- Prefer native Blazor bindings/events when adequate.
- Use JS interop only after interactive rendering is available; prerendered components cannot call browser APIs.
- Keep JS integration behind cohesive, minimal boundaries when reused.
- Do not have JS mutate DOM subtrees that Blazor actively owns without a carefully defined integration boundary.
- Dispose `IJSObjectReference`/`DotNetObjectReference` and detach JS listeners; handle server-disconnect exceptions during cleanup where applicable.
- Never duplicate domain rules in JavaScript.

## Example: module lifecycle
```csharp
private IJSObjectReference? module;
protected override async Task OnAfterRenderAsync(bool firstRender)
{
    if (firstRender)
        module = await JS.InvokeAsync<IJSObjectReference>("import", "./js/chart.js");
}
public async ValueTask DisposeAsync()
{
    if (module is not null)
    {
        try { await module.DisposeAsync(); }
        catch (JSDisconnectedException) { /* Expected during server disconnect */ }
    }
}
```
This example assumes `@implements IAsyncDisposable` and an injected `IJSRuntime JS`.

## Verify
Test prerender, repeated mount/unmount, navigation, and circuit disconnect for interactive server apps.
