---
name: blazor-accessibility
description: Accessible components, keyboard interaction, focus, and semantic UI. Use when creating or changing forms, dialogs, grids, menus, navigation, loading states, or custom interactive controls.
---

# Blazor Accessibility

## Apply when
Creating or changing forms, dialogs, grids, menus, navigation, loading states, or custom interactive controls.

## Rules
- Prefer native semantic HTML controls over clickable `div` elements and unnecessary ARIA.
- Ensure interactive features work by keyboard and expose visible focus.
- Associate labels, descriptions, and validation errors with inputs; do not communicate status by color alone.
- Manage focus when opening/closing dialogs and after validation or navigation where appropriate.
- Use meaningful loading and error announcements; avoid excessive live-region chatter.
- Do not break screen-reader names, tab order, or contrast while refactoring shared UI.
## Example
```razor
<label for="customer-name">Customer name</label>
<input id="customer-name" @bind="name" aria-describedby="customer-help" />
<small id="customer-help">Use the name shown on invoices.</small>
@code { private string name = ""; }
```
Use a native `<button>` for actions instead of a clickable `<div>` that needs manual keyboard semantics.

## Verify
Check keyboard-only navigation, labels and errors, focus restoration, and automated accessibility checks where available.
