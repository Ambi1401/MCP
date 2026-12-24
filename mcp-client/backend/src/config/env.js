import * as z from "zod/v4";
const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  MCP_SERVER_URL: z.url().default("http://127.0.0.1:3333/mcp"),
  AI_PROVIDER: z.enum(["openai", "gemini"]).default("gemini"),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("10m"),
  JWT_ISSUER: z.string().default("student-mcp"),
  JWT_AUDIENCE: z.string().default("student-mcp-client"),
  REFRESH_COOKIE_NAME: z.string().default("refresh_token"),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().positive().default(7),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default("gemini-3-flash-preview"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-5-mini"),
});
export const env = schema.parse(process.env);
