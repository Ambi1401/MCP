import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { collection } from "../config/database.js";

export class AuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.status = status;
  }
}

const users = () => collection("users");
const refreshTokens = () => collection("refresh_tokens");

function hashRefreshToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

async function createSession(user) {
  const refreshToken = randomBytes(48).toString("base64url");
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  );

  await refreshTokens().insertOne({
    userId: user._id,
    tokenHash: hashRefreshToken(refreshToken),
    createdAt: now,
    expiresAt,
  });

  const accessToken = jwt.sign(
    { role: user.role, email: user.email },
    env.JWT_SECRET,
    {
      subject: user._id.toString(),
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
      expiresIn: env.JWT_EXPIRES_IN,
      algorithm: "HS256",
    },
  );

  return { accessToken, refreshToken, user: publicUser(user) };
}

export async function register({ email, password, name }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (await users().findOne({ email: normalizedEmail }))
    throw new AuthError("Email is already registered.", 409);

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  const now = new Date();
  let result;
  try {
    result = await users().insertOne({
      email: normalizedEmail,
      name: name.trim(),
      passwordHash,
      role: "user",
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    if (error?.code === 11000)
      throw new AuthError("Email is already registered.", 409);
    throw error;
  }
  const user = await users().findOne({ _id: result.insertedId });

  return createSession(user);
}

export async function login({ email, password }) {
  const user = await users().findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw new AuthError("Invalid email or password.");

  return createSession(user);
}

export async function refresh(refreshToken) {
  const tokenHash = hashRefreshToken(refreshToken);
  const now = new Date();
  const result = await refreshTokens().updateOne(
    {
      tokenHash,
      revokedAt: { $exists: false },
      expiresAt: { $gt: now },
    },
    { $set: { revokedAt: now } },
  );
  if (result.modifiedCount !== 1)
    throw new AuthError("Refresh token is invalid or expired.");

  const tokenRecord = await refreshTokens().findOne({ tokenHash });
  if (!tokenRecord) throw new AuthError("Refresh token is invalid or expired.");
  const user = await users().findOne({ _id: tokenRecord.userId });
  if (!user) throw new AuthError("Refresh token user no longer exists.");

  return createSession(user);
}

export async function logout(refreshToken) {
  await refreshTokens().updateOne(
    { tokenHash: hashRefreshToken(refreshToken) },
    { $set: { revokedAt: new Date() } },
  );
}

export async function ensureBootstrapAdmin() {
  const email = env.BOOTSTRAP_ADMIN_EMAIL;
  const password = env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!email && !password) return;
  if (!email || !password)
    throw new Error(
      "BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD must be set together.",
    );

  const normalizedEmail = email.trim().toLowerCase();
  if (await users().findOne({ email: normalizedEmail })) return;

  const now = new Date();
  await users().insertOne({
    email: normalizedEmail,
    name: "Administrator",
    passwordHash: await bcrypt.hash(password, env.BCRYPT_ROUNDS),
    role: "admin",
    createdAt: now,
    updatedAt: now,
  });
}
