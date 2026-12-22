# MCP student assistant

Node.js 24 project with an Angular chat client, an Express AI Host/MCP client, and a separate Express MCP server backed by MongoDB.

## Structure

- `mcp-client/frontend`: Angular chat interface, provider selector, and API key entry.
- `mcp-client/backend`: Express AI Host, Gemini/OpenAI provider adapters, API-key auth, and MCP tool discovery/execution.
- `mcp-server`: independent Streamable HTTP MCP server exposing student, course, and enrollment tools plus resources and prompts.

## Configure

1. Start MongoDB and set `MONGODB_URI` / `MONGODB_DB` in `mcp-server/.env`.
2. Set provider API credentials and unique `USER_API_KEY` / `ADMIN_API_KEY` values in `mcp-client/backend/.env`. Copy `.env.example` if needed.
3. Keep `.env` files local; they are ignored by Git.

## Run

Open three terminals in the project root:

```powershell
cd mcp-server
npm start
```

```powershell
cd mcp-client/backend
npm start
```

```powershell
cd mcp-client/frontend
npm start
```

Open `http://localhost:4200`. Enter the user or admin key configured in `mcp-client/backend/.env`. Use the admin key for deletion operations. The frontend proxies `/api` to port 3000; the AI Host connects to the MCP server on port 3333.

Each folder has its own `package.json`; run `npm install` there before first start. The MCP server must start before the AI Host.
