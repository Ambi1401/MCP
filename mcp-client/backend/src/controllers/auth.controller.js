import { env } from "../config/env.js";
import {
  AuthClientError,
  authClient,
} from "../services/auth-client.service.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  path: "/api/auth",
  secure: env.NODE_ENV === "production",
};

function setRefreshCookie(res, refreshToken) {
  res.cookie(env.REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieOptions,
    maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  });
}

function readRefreshToken(req) {
  const cookieHeader = req.get("cookie") ?? "";
  const prefix = `${env.REFRESH_COOKIE_NAME}=`;
  const cookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix));
  if (!cookie) return undefined;
  try {
    return decodeURIComponent(cookie.slice(prefix.length));
  } catch {
    return undefined;
  }
}

function sendSession(res, session) {
  setRefreshCookie(res, session.refreshToken);
  res.json({
    accessToken: session.accessToken,
    user: session.user,
  });
}

function handleError(error, res) {
  const status =
    error instanceof AuthClientError && error.status >= 400
      ? error.status
      : 502;
  res.status(status).json({
    error:
      error instanceof AuthClientError
        ? error.message
        : "Authentication service failed.",
  });
}

export async function postRegister(req, res) {
  try {
    sendSession(res, await authClient.register(req.body ?? {}));
  } catch (error) {
    handleError(error, res);
  }
}

export async function postLogin(req, res) {
  try {
    sendSession(res, await authClient.login(req.body ?? {}));
  } catch (error) {
    handleError(error, res);
  }
}

export async function postRefresh(req, res) {
  const refreshToken = readRefreshToken(req);
  if (!refreshToken)
    return res.status(401).json({ error: "Refresh token is missing." });

  try {
    sendSession(res, await authClient.refresh(refreshToken));
  } catch (error) {
    handleError(error, res);
  }
}

export async function postLogout(req, res) {
  const refreshToken = readRefreshToken(req);
  if (refreshToken) {
    try {
      await authClient.logout(refreshToken);
    } catch (error) {
      handleError(error, res);
      return;
    }
  }
  res.clearCookie(env.REFRESH_COOKIE_NAME, cookieOptions);
  res.json({ ok: true });
}
