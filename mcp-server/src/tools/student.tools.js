import * as z from "zod/v4";
import * as studentService from "../services/student.service.js";
export function registerStudentTools(server) {
  const id = z.string().trim().min(1).max(100);
  const fields = {
    name: z.string().trim().min(2).max(100),
    email: z.email(),
    age: z.number().int().min(1).max(120).optional(),
    course: z.string().trim().max(100).optional(),
  };
  server.registerTool(
    "list_students",
    {
      description: "Search student records by name or course id.",
      inputSchema: {
        name: z.string().optional(),
        course: z.string().optional(),
        courseId: z.string().optional(),
        limit: z.number().int().min(1).max(100).default(30),
      },
    },
    async (args) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(await studentService.students.list(args), null, 2),
        },
      ],
    }),
  );
  server.registerTool(
    "get_student",
    {
      description: "Get a student by id.",
      inputSchema: { id },
    },
    async ({ id: key }) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(await studentService.students.get(key), null, 2),
        },
      ],
    }),
  );
  server.registerTool(
    "create_student",
    {
      description:
        "Create a student. Ask for missing fields and never invent values.",
      inputSchema: { id, ...fields },
    },
    async (args) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(await studentService.students.create(args), null, 2),
        },
      ],
    }),
  );
  server.registerTool(
    "update_student",
    {
      description: "Update a student by id.",
      inputSchema: {
        id,
        updates: z
          .object(fields)
          .partial()
          .refine((value) => Object.keys(value).length > 0),
      },
    },
    async ({ id: key, updates }) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(
            await studentService.students.update(key, updates),
            null,
            2,
          ),
        },
      ],
    }),
  );
  server.registerTool(
    "delete_student",
    {
      description:
        "Delete a student by id. Only call when user explicitly requested deletion.",
      inputSchema: { id },
    },
    async ({ id: key }) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            id: key,
            deleted: await studentService.students.delete(key),
          }),
        },
      ],
    }),
  );
}
