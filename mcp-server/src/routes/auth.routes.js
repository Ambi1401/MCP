import { Router } from "express";
import * as z from "zod/v4";
import {
  AuthError,
  login,
  logout,
  refresh,
  register,
} from "../services/auth.service.js";

const router = Router();
const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(72),
});
const registerSchema = credentialsSchema.extend({
  name: z.string().trim().min(2).max(100),
});
const refreshSchema = z.object({
  refreshToken: z.string().min(32),
});

function parse(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success)
    throw new AuthError("Invalid authentication request.", 400);
  return result.data;
}

function handleError(error, res) {
  const status = error instanceof AuthError ? error.status : 500;
  const message =
    error instanceof AuthError
      ? error.message
      : "Authentication service failed.";
  res.status(status).json({ error: message });
}

router.post("/auth/register", async (req, res) => {
  try {
    res.json(await register(parse(registerSchema, req.body)));
  } catch (error) {
    handleError(error, res);
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    res.json(await login(parse(credentialsSchema, req.body)));
  } catch (error) {
    handleError(error, res);
  }
});

router.post("/auth/refresh", async (req, res) => {
  try {
    const { refreshToken } = parse(refreshSchema, req.body);
    res.json(await refresh(refreshToken));
  } catch (error) {
    handleError(error, res);
  }
});

router.post("/auth/logout", async (req, res) => {
  try {
    const { refreshToken } = parse(refreshSchema, req.body);
    await logout(refreshToken);
    res.json({ ok: true });
  } catch (error) {
    handleError(error, res);
  }
});

export default router;
