# MongoDB data model

## Connection

MongoDB connection and collection access are centralized in `mcp-server/src/config/database.js`. Database name defaults to `student_management`; connection URI is required.

At startup, the application creates the following indexes:

| Collection | Index | Constraint |
|---|---|---|
| `students` | `{ id: 1 }` | Unique, partial when `id` exists |
| `courses` | `{ id: 1 }` | Unique, partial when `id` is a string |
| `enrollments` | `{ studentId: 1, courseId: 1 }` | Unique, partial when both values are strings |
| `users` | `{ email: 1 }` | Unique |
| `refresh_tokens` | `{ tokenHash: 1 }` | Unique |
| `refresh_tokens` | `{ expiresAt: 1 }` | TTL; expires records at `expiresAt` |

`connectDatabase()` sends these index definitions to MongoDB on every server
startup through `createIndexes()`. MongoDB reuses an equivalent existing index
and creates it when it is missing. An existing index with a conflicting
definition or options is not replaced automatically; index creation can fail
with a conflict error. Changing an existing index may therefore require an
explicit database migration or manual index removal.

## Collections and fields

### students

Fields used by tools/services:
- `id`: string identifier.
- `name`: required on create; 2–100 characters.
- `email`: required on create; validated as an email.
- `age`: optional integer from 1 to 120. Student tool inputs may provide it as a numeric string; Zod converts it to a number before persistence.
- `course`: optional string up to 100 characters.
- `courseId` and/or `courseIds`: queried by the student listing service when a course ID filter is supplied.
- `createdAt`, `updatedAt`: timestamps added by create/update service operations.

The list service can filter by case-insensitive name, exact case-insensitive course label, and course ID. Results are limited by the supplied limit (default 30; tool schema max 100).

### courses

Fields:
- `id`: string identifier.
- `name`: required on create; 2–100 characters.
- `description`: optional, maximum 1,000 characters.
- `credits`: optional integer from 0 to 100.
- `createdAt`: timestamp added by the create service.

The list service supports case-insensitive name search and a limit (default 30; tool schema max 100).

### enrollments

Fields:
- `studentId`: required string.
- `courseId`: required string.
- `enrolledAt`: timestamp added by the create service.

The list service supports filtering by either identifier and a limit (default 100; tool schema max 500).

### users

Fields:
- `email`: normalized lowercase email; unique.
- `name`: display name.
- `passwordHash`: bcrypt password hash.
- `role`: `user` or `admin`.
- `createdAt`, `updatedAt`: timestamps.

Registration creates `user` accounts. An optional bootstrap admin is created from `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`.

### refresh_tokens

Fields:
- `userId`: MongoDB user `_id`.
- `tokenHash`: SHA-256 hash of the opaque refresh token.
- `createdAt`: creation timestamp.
- `expiresAt`: refresh-token expiration timestamp.
- `revokedAt`: optional timestamp set during rotation or logout.

The raw refresh token is returned to the AI Host and stored in an HttpOnly cookie. MongoDB stores only its hash.

## Important modeling notes

- The repository does not include a formal migration system or a complete database JSON Schema validator.
- The student service supports both legacy-looking `course` text and `courseId/courseIds` lookup fields; confirm existing data conventions before changing them.
- Unique indexes enforce identifier uniqueness only where their partial filters match.
- Enrollment uniqueness is enforced for records whose two identifiers are strings.
- No foreign-key-like validation between student, course, and enrollment documents is visible in the service layer; do not assume referential integrity is enforced.
- Passwords are never stored in plain text; only bcrypt hashes are stored.
- Refresh tokens are rotated on every refresh and are revoked on logout.
