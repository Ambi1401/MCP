# HTTP API

This document covers the HTTP endpoints visible in the current source. MCP protocol methods are described in [MCP architecture](./MCP_ARCHITECTURE.md).

## AI Host — default port 3000

### GET `/api/health`

No authentication middleware is applied to this route.

Success response:

```json
{ "ok": true }
```

### POST `/api/auth/register`

Creates a database-backed account with role `user`.

```json
{
  "email": "student@example.com",
  "password": "minimum-8-chars",
  "name": "Student User"
}
```

Success returns `{ accessToken, user }`. The refresh token is set as an HttpOnly cookie.

### POST `/api/auth/login`

Authenticates a database-backed account.

```json
{
  "email": "student@example.com",
  "password": "minimum-8-chars"
}
```

Success returns `{ accessToken, user }`. The refresh token is set as an HttpOnly cookie.

### POST `/api/auth/refresh`

Uses the HttpOnly refresh cookie to rotate the refresh token and return a new access token.

### POST `/api/auth/logout`

Revokes the refresh token from the cookie and clears it.

### POST `/api/chat`

Requires `Authorization: Bearer <access-token>`. The JWT role claim is either `user` or `admin`.

Request:

```json
{
  "question": "List the first 10 students",
  "provider": "gemini"
}
```

- `question`: required string, trimmed by the controller, non-empty, maximum 2,000 characters.
- `provider`: optional; supported values are `gemini` and `openai`. If omitted, `AI_PROVIDER` is used.
- Header: `Authorization: Bearer <access-token>`.

Success response:

```json
{
  "provider": "gemini",
  "answer": "..."
}
```

Error responses:
- 400: invalid question, provider configuration missing, or unsupported provider.
- 401: invalid, expired, or missing access token.
- 502: provider, MCP, or other upstream execution failure. Controller includes a `requestId` for logged failures.

## MCP server — default port 3333

### GET `/health`

No authentication middleware is registered on this route.

Success response:

```json
{ "ok": true }
```

### POST `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`

The MCP server exposes these database-backed auth endpoints for the AI Host. They are not MCP protocol methods. The AI Host forwards browser requests to them and manages the HttpOnly refresh cookie.

### `/mcp`

The MCP Streamable HTTP handler is mounted for all HTTP methods at `/mcp`. Clients should use the MCP SDK transport rather than treating this as a conventional REST resource.

## Frontend development proxy

Angular's `proxy.conf.json` forwards `/api` requests to `http://127.0.0.1:3000`. This proxy is configured in the frontend `start` script; it is not a production reverse-proxy configuration.
