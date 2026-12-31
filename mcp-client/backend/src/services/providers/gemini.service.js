import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env.js";
import { getAvailableMcpTools } from "../mcp/mcp.discovery.js";
import { asGeminiTools } from "../mcp/mcp.tool-adapter.js";
import { selectToolsForQuestion } from "../mcp/mcp.tool-selector.js";
import {
  addResourceContext,
  readRelevantMcpResources,
} from "../mcp/mcp.resource-reader.js";
import { executeMcpTool } from "../mcp/mcp.tool-executor.js";
const MAX_ROUNDS = 5;
export async function askGemini(question, role) {
  if (!env.GEMINI_API_KEY)
    throw new Error(
      "Gemini is not configured. Add GEMINI_API_KEY to mcp-client/backend/.env",
    );
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const resources = await readRelevantMcpResources(question);
  const availableTools = await getAvailableMcpTools(role);
  const relevantTools = selectToolsForQuestion(
    availableTools,
    question,
    resources.map((resource) => resource.name),
  );
  const tools = asGeminiTools(relevantTools);
  const input = addResourceContext(question, resources);
  console.log(`===================availableTools, relevantTools, tools==============: ${JSON.stringify({ availableTools, relevantTools, tools }, null, 2)}`); //debugging in terminal
  let response = await ai.interactions.create({
    model: env.GEMINI_MODEL,
    input,
    tools,
  });
  console.log(JSON.stringify(response, null, 2)); //debugging in terminal
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const calls = (response.steps ?? []).filter(
      (step) => step.type === "function_call",
    );
    if (!calls.length)
      return response.output_text || "The model returned no text.";
    console.log(`[gemini] ${calls}tool calls requested in round ${round + 1}`);
    const results = await Promise.all(
      calls.map(async (call) => {
        try {
          return {
            type: "function_result",
            name: call.name,
            call_id: call.id,
            result: {
              success: true,
              data: await executeMcpTool(call.name, call.arguments, role),
            },
          };
        } catch (error) {
          return {
            type: "function_result",
            name: call.name,
            call_id: call.id,
            result: { success: false, error: { message: error.message } },
          };
        }
      }),
    );
    console.log("tool call results:", JSON.stringify(results, null, 2)); //debugging in terminal
    response = await ai.interactions.create({
      model: env.GEMINI_MODEL,
      previous_interaction_id: response.id,
      tools,
      input: results,
    });
    console.log("last response:", JSON.stringify(response, null, 2)); //debugging in terminal
  }
  throw new Error("AI tool call limit reached.");
}
