# Architecture decisions visible in the implementation

This is a record of decisions evidenced by the current source, not a claim that a formal ADR process exists.

## Separate MCP server and AI Host

The MCP server owns domain tools, resources, prompts, and MongoDB access. The AI Host owns browser-facing API authentication, provider orchestration, MCP client connection, and tool execution. This separation keeps LLM provider concerns out of the data service.

## Streamable HTTP transport

The AI Host connects to the MCP server using `StreamableHTTPClientTransport`; the server exposes the MCP handler at `/mcp`.

## Provider adapters share MCP execution

Gemini and OpenAI have separate request/response adapters but share tool discovery, schema conversion helpers, and execution services. This avoids duplicating the MCP transport and authorization logic.

## Role-based destructive actions

Two API keys establish user/admin roles. Destructive tools are filtered from user discovery and independently rejected by the executor unless the role is admin.

## MongoDB native driver

The MCP server uses the official MongoDB Node driver and domain-specific service modules. No ODM layer is visible in the package dependencies or inspected code.

## Angular development proxy

The frontend uses a local Angular proxy for `/api` requests instead of embedding the AI Host URL in each service call.
