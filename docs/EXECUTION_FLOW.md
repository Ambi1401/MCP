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
  participant Auth as API-key middleware
  participant P as Gemini/OpenAI
  participant M as MCP Server
  participant D as MongoDB
  U->>A: Enter question, API key, provider
  A->>H: POST /api/chat + x-api-key
  H->>Auth: Validate key and assign role
  Auth-->>H: user/admin role
  H->>P: Send question and discovered tools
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

## 3. Frontend behavior

- The chat page blocks sending if the question is blank, the API key is blank, or a request is already in progress.
- It appends the user message before sending and clears the question field.
- On success, it appends the returned answer.
- On failure, it displays a user-facing message; a 401 gets a specific invalid-key message and a network failure suggests checking the AI Host and proxy.
- The provider and API key are held by the frontend AuthService in signals; this service is in-memory state.

## 4. AI Host behavior

- `POST /api/chat` passes through API-key authentication.
- Controller requires a non-empty string question up to 2,000 characters.
- Provider selection comes from the request body or configured default.
- Provider adapter discovers MCP tools for the caller's role and sends them to the selected model.
- Each adapter handles function calls in a loop capped at five rounds. Calls within a returned batch are executed concurrently.
- Tool errors are sent back to the model as function results; provider configuration and unsupported-provider errors map to HTTP 400, other failures to 502.

## 5. MCP server behavior

The MCP server routes tool calls to the registered tool handlers. Tool handlers validate arguments through Zod and delegate persistence to domain services. Student and course resources read up to 100 records. Prompt handlers return prompt messages that instruct the model to read the relevant resource.
