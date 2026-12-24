# Security model

## Authentication

The AI Host chat route uses an API key in the `x-api-key` request header. Two configured values map to roles:
- `USER_API_KEY` → `user`
- `ADMIN_API_KEY` → `admin`

The middleware compares keys using `timingSafeEqual` after checking equal buffer lengths. Missing or invalid keys receive HTTP 401.

## Authorization

Destructive MCP operations are restricted:
- `delete_student`
- `remove_enrollment`

The AI Host filters these tools from discovery for user callers and checks the role again inside the tool executor. The MCP server itself does not show user identity or role authentication on its HTTP transport; it is intended to be reached through the local AI Host in the current topology.

## Secrets and configuration

- Keep package-local `.env` files out of source control.
- Use the tracked `.env.example` files as templates only.
- Never commit real provider keys, user/admin API keys, or database credentials.
- The frontend sends the user-entered API key to the AI Host. Treat it as a credential and avoid logging or persisting it unnecessarily.
- Provider API keys and MongoDB credentials belong only in backend/server environment configuration, not Angular source.

## Network exposure

Both Node server startup files bind to `127.0.0.1`. This limits the current listeners to loopback. Do not change to a public interface without designing transport authentication, TLS/reverse-proxy behavior, CORS policy, rate limiting, and deployment secret management.

## Additional hardening considerations

The following are not established as implemented in the inspected source and should be assessed before public deployment:
- Rate limiting and abuse protection.
- TLS termination and production ingress configuration.
- Origin/CORS policy for a deployed browser client.
- Authentication on the MCP server transport itself.
- Audit logging for sensitive data operations.
- Request timeouts, provider retries, and cancellation.
- Secret rotation and secure browser credential handling.
