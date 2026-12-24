import { env } from "../config/env.js";

const authBaseUrl = new URL(env.MCP_SERVER_URL).origin;

export class AuthClientError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, body) {
  const response = await fetch(`${authBaseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new AuthClientError(
      data.error || "Authentication service failed.",
      response.status,
    );
  return data;
}

export const authClient = {
  register: (body) => request("/auth/register", body),
  login: (body) => request("/auth/login", body),
  refresh: (refreshToken) => request("/auth/refresh", { refreshToken }),
  logout: (refreshToken) => request("/auth/logout", { refreshToken }),
};
