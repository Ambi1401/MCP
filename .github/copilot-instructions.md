# GitHub Copilot instructions

Read [AGENTS.md](../AGENTS.md) first. For architecture and source locations, consult [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) and [docs/PROJECT_STRUCTURE.md](../docs/PROJECT_STRUCTURE.md).

Project conventions:
- Node.js 24+ with ES modules in both backend packages.
- Angular standalone components and signals in the frontend.
- Express 5 for the AI Host and MCP HTTP server.
- MongoDB access is centralized through `mcp-server/src/config/database.js` and domain services.
- MCP tools are registered in `mcp-server/src/tools/`; resources and prompts are registered separately.
- Provider adapters are in `mcp-client/backend/src/services/providers/`.
- MCP client connection, discovery, schema adaptation, and execution are separated under `mcp-client/backend/src/services/mcp/`.
- Preserve Zod validation, role checks, and bounded tool-call loops.
- Never add secrets or real environment values to tracked files.
- Update documentation when behavior, configuration, tools, or routes change.
