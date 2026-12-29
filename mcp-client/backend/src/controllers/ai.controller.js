import { randomUUID } from "node:crypto";
import { askAI } from "../services/ai.service.js";

export async function postChat(req, res) {
  const { question, provider } = req.body ?? {};
  if (
    typeof question !== "string" ||
    !question.trim() ||
    question.length > 2000
  )
    return res
      .status(400)
      .json({ error: "question is required (max 2000 characters)" });
  const requestId = randomUUID();
  try {
    res.json(await askAI(question.trim(), req.auth.role, provider));
  } catch (error) {
    console.error(`[ai] ${requestId}: ${error.message}`);
    const status = /not configured|unsupported/i.test(error.message)
      ? 400
      : 502;
    res.status(status).json({ error: error.message, requestId });
  }
}
