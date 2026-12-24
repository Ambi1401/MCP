# Testing and verification

## Current repository state

The inspected package manifests expose these scripts:

| Package | Script | Action |
|---|---|---|
| `mcp-client/frontend` | `npm start` | Angular dev server with API proxy |
| `mcp-client/frontend` | `npm run build` | Angular production build |
| `mcp-client/backend` | `npm start` | Start AI Host |
| `mcp-client/backend` | `npm run dev` | Start AI Host with Node watch mode |
| `mcp-server` | `npm start` | Start MCP server |
| `mcp-server` | `npm run dev` | Start MCP server with Node watch mode |

No dedicated test, lint, or type-check script was visible in the inspected package manifests.

## Suggested manual smoke test

1. Start MongoDB and verify it accepts the configured connection.
2. Start the MCP server; confirm its ready message and `GET /health` response.
3. Start the AI Host; confirm it connects to the MCP server and serves `GET /api/health`.
4. Open Angular and register a user account.
5. Verify the access token is sent to `/api/chat` and the refresh cookie is HttpOnly.
6. Wait for or trigger the nine-minute refresh and verify the access token rotates.
7. Ask for a student list and a course list; verify the results correspond to database contents.
8. Switch between Gemini and OpenAI after configuring the corresponding provider credentials.
9. With a user account, attempt a destructive operation and verify it is unavailable/blocked.
10. Sign in with the bootstrap admin account and verify destructive operations only execute when explicitly requested.
11. Stop the MCP server and verify the AI Host/provider path reports an upstream failure rather than silently fabricating data.

## Before merging changes

- Run `npm run build` in `mcp-client/frontend`.
- Start each backend package with its configured local dependencies.
- Exercise changed HTTP routes and MCP tools manually or add automated tests.
- Verify user/admin authorization for every newly added or modified tool.
- Verify JWT issuer/audience, access-token expiry, refresh-token rotation, and logout revocation.
- Update docs for changed routes, environment variables, tool schemas, collections, and startup requirements.

Do not report a check as passed unless it was actually run.
