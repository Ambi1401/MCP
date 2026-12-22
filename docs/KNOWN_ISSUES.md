# Known issues and verification gaps

These are observations and items that need validation, not necessarily confirmed production defects.

## Implementation observations

- The AI Host starts only after its initial MCP connection succeeds; there is no reconnect loop visible in the connection module.
- Provider function-call execution is bounded to five rounds. Requests exceeding that loop fail with a tool-call-limit error.
- Tool calls within one model response execute concurrently. If a model emits dependent operations in the same batch, ordering is not guaranteed.
- The MCP server transport has no application-level authentication middleware visible in the current source. Both services bind to loopback, but this must be revisited if they are deployed on separate hosts or exposed beyond localhost.
- The frontend stores the entered API key in an in-memory Angular signal. Persistence and secure credential vault behavior are not implemented in the inspected service.
- The project exposes development scripts and a frontend build script, but no automated test/lint scripts were visible in the inspected package manifests.
- The prompt handlers generate instructions that reference resources; they do not themselves perform database analysis.
- Student/course/enrollment services do not visibly validate referential integrity across collections.
- The student list service supports both course text and course ID field conventions; confirm real dataset shape before changing the model.

## Items to verify

- Confirm the provider SDK model identifiers and API compatibility against the provider accounts used for runtime testing.
- Verify exact frontend API-key entry and role UX in the HTML templates, including whether the UI clearly communicates admin privileges.
- Verify behavior when MongoDB or the MCP server becomes unavailable after startup.
- Add automated tests for auth timing-safe comparison, tool-role enforcement, tool input validation, and provider function-call loops.
- Define production CORS, TLS, rate limiting, monitoring, and MCP transport authentication before remote deployment.
- Validate that `.gitignore` covers every local `.env` file and that no credentials were committed historically.
