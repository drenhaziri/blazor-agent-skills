---
name: blazor-project-setup
description: New Blazor project setup, hosting model decisions, and configuration. Use when scaffolding or restructuring a Blazor application, choosing render modes, authentication, or client/server project boundaries.
---

# Blazor Project Setup

## Apply when
Scaffolding or restructuring a Blazor application, choosing render modes, authentication, or client/server project boundaries.

## Rules
- Inspect the installed .NET SDK and current `dotnet new blazor --help` options rather than assuming template flags.
- Decide whether pages need static SSR, interactive server, WebAssembly, or Auto based on deployment and interactivity requirements.
- Keep secrets and privileged data access on the server; never ship server-only services in a WebAssembly client.
- Choose authentication and authorization boundaries before wiring protected routes and APIs; `AuthorizeView` is not enforcement.
- Avoid extra projects, generic repositories, mapping frameworks, or UI libraries without concrete needs.
- Prefer built-in project templates and maintain their supported conventions unless requirements justify deviations.
## Example
```sh
dotnet --info
dotnet new blazor --help
# Choose template flags only after checking SDK-supported options.
dotnet new blazor -n SampleApp
```
For an existing repository, inspect `.sln`, `.csproj`, `Program.cs`, and `Routes.razor` before adding a new client or server project.

## Verify
Run `dotnet restore`, `dotnet build`, and a smoke test of the chosen render mode and auth boundary.
