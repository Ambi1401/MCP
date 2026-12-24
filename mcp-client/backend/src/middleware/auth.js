import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireJwt(req, res, next) {
  const [scheme, token] = (req.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token)
    return res.status(401).json({ error: "Bearer token is required." });

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      !["user", "admin"].includes(payload.role)
    )
      throw new Error("Invalid token claims.");

    req.auth = {
      userId: payload.sub,
      role: payload.role,
      email: payload.email,
    };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired access token." });
  }
}
