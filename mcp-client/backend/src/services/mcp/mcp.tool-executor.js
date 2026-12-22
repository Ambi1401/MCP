import { getMcpClient } from './mcp.connection.js';
const blockedForUser = new Set(['delete_student','remove_enrollment']);
export async function executeMcpTool(name,args,role) {
  if (role !== 'admin' && blockedForUser.has(name)) throw new Error('This operation requires an admin API key.');
  const result = await (await getMcpClient()).callTool({ name, arguments: args ?? {} });
  if (result.isError) throw new Error(result.content?.filter(item=>item.type==='text').map(item=>item.text).join('\n') || 'MCP tool failed.');
  return result.content?.filter(item=>item.type==='text').map(item=>item.text).join('\n') ?? JSON.stringify(result);
}
