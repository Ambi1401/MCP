# Execution flow

## 1. Startup sequence

1. Start MongoDB.
2. Run `mcp-server/server.js`: parse `mcp-server/.env`, connect to MongoDB, create collection indexes, then listen on `127.0.0.1:3333`.
3. Run `mcp-client/backend/server.js`: parse its environment, connect an MCP Client to `MCP_SERVER_URL`, then listen on `127.0.0.1:3000`.
4. Run Angular with its development proxy on port 4200.

The AI Host establishes its MCP connection before opening its HTTP listener. A missing or unavailable MCP server therefore prevents successful AI Host startup.

## 2. Chat request

```mermaid
sequenceDiagram
  participant U as User
  participant A as Angular
  participant H as AI Host
  participant Auth as JWT middleware
  participant P as Gemini/OpenAI
  participant M as MCP Server
  participant D as MongoDB
  U->>A: Enter question, access token, provider
  A->>H: POST /api/chat + Bearer access token
  H->>Auth: Verify JWT and assign role
  Auth-->>H: user/admin role
  H->>P: Send question, relevant role-allowed tools, and selected resource context
  P-->>H: Text or function calls
  opt Function calls requested
    H->>M: callTool(name, arguments)
    M->>D: Domain service query/mutation
    D-->>M: Data/result
    M-->>H: MCP tool result
    H->>P: Function result(s)
    P-->>H: Final text or another function call
  end
  H-->>A: { provider, answer }
  A-->>U: Append assistant message
```

## 2.1 Auth request flow

1. The Angular login/register form sends `POST /api/auth/login` or `POST /api/auth/register`.
2. The AI Host forwards the request to the MCP server auth route.
3. The MCP server checks the MongoDB `users` collection, hashes or verifies the password, and creates an access token plus an opaque refresh token.
4. The AI Host stores the refresh token in an HttpOnly cookie and returns the access token/current user to Angular.
5. Angular keeps the access token in memory and sends it as `Authorization: Bearer <token>`.
6. Every nine minutes, Angular calls `POST /api/auth/refresh`; the AI Host forwards the HttpOnly refresh token to the MCP server, which rotates the refresh token and returns a new access token.
7. Logout revokes the refresh token and clears the cookie.

## 3. Frontend behavior

- The chat page blocks sending if the question is blank, the access token is absent, or a request is already in progress.
- It appends the user message before sending and clears the question field.
- On success, it appends the returned answer.
- On failure, it displays a user-facing message; a 401 gets a session-expired message and a network failure suggests checking the AI Host and proxy.
- The access token and current user are held by the frontend AuthService in signals. The refresh token is HttpOnly and is not readable by Angular.
- The `/` and `/auth` pages handle login, while `/register` handles account creation. Successful authentication navigates to `/chat`; an invalid or expired session navigates back to `/auth`.

## 4. AI Host behavior

- `POST /api/chat` passes through JWT authentication.
- Controller requires a non-empty string question up to 2,000 characters.
- Provider selection comes from the request body or configured default.
- Provider adapter discovers MCP tools for the caller's role, narrows them by question domain and action, and sends the relevant tools to the selected model. For broad requests about all, every, or 100 students or courses, it reads the matching MCP resource, passes its content as context, and omits the equivalent list/get tools. If no tool domain is recognized, it sends the full role-allowed list.
- Each adapter handles function calls in a loop capped at five rounds. Calls within a returned batch are executed concurrently.
- Tool errors are sent back to the model as function results; provider configuration and unsupported-provider errors map to HTTP 400, other failures to 502.

## 5. MCP server behavior

The MCP server routes tool calls to the registered tool handlers. Tool handlers validate arguments through Zod and delegate persistence to domain services. Student and course resources read up to 100 records. Prompt handlers return prompt messages that instruct the model to read the relevant resource.
