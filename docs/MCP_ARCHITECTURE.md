# MCP architecture

## Server composition

`mcp-server/src/mcp/server.js` creates an `McpServer` named `student-mcp-server` (version `1.0.0`) and registers:
- Student, course, and enrollment tools.
- Student and course resources.
- Student summary and course analysis prompts.

`mcp-server/src/app.js` adapts this MCP server to Express and mounts the Streamable HTTP handler at `/mcp`. The MCP server listens on port 3333 by default.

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
1. Creates a single MCP Client and connects with `StreamableHTTPClientTransport` to `MCP_SERVER_URL`.
2. Calls `listTools()` for tool discovery.
3. Removes `delete_student` and `remove_enrollment` from discovery for user-role callers.
4. Adapts each MCP input schema to OpenAI or Gemini function-tool shape, recursively removing `$schema` and `default` keys.
5. Calls `callTool()` when the model requests a function call.
6. Checks MCP `isError` and returns text content (or serialized result fallback).

The executor independently checks the caller role before executing destructive tools. This second check is intentional defense in depth; discovery filtering alone is not authorization.
