# AI coding-agent guide

## Project
This repository is a Node.js 24+ student-assistant application with three independently installed packages:
- `mcp-client/frontend`: Angular chat UI.
- `mcp-client/backend`: Express AI Host that calls Gemini or OpenAI and acts as an MCP client.
- `mcp-server`: Express-hosted MCP server backed by MongoDB.

## First-read order
1. `README.md` — setup and run commands.
2. `docs/ARCHITECTURE.md` — system boundaries and dependencies.
3. `docs/PROJECT_STRUCTURE.md` — source map.
4. `docs/EXECUTION_FLOW.md` — request and tool-call lifecycle.
5. Read the domain-specific document relevant to the task.

## Guardrails
- Treat source code as authoritative. If documentation and implementation differ, verify the code and update the documentation in the same change.
- Do not invent routes, tools, schemas, environment variables, or runtime behavior.
- Preserve the three-package separation and the MCP boundary unless the task explicitly requires an architectural change.
- Do not put API keys, MongoDB credentials, or real environment values in source control. Use the existing `.env.example` files as templates.
- Keep provider-specific code in `mcp-client/backend/src/services/providers/`; keep MCP transport/discovery/execution concerns in `src/services/mcp/`.
- Keep reusable Angular component templates and styles in adjacent `.html` and `.scss` files; do not add inline component templates or styles.
- Keep Angular `HttpClient` flows as Observables and use `subscribe()` in components when the caller handles results reactively; avoid converting them to Promises unless a Promise-based API requires it.
- Enforce authorization in the backend. User role must not execute destructive tools; admin role is required for `delete_student` and `remove_enrollment`.
- Validate input at boundaries with the existing Zod schemas and preserve bounded request/tool limits.
- Do not modify generated lockfiles unless dependencies change intentionally.
- Each package has its own `package.json`; install and run commands from that package directory.
- Start MongoDB, then `mcp-server`, then `mcp-client/backend`, then the Angular frontend.
- Bind local services to loopback as currently implemented unless deployment requirements are deliberately changed.
- Avoid logging secrets or user-supplied API keys.

## Change workflow
1. Inspect the relevant implementation and tests before editing.
2. Trace frontend → AI Host → provider → MCP client → MCP server → service → MongoDB where applicable.
3. Make the smallest coherent change.
4. Review every page in `docs/` for impact whenever code, configuration, dependencies, routes, tools, schemas, runtime behavior, or setup changes. Update every affected page in the same change; if none apply, keep docs as-is.
5. Keep `README.md`, `AGENTS.md`, `CLAUDE.md`, and `.github/copilot-instructions.md` consistent when project-wide setup or development rules change.
6. Run the relevant package build/test commands (see `docs/TESTING.md`).
7. Update affected docs and call out checks that could not be run.

Documentation is part of each development change. Before finishing, compare
the implementation with the docs index and relevant pages, and do not leave
stale claims about the source behavior.

## Documentation map
See `docs/PROJECT_STRUCTURE.md` for the complete source map and `docs/README.md` for the documentation index.
