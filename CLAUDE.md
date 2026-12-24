# Claude Code instructions

Follow the repository-wide instructions in [AGENTS.md](./AGENTS.md). Treat source code as authoritative and read the relevant architecture and execution-flow documents before making cross-layer changes.

Key constraints:
- Node.js 24+; three independent packages under `mcp-client/frontend`, `mcp-client/backend`, and `mcp-server`.
- Preserve the Angular → Express AI Host → selected LLM provider → MCP Client → MCP Server → MongoDB flow.
- Never expose credentials. Use the package-local `.env.example` templates.
- Enforce admin-only destructive MCP operations in the backend.
- Do not claim behavior is implemented unless it exists in source.
- Run checks from the affected package directory and report exactly what was/was not verified.
