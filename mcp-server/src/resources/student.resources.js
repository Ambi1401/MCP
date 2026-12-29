import { collection } from "../config/database.js";

export function registerStudentResources(server) {
  server.registerResource(
    "students",
    "students://all",
    { description: "Student records in JSON.", mimeType: "application/json" },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(
            await collection("students")
              .find({}, { projection: { _id: 1, name: 1, courseIds: 1 } })
              .limit(100)
              .toArray(),
            null,
            0, //no indentation for saving tokens in the response
          ),
        },
      ],
    }),
  );
}
