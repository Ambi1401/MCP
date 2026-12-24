# HTTP API

This document covers the HTTP endpoints visible in the current source. MCP protocol methods are described in [MCP architecture](./MCP_ARCHITECTURE.md).

## AI Host — default port 3000

### GET `/api/health`

No authentication middleware is applied to this route.

Success response:

```json
{ "ok": true }
```

### POST `/api/chat`

Requires a valid `x-api-key` header. The key is mapped to either the `user` or `admin` role.

Request:

```json
{
  "question": "List the first 10 students",
  "provider": "gemini"
}
```

- `question`: required string, trimmed by the controller, non-empty, maximum 2,000 characters.
- `provider`: optional; supported values are `gemini` and `openai`. If omitted, `AI_PROVIDER` is used.
- Header: `x-api-key: <configured user or admin key>`.

Success response:

```json
{
  "provider": "gemini",
  "answer": "..."
}
```

Error responses:
- 400: invalid question, provider configuration missing, or unsupported provider.
- 401: invalid or missing API key.
- 502: provider, MCP, or other upstream execution failure. Controller includes a `requestId` for logged failures.

## MCP server — default port 3333

### GET `/health`

No authentication middleware is registered on this route.

Success response:

```json
{ "ok": true }
```

### `/mcp`

The MCP Streamable HTTP handler is mounted for all HTTP methods at `/mcp`. Clients should use the MCP SDK transport rather than treating this as a conventional REST resource.

## Frontend development proxy

Angular's `proxy.conf.json` forwards `/api` requests to `http://127.0.0.1:3000`. This proxy is configured in the frontend `start` script; it is not a production reverse-proxy configuration.
