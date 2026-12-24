import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env.js";
import { discoverTools } from "../mcp/mcp.discovery.js";
import { asGeminiTools } from "../mcp/mcp.tool-adapter.js";
import { executeMcpTool } from "../mcp/mcp.tool-executor.js";
const MAX_ROUNDS = 5;
export async function askGemini(question, role) {
  if (!env.GEMINI_API_KEY)
    throw new Error(
      "Gemini is not configured. Add GEMINI_API_KEY to mcp-client/backend/.env",
    );
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const tools = asGeminiTools(await discoverTools(role));
  let response = await ai.interactions.create({
    model: env.GEMINI_MODEL,
    input: question,
    tools,
  });
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const calls = (response.steps ?? []).filter(
      (step) => step.type === "function_call",
    );
    if (!calls.length)
      return response.output_text || "The model returned no text.";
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
    response = await ai.interactions.create({
      model: env.GEMINI_MODEL,
      previous_interaction_id: response.id,
      tools,
      input: results,
    });
  }
  throw new Error("AI tool call limit reached.");
}
