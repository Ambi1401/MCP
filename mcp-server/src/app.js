import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { env } from "./config/env.js";
import { createServer } from "./mcp/server.js";
import authRoutes from "./routes/auth.routes.js";
export function createApp() {
  const app = createMcpExpressApp();
  const handler = toNodeHandler(createMcpHandler(createServer));
  app.use(authRoutes);
  app.all("/mcp", (req, res) => void handler(req, res, req.body));
  app.get("/health", (_req, res) => res.json({ ok: true }));
  return app;
}
