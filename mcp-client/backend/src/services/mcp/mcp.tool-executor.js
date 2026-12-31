import { getMcpClient } from "./mcp.connection.js";

const blockedForUser = new Set(["delete_student", "remove_enrollment"]);

export async function executeMcpTool(name, args, role) {
  console.log("Executing MCP tool:", name, args, role); //debug
  if (role !== "admin" && blockedForUser.has(name)) {
    throw new Error("This operation requires an admin API key.");
  }

  const client = await getMcpClient();
  const result = await client.callTool({
    name,
    arguments: args ?? {},
  });

  if (result.isError) {
    const errorMessage = result.content
      ?.filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("\n");

    throw new Error(errorMessage || "MCP tool failed.");
  }

  console.log("MCP tool result:", JSON.stringify(result, null, 0)); //debug

  const textResult = result.content
    ?.filter((item) => item.type === "text")
    .map((item) => item.text)
    .join("\n");

  return textResult ?? JSON.stringify(result);
}
