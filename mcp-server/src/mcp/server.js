import { McpServer } from "@modelcontextprotocol/server";
import { registerStudentTools } from "../tools/student.tools.js";
import { registerCourseTools } from "../tools/course.tools.js";
import { registerEnrollmentTools } from "../tools/enrollment.tools.js";
import { registerStudentResources } from "../resources/student.resources.js";
import { registerCourseResources } from "../resources/course.resources.js";
import { registerStudentPrompts } from "../prompts/student.prompts.js";
import { registerAnalysisPrompts } from "../prompts/analysis.prompts.js";

export function createServer() {
  const server = new McpServer({
    name: "student-mcp-server",
    version: "1.0.0",
  });
  registerStudentTools(server);
  registerCourseTools(server);
  registerEnrollmentTools(server);
  registerStudentResources(server);
  registerCourseResources(server);
  registerStudentPrompts(server);
  registerAnalysisPrompts(server);
  return server;
}
