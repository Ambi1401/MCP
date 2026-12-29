import { getMcpClient } from "./mcp.connection.js";

const ADMIN_ONLY_TOOLS = new Set(["delete_student", "remove_enrollment"]);

export async function getAvailableMcpTools(role) {
  const client = await getMcpClient();
  const { tools = [] } = await client.listTools();
  //console.log(tools.map((tool) => tool.name)); 
  //console.log(JSON.stringify(tools, null, 2));//debugging in terminal

  if (role === "admin") {
    return tools;
  }

  return tools.filter((tool) => !ADMIN_ONLY_TOOLS.has(tool.name));
}
