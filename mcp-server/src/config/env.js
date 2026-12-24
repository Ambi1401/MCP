import * as z from "zod/v4";

const envSchema = z.object({
  MONGODB_URI: z.string().min(1),
  MONGODB_DB: z.string().default("student_management"),
  PORT: z.coerce.number().int().positive().default(3333),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("10m"),
  JWT_ISSUER: z.string().default("student-mcp"),
  JWT_AUDIENCE: z.string().default("student-mcp-client"),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().positive().default(7),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),
  BOOTSTRAP_ADMIN_EMAIL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.email().optional(),
  ),
  BOOTSTRAP_ADMIN_PASSWORD: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(8).max(72).optional(),
  ),
});

export const env = envSchema.parse(process.env);
