import OpenAI from "openai";
import { env } from "../../config/env.js";
import { getAvailableMcpTools } from "../mcp/mcp.discovery.js";
import { asOpenAITools } from "../mcp/mcp.tool-adapter.js";
import { selectToolsForQuestion } from "../mcp/mcp.tool-selector.js";
import {
  addResourceContext,
  readRelevantMcpResources,
} from "../mcp/mcp.resource-reader.js";
import { executeMcpTool } from "../mcp/mcp.tool-executor.js";
const MAX_ROUNDS = 5;
export async function askOpenAI(question, role) {
  if (!env.OPENAI_API_KEY)
    throw new Error(
      "OpenAI is not configured. Add OPENAI_API_KEY to mcp-client/backend/.env",
    );
  const ai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const resources = await readRelevantMcpResources(question);
  const availableTools = await getAvailableMcpTools(role);
  const relevantTools = selectToolsForQuestion(
    availableTools,
    question,
    resources.map((resource) => resource.name),
  );
  const tools = asOpenAITools(relevantTools);
  const input = addResourceContext(question, resources);
  console.log(
    `===================availableTools, relevantTools, tools==============: ${JSON.stringify({ availableTools, relevantTools, tools }, null, 2)}`,
  ); //debugging in terminal
  let response = await ai.responses.create({
    model: env.OPENAI_MODEL,
    input,
    tools,
  });
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const calls = (response.output ?? []).filter(
      (item) => item.type === "function_call",
    );
    if (!calls.length)
      return response.output_text || "The model returned no text.";
    const outputs = await Promise.all(
      calls.map(async (call) => {
        let output;
        try {
          output = {
            success: true,
            data: await executeMcpTool(
              call.name,
              JSON.parse(call.arguments),
              role,
            ),
          };
        } catch (error) {
          output = { success: false, error: { message: error.message } };
        }
        return {
          type: "function_call_output",
          call_id: call.call_id,
          output: JSON.stringify(output),
        };
      }),
    );
    response = await ai.responses.create({
      model: env.OPENAI_MODEL,
      previous_response_id: response.id,
      tools,
      input: outputs,
    });
  }
  throw new Error("AI tool call limit reached.");
}
