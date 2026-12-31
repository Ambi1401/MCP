# MCP architecture

## Server composition

`mcp-server/src/mcp/server.js` creates an `McpServer` named `student-mcp-server` (version `1.0.0`) and registers:
- Student, course, and enrollment tools.
- Student and course resources.
- Student summary and course analysis prompts.

`mcp-server/src/app.js` adapts this MCP server to Express and mounts the Streamable HTTP handler at `/mcp`. The MCP server listens on port 3333 by default.

The same MCP server also exposes dedicated auth HTTP routes (`/auth/register`, `/auth/login`, `/auth/refresh`, and `/auth/logout`). These routes are separate from MCP protocol methods and are called by the AI Host.

## Registered tools

| Tool | Purpose | Role restriction in AI Host |
|---|---|---|
| `list_students` | Search students by name/course/course ID with a limit | user/admin |
| `get_student` | Fetch student by ID | user/admin |
| `create_student` | Create student | user/admin |
| `update_student` | Update student fields | user/admin |
| `delete_student` | Delete student by ID | admin only |
| `list_courses` | List/search courses | user/admin |
| `get_course` | Fetch course by ID | user/admin |
| `create_course` | Create course | user/admin |
| `list_enrollments` | List enrollments by student/course | user/admin |
| `enroll_student` | Create enrollment | user/admin |
| `remove_enrollment` | Remove enrollment | admin only |

Input validation is defined alongside each tool in `mcp-server/src/tools/` using Zod. Tool handlers delegate to domain services.

## Resources

| Resource name | URI | Content |
|---|---|---|
| `students` | `students://all` | Up to 100 student documents as JSON |
| `courses` | `courses://all` | Up to 100 course documents as JSON |

## Prompts

| Prompt | Optional argument | Prompt intent |
|---|---|---|
| `student_summary` | `courseId` | Read `students://all` and summarize students, optionally for a course |
| `course_analysis` | `courseId` | Read `courses://all` and analyze course/enrollment information |

The prompt text asks the model to read a resource; the prompt handler itself does not perform the analysis or query the enrollment collection.

## AI Host MCP client

The AI Host:
1. Verifies the JWT access token on `/api/chat`.
2. Creates a single MCP Client and connects with `StreamableHTTPClientTransport` to `MCP_SERVER_URL`.
3. Calls `listTools()` for tool discovery.
4. Removes `delete_student` and `remove_enrollment` from discovery for user-role callers.
5. For broad requests about all, every, or 100 students or courses, calls `listResources()` and `readResource()` for the matching resource and includes its contents as model context.
6. Omits the equivalent list/get tools when their data is supplied by a resource. Course enrollment ranking questions get `list_courses` and `list_enrollments`, without the single-course `get_course` tool.
7. Selects remaining relevant tools from the question's domain and action. If no domain is recognized, it keeps the full role-allowed list.
8. Adapts each selected MCP input schema to OpenAI or Gemini function-tool shape, recursively removing `$schema` and `default` keys.
9. Calls `callTool()` when the model requests a function call.
10. Checks MCP `isError` and returns text content (or serialized result fallback).

The AI Host forwards auth HTTP requests to the MCP server, but it does not directly access MongoDB. The MCP server owns password hashing, JWT issuance, refresh-token storage, and refresh-token rotation.

The executor independently checks the caller role before executing destructive tools. This second check is intentional defense in depth; discovery filtering alone is not authorization.
