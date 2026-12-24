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
| `JWT_SECRET` | Yes | — | Shared JWT signing secret; minimum 32 characters |
| `JWT_EXPIRES_IN` | No | `10m` | Access-token lifetime |
| `JWT_ISSUER` | No | `student-mcp` | JWT issuer |
| `JWT_AUDIENCE` | No | `student-mcp-client` | JWT audience |
| `REFRESH_TOKEN_DAYS` | No | `7` | Refresh-token lifetime in days |
| `BCRYPT_ROUNDS` | No | `12` | bcrypt work factor |
| `BOOTSTRAP_ADMIN_EMAIL` | No | — | Optional admin account email |
| `BOOTSTRAP_ADMIN_PASSWORD` | No | — | Optional admin account password |

### `mcp-client/backend/.env`

| Variable | Required | Default | Meaning |
|---|---:|---|---|
| `PORT` | No | `3000` | AI Host HTTP port |
| `MCP_SERVER_URL` | No | `http://127.0.0.1:3333/mcp` | MCP Streamable HTTP endpoint |
| `AI_PROVIDER` | No | `gemini` | Default provider: `gemini` or `openai` |
| `JWT_SECRET` | Yes | — | Same signing secret used by the MCP server |
| `JWT_EXPIRES_IN` | No | `10m` | Access-token lifetime used for configuration consistency |
| `JWT_ISSUER` | No | `student-mcp` | Expected JWT issuer |
| `JWT_AUDIENCE` | No | `student-mcp-client` | Expected JWT audience |
| `REFRESH_COOKIE_NAME` | No | `refresh_token` | HttpOnly refresh-cookie name |
| `REFRESH_TOKEN_DAYS` | No | `7` | Refresh-cookie lifetime in days |
| `NODE_ENV` | No | `development` | Enables the secure cookie flag in production |
| `GEMINI_API_KEY` | No | — | Gemini credential; required when Gemini is selected |
| `GEMINI_MODEL` | No | `gemini-3-flash-preview` | Gemini model |
| `OPENAI_API_KEY` | No | — | OpenAI credential; required when OpenAI is selected |
| `OPENAI_MODEL` | No | `gpt-5-mini` | OpenAI model |

The environment schema validates `JWT_SECRET` as a string of at least 32 characters. Provider credentials are optional at startup and checked when that provider is invoked.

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

Open `http://localhost:4200`. Register a user account or sign in. The Angular dev server proxies `/api` to port 3000. Start the MCP server before the AI Host.

## Production status

The checked-in frontend proxy is for Angular development serving. No production hosting, reverse proxy, container, CI/CD, TLS, or cloud deployment configuration was identified in the inspected tree. Production deployment requires a separately designed frontend hosting and secure backend/MCP network topology.
