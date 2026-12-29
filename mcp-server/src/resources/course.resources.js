import { collection } from "../config/database.js";

export function registerCourseResources(server) {
  server.registerResource(
    "courses",
    "courses://all",
    { description: "Course records in JSON.", mimeType: "application/json" },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(
            await collection("courses").find({}).limit(100).toArray(),
            null,
            2,
          ),
        },
      ],
    }),
  );
}
