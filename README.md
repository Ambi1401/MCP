# MCP student assistant

Node.js 24 project with an Angular chat client, an Express AI Host/MCP client, and a separate Express MCP server backed by MongoDB.

## Structure

- `mcp-client/frontend`: Angular chat interface, provider selector, and JWT login/register flow.
- `mcp-client/backend`: Express AI Host, Gemini/OpenAI provider adapters, JWT verification, auth proxying, and MCP tool discovery/execution.
- `mcp-server`: independent Streamable HTTP MCP server exposing student, course, and enrollment tools plus resources and prompts.
- `docs/`: architecture, execution flow, API, database, MCP, AI, security, deployment, and testing documentation.

## Documentation for AI coding assistants

Start with [AGENTS.md](./AGENTS.md). Claude Code instructions are in [CLAUDE.md](./CLAUDE.md), and GitHub Copilot instructions are in [.github/copilot-instructions.md](./.github/copilot-instructions.md). The full documentation index is [docs/README.md](./docs/README.md).

## Configure

1. Start MongoDB and set `MONGODB_URI` / `MONGODB_DB` in `mcp-server/.env`.
2. Set the same `JWT_SECRET` in `mcp-server/.env` and `mcp-client/backend/.env`. Copy `.env.example` files if needed.
3. Set provider API credentials in `mcp-client/backend/.env`.
4. Optionally set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in `mcp-server/.env` to create an admin account.
3. Keep `.env` files local; they are ignored by Git.

## Run

Open three terminals from the project root:

```powershell
cd mcp-server
npm install
npm start
```

```powershell
cd mcp-client/backend
npm install
npm start
```

```powershell
cd mcp-client/frontend
npm install
npm start
```

Open `http://localhost:4200`. Register a user account or sign in with the bootstrap admin account. The frontend receives a short-lived access token and stores the refresh token in an HttpOnly cookie. The frontend proxies `/api` to port 3000; the AI Host connects to the MCP server on port 3333.

The MCP server must start before the AI Host.
