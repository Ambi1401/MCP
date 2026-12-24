# Security model

## Authentication

The MCP server owns database-backed accounts. Registration creates `user` accounts; an optional bootstrap admin can be created from environment variables.

The MCP server:
- Hashes passwords with bcrypt.
- Signs short-lived access JWTs with `JWT_SECRET`.
- Creates opaque refresh tokens and stores only their SHA-256 hashes.
- Rotates refresh tokens on every refresh and revokes them on logout.

The AI Host verifies access JWTs with `Authorization: Bearer <token>` and sets `req.auth.role` from the signed role claim. Missing, invalid, or expired tokens receive HTTP 401.

## Authorization

Destructive MCP operations are restricted:
- `delete_student`
- `remove_enrollment`

The AI Host filters these tools from discovery for user callers and checks the role again inside the tool executor. The MCP server itself does not show user identity or role authentication on its MCP transport; it is intended to be reached through the local AI Host in the current topology.

## Secrets and configuration

- Keep package-local `.env` files out of source control.
- Use the tracked `.env.example` files as templates only.
- Never commit real provider keys, JWT secrets, bootstrap admin passwords, or database credentials.
- `JWT_SECRET` must be the same value in the MCP server and AI Host environment.
- The access token stays in Angular memory. The refresh token is HttpOnly and is not readable by JavaScript.
- Passwords are sent only to the AI Host auth routes and are forwarded to the MCP server over loopback in the current topology.
- Provider API keys and MongoDB credentials belong only in backend/server environment configuration, not Angular source.

## Network exposure

Both Node server startup files bind to `127.0.0.1`. This limits the current listeners to loopback. Do not change to a public interface without designing transport authentication, TLS/reverse-proxy behavior, CORS policy, rate limiting, and deployment secret management.

## Additional hardening considerations

The following are not established as implemented in the inspected source and should be assessed before public deployment:
- Rate limiting and abuse protection.
- TLS termination and production ingress configuration.
- Origin/CORS policy for a deployed browser client.
- Authentication on the MCP server transport itself.
- Password reset and account recovery.
- Audit logging for sensitive data operations.
- Request timeouts, provider retries, and cancellation.
- Secret rotation and secure browser credential handling.
