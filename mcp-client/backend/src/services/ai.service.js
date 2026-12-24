import { env } from "../config/env.js";
import { askOpenAI } from "./providers/openai.service.js";
import { askGemini } from "./providers/gemini.service.js";
export async function askAI(question, role, provider = env.AI_PROVIDER) {
  if (provider === "openai")
    return { provider, answer: await askOpenAI(question, role) };
  if (provider === "gemini")
    return { provider, answer: await askGemini(question, role) };
  throw new Error("Unsupported provider.");
}
