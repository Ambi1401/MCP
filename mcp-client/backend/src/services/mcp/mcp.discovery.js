import { getMcpClient } from "./mcp.connection.js";
export async function discoverTools(role) {
  const { tools = [] } = await (await getMcpClient()).listTools();
  return role === "admin"
    ? tools
    : tools.filter(
        (tool) => !["delete_student", "remove_enrollment"].includes(tool.name),
      );
}
