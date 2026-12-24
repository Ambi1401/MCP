# Configuration and deployment

## Prerequisites

- Node.js 24 or later.
- npm compatible with the installed Node.js version.
- A reachable MongoDB instance.
- At least one configured LLM provider API key (Gemini or OpenAI).

Each of the three packages has its own `package.json` and must be installed separately.

## Environment files

Create local `.env` files from the templates.

### `mcp-server/.env`

| Variable | Required | Default | Meaning |
|---|---:|---|---|
| `MONGODB_URI` | Yes | — | MongoDB connection URI |
| `MONGODB_DB` | No | `student_management` | Database name |
| `PORT` | No | `3333` | MCP server HTTP port |

### `mcp-client/backend/.env`

| Variable | Required | Default | Meaning |
|---|---:|---|---|
| `PORT` | No | `3000` | AI Host HTTP port |
| `MCP_SERVER_URL` | No | `http://127.0.0.1:3333/mcp` | MCP Streamable HTTP endpoint |
| `AI_PROVIDER` | No | `gemini` | Default provider: `gemini` or `openai` |
| `USER_API_KEY` | Yes | — | User-role key; minimum 12 characters |
| `ADMIN_API_KEY` | Yes | — | Admin-role key; minimum 12 characters |
| `GEMINI_API_KEY` | No | — | Gemini credential; required when Gemini is selected |
| `GEMINI_MODEL` | No | `gemini-3-flash-preview` | Gemini model |
| `OPENAI_API_KEY` | No | — | OpenAI credential; required when OpenAI is selected |
| `OPENAI_MODEL` | No | `gpt-5-mini` | OpenAI model |

The environment schema validates the API keys as strings of at least 12 characters; provider credentials are optional at startup and checked when that provider is invoked.

## Install

Run in each package directory:

```powershell
cd mcp-server
npm install

cd ../mcp-client/backend
npm install

cd ../frontend
npm install
```

## Run locally

Use three terminals from the repository root.

Terminal 1:

```powershell
cd mcp-server
npm start
```

Terminal 2:

```powershell
cd mcp-client/backend
npm start
```

Terminal 3:

```powershell
cd mcp-client/frontend
npm start
```

Open `http://localhost:4200`. The Angular dev server proxies `/api` to port 3000. Start the MCP server before the AI Host.

## Production status

The checked-in frontend proxy is for Angular development serving. No production hosting, reverse proxy, container, CI/CD, TLS, or cloud deployment configuration was identified in the inspected tree. Production deployment requires a separately designed frontend hosting and secure backend/MCP network topology.
