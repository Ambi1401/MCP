# Architecture

## System overview

The application is split into three independently installed Node.js packages:

1. **Angular frontend** (`mcp-client/frontend`) renders the student-assistant chat UI, collects login/register details and a provider choice, and sends chat requests to the AI Host through the Angular development proxy.
2. **Express AI Host / MCP client** (`mcp-client/backend`) verifies JWT access tokens, proxies database-backed login/register/refresh/logout requests, chooses Gemini or OpenAI, discovers available MCP tools, converts their schemas to provider-specific function tools, and executes model-requested tools through an MCP client.
3. **Express MCP server** (`mcp-server`) exposes the MCP protocol over Streamable HTTP, owns account/password/refresh-token storage, and implements student, course, and enrollment operations against MongoDB.

## Runtime topology

```mermaid
flowchart LR
  UI[Angular UI :4200] -->|/api via dev proxy| HOST[Express AI Host :3000]
  HOST -->|provider API| LLM[Gemini or OpenAI]
  HOST -->|auth HTTP| MCP
  HOST -->|Streamable HTTP /mcp| MCP[MCP Server :3333]
  MCP --> DB[(MongoDB)]
```

The ports shown are defaults from the checked-in configuration. Both Express servers bind to `127.0.0.1` in their startup files. The frontend proxy targets `http://127.0.0.1:3000`.

## Component responsibilities

### Frontend
- Standalone Angular chat page and focused input, response, and provider-selector components.
- Standalone login page at `/` and `/auth`, with a separate `/register` route; authenticated users are routed to `/chat`.
- `AuthService` holds the access token, current user, provider, and refresh timer in Angular signals.
- `jwtInterceptor` adds `Authorization: Bearer <token>` to authenticated requests.
- Login/register/refresh/logout calls use the AI Host auth routes and a refresh-token HttpOnly cookie.
- `AiService` posts to `/api/chat`.

### AI Host
- Express app exposes health and chat routes.
- Zod validates environment configuration at startup.
- JWT middleware verifies signed access tokens and maps `role` claims to `user` or `admin`.
- Auth controller proxies register/login/refresh/logout to the MCP server and manages the refresh cookie.
- Provider adapters run bounded function-call loops and return a text answer.
- MCP modules manage a singleton connection, tool discovery, provider schema conversion, and tool execution.

### MCP server
- Startup connects to MongoDB and creates indexes before listening.
- MCP server registration composes tools, resources, and prompts.
- Express adapter exposes the MCP handler at `/mcp` and a health route.
- Dedicated auth routes issue access tokens and rotate refresh tokens.
- Domain services own MongoDB query and mutation logic.

## Dependency and startup order

MongoDB → MCP server → AI Host → Angular frontend. The AI Host connects to the MCP server during its own startup and will not begin listening if that initial connection fails.

## Scope boundaries

The MCP server does not call an LLM. The AI Host does not directly query MongoDB. The Angular frontend does not call Gemini, OpenAI, or the MCP server directly. The MCP server remains the MongoDB owner for both student data and authentication data.
