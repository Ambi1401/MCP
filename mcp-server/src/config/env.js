import * as z from 'zod/v4';
const envSchema = z.object({ MONGODB_URI: z.string().min(1), MONGODB_DB: z.string().default('student_management'), PORT: z.coerce.number().int().positive().default(3333) });
export const env = envSchema.parse(process.env);
