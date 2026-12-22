import * as z from "zod/v4";
import * as service from "../services/course.service.js";
export function registerCourseTools(server) {
  const id = z.string().trim().min(1).max(100);
  server.registerTool(
    "list_courses",
    {
      description: "List courses, optionally searching by name.",
      inputSchema: {
        name: z.string().optional(),
        limit: z.number().int().min(1).max(100).default(30),
      },
    },
    async (args) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(await service.courses.list(args), null, 2),
        },
      ],
    }),
  );
  server.registerTool(
    "get_course",
    { description: "Get a course by id.", inputSchema: { id } },
    async ({ id: key }) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(await service.courses.get(key), null, 2),
        },
      ],
    }),
  );
  server.registerTool(
    "create_course",
    {
      description:
        "Create a course with id, name, and optional description and credits.",
      inputSchema: {
        id,
        name: z.string().trim().min(2).max(100),
        description: z.string().max(1000).optional(),
        credits: z.number().int().min(0).max(100).optional(),
      },
    },
    async (args) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(await service.courses.create(args), null, 2),
        },
      ],
    }),
  );
}
