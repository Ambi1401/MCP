import * as z from "zod/v4";
export function registerStudentPrompts(server) {
  server.registerPrompt(
    "student_summary",
    {
      description: "Summarize student records, optionally by course.",
      argsSchema: { courseId: z.string().optional() },
    },
    async ({ courseId }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Read students://all and summarize the student records${courseId ? ` for course ${courseId}` : ""}.`,
          },
        },
      ],
    }),
  );
}
