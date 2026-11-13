---
name: blazor-async
description: Cancellation, concurrency, and asynchronous UI operations. Use when working on Blazor code relevant to this responsibility.
---

# Blazor Async

## Apply when
Implementing async event handlers, searches, submissions, and data loading.

## Rules
- Prefer `async Task` handlers; avoid `async void` except required .NET event signatures with explicit error handling.
- Never block with `.Result` or `.Wait()`.
- Cancel superseded requests and guard against stale results; cancellation alone does not guarantee responses arrive in order.
- Disable or deduplicate duplicate submissions when appropriate. Protect non-idempotent server operations with server-side idempotency when retries are possible.
- Do not share a non-thread-safe `DbContext` across concurrent work. Respect Blazor Server circuit and DI lifetimes.
- Do not launch unowned fire-and-forget tasks.

## Example: latest-request-wins
```csharp
private int requestVersion;
private async Task SearchAsync(string term)
{
    var version = ++requestVersion;
    var results = await searchService.FindAsync(term);
    if (version != requestVersion) return;
    items = results;
}
```
For disposal-safe implementations, also use a component-owned cancellation token and handle cancellation as expected control flow.

## Verify
Test rapid successive input, double clicks, navigation away, cancellation, and API failures.
