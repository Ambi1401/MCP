import * as z from 'zod/v4';
const schema = z.object({ PORT: z.coerce.number().int().positive().default(3000), MCP_SERVER_URL: z.url().default('http://127.0.0.1:3333/mcp'), AI_PROVIDER: z.enum(['openai','gemini']).default('gemini'), USER_API_KEY: z.string().min(12), ADMIN_API_KEY: z.string().min(12), GEMINI_API_KEY: z.string().optional(), GEMINI_MODEL: z.string().default('gemini-3-flash-preview'), OPENAI_API_KEY: z.string().optional(), OPENAI_MODEL: z.string().default('gpt-5-mini') });
export const env = schema.parse(process.env);
