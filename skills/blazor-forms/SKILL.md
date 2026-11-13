---
name: blazor-forms
description: Form models, validation, submissions, and unsaved changes. Use when working on Blazor code relevant to this responsibility.
---

# Blazor Forms

## Apply when
Building forms, validation, editing, and submission flows.

## Rules
- Use a dedicated input model when editing state must be independent of fetched data, when fields are UI-specific, or when cancellation must discard changes.
- Keep domain/business validation authoritative in application/domain services and server endpoints. UI validation is usability, not security.
- Avoid mutating fetched objects before save when cancellation/revert is expected.
- Represent pending, success, field errors, and server failures explicitly; avoid silent loss of user input.
- Prevent duplicate submissions in the UI and enforce appropriate server-side concurrency/idempotency.
- Shared form controls should expose value/change/validation contracts, not submit domain transactions.

## Example: editable form model
```csharp
public sealed class CustomerEditInput
{
    [Required] public string Name { get; set; } = "";
}
// Copy from the application DTO before editing, rather than binding directly
// to a shared mutable cached object.
```
```razor
<EditForm Model="input" OnValidSubmit="SaveAsync">
    <DataAnnotationsValidator />
    <InputText @bind-Value="input.Name" />
    <ValidationMessage For="() => input.Name" />
    <button disabled="@saving">Save</button>
</EditForm>
```
`SaveAsync` calls an application service and handles server-side validation failures; the component does not decide business eligibility.

## Verify
Test invalid fields, server rejection, duplicate submit, cancellation, and unsaved-change handling.
