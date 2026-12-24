# Architecture decisions visible in the implementation

This is a record of decisions evidenced by the current source, not a claim that a formal ADR process exists.

## Separate MCP server and AI Host

The MCP server owns domain tools, resources, prompts, and MongoDB access. The AI Host owns browser-facing API authentication, provider orchestration, MCP client connection, and tool execution. This separation keeps LLM provider concerns out of the data service.

## Streamable HTTP transport

The AI Host connects to the MCP server using `StreamableHTTPClientTransport`; the server exposes the MCP handler at `/mcp`.

## Provider adapters share MCP execution

Gemini and OpenAI have separate request/response adapters but share tool discovery, schema conversion helpers, and execution services. This avoids duplicating the MCP transport and authorization logic.

## Role-based destructive actions

The signed JWT role claim establishes user/admin roles. Destructive tools are filtered from user discovery and independently rejected by the executor unless the role is admin.

## Database-backed JWT authentication

The MCP server owns the `users` and `refresh_tokens` collections. It hashes passwords, signs short-lived access JWTs, and rotates opaque refresh tokens. The AI Host verifies access JWTs and forwards auth requests to the MCP server, preserving the rule that the AI Host does not directly query MongoDB.

The frontend keeps the access token in memory and uses an HttpOnly refresh cookie. The access token is refreshed every nine minutes, before the default ten-minute access-token expiry.

## MongoDB native driver

The MCP server uses the official MongoDB Node driver and domain-specific service modules. No ODM layer is visible in the package dependencies or inspected code.

## Angular development proxy

The frontend uses a local Angular proxy for `/api` requests instead of embedding the AI Host URL in each service call.
