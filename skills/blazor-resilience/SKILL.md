---
name: blazor-resilience
description: Error handling, retry safety, and UI recovery. Use when working on Blazor code relevant to this responsibility.
---

# Blazor Resilience

## Apply when
Handling API failures, loading states, disconnected sessions, and user feedback.

## Rules
- Distinguish expected validation/business errors from unexpected failures.
- Show actionable, safe messages; never expose stack traces or secrets to end users.
- Restore buttons/loading state in `finally` after failures.
- Do not swallow exceptions or use catch-all handlers to conceal defects.
- Retry only when safe; non-idempotent mutations require explicit idempotency semantics.
- Handle cancellation as a distinct expected outcome when appropriate.
- Use error boundaries deliberately; they do not replace service-layer error handling.

## Example: restore UI state
```csharp
private async Task SaveAsync()
{
    if (saving) return;
    saving = true;
    try { await customerService.SaveAsync(input); }
    catch (ValidationException ex) { error = ex.Message; }
    finally { saving = false; }
}
```
Unexpected errors should be logged through the app's established exception-handling path; do not silently report success.

## Verify
Simulate timeout, validation failure, unauthorized response, and unexpected server error. Ensure the form remains usable.
