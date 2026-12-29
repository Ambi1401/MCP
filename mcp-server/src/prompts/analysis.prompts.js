import * as z from "zod/v4";
export function registerAnalysisPrompts(server) {
  server.registerPrompt(
    "course_analysis",
    {
      description: "Analyze course and enrollment data.",
      argsSchema: { courseId: z.string().optional() },
    },
    async ({ courseId }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Read courses://all and analyze course and enrollment information${courseId ? ` for course ${courseId}` : ""}.`,
          },
        },
      ],
    }),
  );
}
