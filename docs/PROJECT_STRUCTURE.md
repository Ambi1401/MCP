# Project structure

## Repository root

- `README.md`: project overview and local setup.
- `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`: coding-agent guidance.
- `docs/`: architecture and operational documentation.
- `mcp-client/`: frontend and AI Host packages.
- `mcp-server/`: standalone MCP server package.
- `MCP code flow walkthrough.pdf`: supplementary walkthrough supplied in the repository.

## Angular frontend — `mcp-client/frontend`

- `package.json`: Angular scripts and dependencies.
- `proxy.conf.json`: forwards `/api` to the AI Host on port 3000 during `ng serve`.
- `src/main.ts`, `src/app/app.config.ts`, `src/app/app.routes.ts`: application bootstrap and routing.
- `src/app/app.component.ts`: root `RouterOutlet` that renders the active route.
- `src/app/features/chat/pages/`: chat page component, template, and styles.
- `src/app/features/auth/pages/`: standalone login/register page, template, and styles.
- `src/app/features/chat/components/chat-input/`: question entry UI with separate `.ts`, `.html`, and `.scss` files.
- `src/app/features/chat/components/chat-response/`: response rendering UI with separate `.ts`, `.html`, and `.scss` files.
- `src/app/features/chat/components/provider-selector/`: Gemini/OpenAI selector with separate `.ts`, `.html`, and `.scss` files.
- `src/app/core/services/ai.service.ts`: HTTP client for `POST /api/chat`.
- `src/app/core/services/auth.service.ts`: JWT access-token, current-user, provider, and refresh timer state.
- `src/app/core/interceptors/jwt.interceptor.ts`: adds the Bearer token.
- `src/app/shared/chat-message.ts`: chat message type.

## AI Host — `mcp-client/backend`

- `server.js`: loads environment, establishes MCP connection, starts HTTP listener, and closes MCP connection on shutdown.
- `src/app.js`: Express middleware, health route, and API router.
- `src/config/env.js`: Zod environment schema.
- `src/routes/ai.routes.js`: chat route wiring.
- `src/middleware/auth.js`: JWT verification and role assignment.
- `src/services/auth-client.service.js`: forwards auth requests to the MCP server.
- `src/controllers/auth.controller.js`: manages login/register/refresh/logout and the refresh cookie.
- `src/routes/auth.routes.js`: AI Host auth endpoints.
- `src/controllers/ai.controller.js`: validates chat payload and maps errors to HTTP responses.
- `src/services/ai.service.js`: provider selection.
- `src/services/providers/gemini.service.js`, `openai.service.js`: LLM calls and function-call loops.
- `src/services/mcp/mcp.connection.js`: singleton Streamable HTTP MCP connection.
- `mcp.discovery.js`: discovers tools and filters destructive tools for users.
- `mcp.resource-reader.js`: reads student/course resources for broad collection requests and formats them as model context.
- `mcp.tool-adapter.js`: converts MCP input schemas to provider formats.
- `mcp.tool-executor.js`: role-aware MCP tool execution.

## MCP server — `mcp-server`

- `server.js`: connects database, starts Express, and closes MongoDB on shutdown.
- `src/app.js`: MCP Express adapter and health route.
- `src/config/env.js`, `database.js`: configuration, MongoDB connection, indexes, and collection access.
- `src/services/auth.service.js`: password hashing, JWT issuance, refresh-token rotation, and bootstrap admin creation.
- `src/routes/auth.routes.js`: database-backed auth HTTP endpoints.
- `src/mcp/server.js`: creates MCP server and registers capabilities.
- `src/tools/`: student, course, and enrollment tool definitions and Zod input schemas.
- `src/services/`: MongoDB domain operations.
- `src/resources/`: student and course JSON resources.
- `src/prompts/`: student summary and course analysis prompts.

The descriptions above reflect files present in the repository tree; consult source for exact contracts.
